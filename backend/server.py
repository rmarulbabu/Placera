from dotenv import load_dotenv
from pathlib import Path
ROOT_DIR = Path(__file__).parent
load_dotenv(ROOT_DIR / '.env')

import os, logging, uuid, bcrypt, jwt
from datetime import datetime, timezone, timedelta
from typing import Optional, List
from fastapi import FastAPI, APIRouter, HTTPException, Request, Response, Depends, status
from starlette.middleware.cors import CORSMiddleware
from motor.motor_asyncio import AsyncIOMotorClient
from pydantic import BaseModel, EmailStr, Field

JWT_SECRET = os.environ["JWT_SECRET"]
JWT_ALG = "HS256"
ACCESS_TTL = 60 * 60 * 24  # 1 day

client = AsyncIOMotorClient(os.environ["MONGO_URL"])
db = client[os.environ["DB_NAME"]]

app = FastAPI()
api = APIRouter(prefix="/api")

# --- helpers ---
def hash_password(p: str) -> str:
    return bcrypt.hashpw(p.encode(), bcrypt.gensalt()).decode()

def verify_password(p: str, h: str) -> bool:
    try: return bcrypt.checkpw(p.encode(), h.encode())
    except Exception: return False

def make_token(user_id: str) -> str:
    return jwt.encode(
        {"sub": user_id, "exp": datetime.now(timezone.utc) + timedelta(seconds=ACCESS_TTL), "type": "access"},
        JWT_SECRET, algorithm=JWT_ALG
    )

def now_iso(): return datetime.now(timezone.utc).isoformat()

def public_user(u: dict) -> dict:
    return {"id": u["id"], "name": u["name"], "email": u["email"], "role": u["role"],
            "avatarUrl": u.get("avatarUrl"), "isVerified": u.get("isVerified", True), "createdAt": u.get("createdAt")}

async def get_current_user(request: Request) -> dict:
    token = request.cookies.get("access_token")
    if not token:
        h = request.headers.get("Authorization", "")
        if h.startswith("Bearer "): token = h[7:]
    if not token: raise HTTPException(401, "Not authenticated")
    try:
        payload = jwt.decode(token, JWT_SECRET, algorithms=[JWT_ALG])
        if payload.get("type") != "access": raise HTTPException(401, "Invalid token type")
        u = await db.users.find_one({"id": payload["sub"]})
        if not u: raise HTTPException(401, "User not found")
        return u
    except jwt.ExpiredSignatureError: raise HTTPException(401, "Token expired")
    except jwt.InvalidTokenError: raise HTTPException(401, "Invalid token")

def require_role(*roles):
    async def dep(user: dict = Depends(get_current_user)):
        if user["role"] not in roles: raise HTTPException(403, "Forbidden")
        return user
    return dep

# --- schemas ---
class RegisterIn(BaseModel):
    name: str
    email: EmailStr
    password: str = Field(min_length=6)
    role: str = Field(pattern="^(student|recruiter|admin)$")

class LoginIn(BaseModel):
    email: EmailStr
    password: str

class JobIn(BaseModel):
    title: str
    description: str
    type: str = "Internship"
    location: str
    isRemote: bool = False
    stipendMin: int = 0
    stipendMax: int = 0
    skillsRequired: List[str] = []
    deadline: Optional[str] = None
    screeningQuestions: List[str] = []
    companyName: Optional[str] = None
    companyLogo: Optional[str] = None

class ApplicationIn(BaseModel):
    jobId: str
    coverNote: str = ""
    answers: List[str] = []

class StatusUpdate(BaseModel):
    status: str

class ProfilePatch(BaseModel):
    bio: Optional[str] = None
    skills: Optional[List[str]] = None
    education: Optional[List[dict]] = None
    experience: Optional[List[dict]] = None
    links: Optional[dict] = None
    resumeUrl: Optional[str] = None
    profileCompletion: Optional[int] = None
    companyName: Optional[str] = None
    logoUrl: Optional[str] = None
    website: Optional[str] = None
    about: Optional[str] = None

# --- auth routes ---
def set_auth_cookie(resp: Response, token: str):
    resp.set_cookie("access_token", token, httponly=True, secure=True, samesite="none", max_age=ACCESS_TTL, path="/")

@api.post("/auth/register")
async def register(body: RegisterIn, response: Response):
    email = body.email.lower()
    if await db.users.find_one({"email": email}):
        raise HTTPException(400, "Email already registered")
    uid = str(uuid.uuid4())
    user = {"id": uid, "name": body.name, "email": email, "role": body.role,
            "password_hash": hash_password(body.password),
            "avatarUrl": f"https://api.dicebear.com/7.x/avataaars/svg?seed={email}",
            "isVerified": True, "createdAt": now_iso()}
    await db.users.insert_one(user)
    if body.role == "student":
        await db.student_profiles.insert_one({"userId": uid, "bio": "", "skills": [], "resumeUrl": "", "education": [], "experience": [], "links": {}, "profileCompletion": 20})
    elif body.role == "recruiter":
        await db.recruiter_profiles.insert_one({"userId": uid, "companyName": "", "logoUrl": "", "website": "", "about": "", "isVerified": False})
    token = make_token(uid)
    set_auth_cookie(response, token)
    return {"user": public_user(user), "token": token}

@api.post("/auth/login")
async def login(body: LoginIn, response: Response):
    u = await db.users.find_one({"email": body.email.lower()})
    if not u or not verify_password(body.password, u["password_hash"]):
        raise HTTPException(401, "Invalid email or password")
    token = make_token(u["id"])
    set_auth_cookie(response, token)
    return {"user": public_user(u), "token": token}

@api.post("/auth/logout")
async def logout(response: Response):
    response.delete_cookie("access_token", path="/")
    return {"ok": True}

@api.get("/auth/me")
async def me(user: dict = Depends(get_current_user)):
    return public_user(user)

# --- jobs ---
@api.get("/jobs")
async def list_jobs():
    out = []
    async for j in db.jobs.find({"status": "approved"}).sort("createdAt", -1):
        j.pop("_id", None); out.append(j)
    return out

@api.get("/jobs/all")
async def list_all_jobs(user: dict = Depends(require_role("admin", "recruiter"))):
    q = {} if user["role"] == "admin" else {"recruiterId": user["id"]}
    out = []
    async for j in db.jobs.find(q).sort("createdAt", -1):
        j.pop("_id", None); out.append(j)
    return out

@api.get("/jobs/{jid}")
async def get_job(jid: str):
    j = await db.jobs.find_one({"id": jid})
    if not j: raise HTTPException(404, "Not found")
    await db.jobs.update_one({"id": jid}, {"$inc": {"viewCount": 1}})
    j.pop("_id", None); j["viewCount"] = j.get("viewCount", 0) + 1
    return j

@api.post("/jobs")
async def create_job(body: JobIn, user: dict = Depends(require_role("recruiter"))):
    rp = await db.recruiter_profiles.find_one({"userId": user["id"]}) or {}
    jid = str(uuid.uuid4())
    job = {**body.model_dump(), "id": jid, "recruiterId": user["id"],
           "companyName": body.companyName or rp.get("companyName") or user["name"] + "'s Company",
           "companyLogo": body.companyLogo or rp.get("logoUrl") or f"https://api.dicebear.com/7.x/shapes/svg?seed={user['id']}",
           "status": "approved", "viewCount": 0, "applicationCount": 0, "createdAt": now_iso()}
    await db.jobs.insert_one(job)
    job.pop("_id", None); return job

@api.delete("/jobs/{jid}")
async def delete_job(jid: str, user: dict = Depends(get_current_user)):
    j = await db.jobs.find_one({"id": jid})
    if not j: raise HTTPException(404, "Not found")
    if user["role"] != "admin" and j.get("recruiterId") != user["id"]: raise HTTPException(403, "Forbidden")
    await db.jobs.delete_one({"id": jid})
    return {"ok": True}

@api.patch("/jobs/{jid}")
async def patch_job(jid: str, body: dict, user: dict = Depends(get_current_user)):
    j = await db.jobs.find_one({"id": jid})
    if not j: raise HTTPException(404, "Not found")
    if user["role"] != "admin" and j.get("recruiterId") != user["id"]: raise HTTPException(403, "Forbidden")
    await db.jobs.update_one({"id": jid}, {"$set": body})
    return {"ok": True}

# --- applications ---
@api.get("/applications")
async def list_apps(user: dict = Depends(get_current_user)):
    if user["role"] == "student":
        q = {"studentId": user["id"]}
    elif user["role"] == "recruiter":
        job_ids = [j["id"] async for j in db.jobs.find({"recruiterId": user["id"]}, {"id": 1})]
        q = {"jobId": {"$in": job_ids}}
    else:
        q = {}
    out = []
    async for a in db.applications.find(q).sort("appliedAt", -1):
        a.pop("_id", None); out.append(a)
    return out

@api.post("/applications")
async def create_app(body: ApplicationIn, user: dict = Depends(require_role("student"))):
    j = await db.jobs.find_one({"id": body.jobId})
    if not j: raise HTTPException(404, "Job not found")
    if await db.applications.find_one({"studentId": user["id"], "jobId": body.jobId}):
        raise HTTPException(400, "Already applied")
    sp = await db.student_profiles.find_one({"userId": user["id"]}) or {}
    aid = str(uuid.uuid4())
    app_doc = {"id": aid, "studentId": user["id"], "studentName": user["name"], "studentAvatar": user.get("avatarUrl"),
               "jobId": j["id"], "jobTitle": j["title"], "companyName": j["companyName"], "companyLogo": j["companyLogo"],
               "status": "Applied", "coverNote": body.coverNote, "answers": body.answers,
               "appliedAt": now_iso(), "statusHistory": [{"status": "Applied", "at": now_iso()}],
               "skills": sp.get("skills", [])}
    await db.applications.insert_one(app_doc)
    await db.jobs.update_one({"id": j["id"]}, {"$inc": {"applicationCount": 1}})
    await db.notifications.insert_one({"id": str(uuid.uuid4()), "userId": user["id"], "type": "status",
                                       "message": f"You applied to {j['title']} at {j['companyName']}.", "isRead": False, "createdAt": now_iso()})
    await db.notifications.insert_one({"id": str(uuid.uuid4()), "userId": j["recruiterId"], "type": "application",
                                       "message": f"New applicant for {j['title']}.", "isRead": False, "createdAt": now_iso()})
    app_doc.pop("_id", None); return app_doc

@api.patch("/applications/{aid}")
async def patch_app(aid: str, body: StatusUpdate, user: dict = Depends(get_current_user)):
    a = await db.applications.find_one({"id": aid})
    if not a: raise HTTPException(404, "Not found")
    if user["role"] == "student" and a["studentId"] != user["id"]: raise HTTPException(403, "Forbidden")
    hist = a.get("statusHistory", []) + [{"status": body.status, "at": now_iso()}]
    await db.applications.update_one({"id": aid}, {"$set": {"status": body.status, "statusHistory": hist}})
    if user["role"] == "recruiter":
        await db.notifications.insert_one({"id": str(uuid.uuid4()), "userId": a["studentId"], "type": "status",
                                           "message": f"Your application to {a['jobTitle']} moved to {body.status}.", "isRead": False, "createdAt": now_iso()})
    return {"ok": True}

# --- profile ---
@api.get("/profile/student")
async def get_student_profile(user: dict = Depends(require_role("student"))):
    p = await db.student_profiles.find_one({"userId": user["id"]})
    if not p: return {"userId": user["id"], "bio": "", "skills": [], "education": [], "experience": [], "links": {}, "resumeUrl": "", "profileCompletion": 20}
    p.pop("_id", None); return p

@api.put("/profile/student")
async def put_student_profile(body: ProfilePatch, user: dict = Depends(require_role("student"))):
    patch = {k: v for k, v in body.model_dump().items() if v is not None}
    await db.student_profiles.update_one({"userId": user["id"]}, {"$set": patch}, upsert=True)
    return {"ok": True}

@api.get("/profile/recruiter")
async def get_recruiter_profile(user: dict = Depends(require_role("recruiter"))):
    p = await db.recruiter_profiles.find_one({"userId": user["id"]})
    if not p: return {"userId": user["id"], "companyName": "", "logoUrl": "", "website": "", "about": "", "isVerified": False}
    p.pop("_id", None); return p

@api.put("/profile/recruiter")
async def put_recruiter_profile(body: ProfilePatch, user: dict = Depends(require_role("recruiter"))):
    patch = {k: v for k, v in body.model_dump().items() if v is not None}
    await db.recruiter_profiles.update_one({"userId": user["id"]}, {"$set": patch}, upsert=True)
    return {"ok": True}

# --- notifications ---
@api.get("/notifications")
async def list_notifs(user: dict = Depends(get_current_user)):
    out = []
    async for n in db.notifications.find({"userId": user["id"]}).sort("createdAt", -1).limit(50):
        n.pop("_id", None); out.append(n)
    return out

# --- admin / users ---
@api.get("/admin/users")
async def admin_users(user: dict = Depends(require_role("admin"))):
    out = []
    async for u in db.users.find({}).sort("createdAt", -1).limit(100):
        u.pop("_id", None); u.pop("password_hash", None); out.append(u)
    return out

@api.get("/")
async def root(): return {"app": "Placera API", "status": "ok"}

# --- AI features ---
from ai import readiness_score, skill_gap, job_success_predictor, career_mentor_chat, analyze_portfolio

class PortfolioIn(BaseModel):
    url: str

@api.post("/ai/portfolio")
async def ai_portfolio(body: PortfolioIn, user: dict = Depends(require_role("student"))):
    return await analyze_portfolio(body.url)


async def _profile_or_400(uid):
    p = await db.student_profiles.find_one({"userId": uid})
    if not p: raise HTTPException(400, "Student profile not found")
    p.pop("_id", None); return p

@api.get("/ai/readiness")
async def ai_readiness(user: dict = Depends(require_role("student"))):
    p = await _profile_or_400(user["id"])
    return await readiness_score(public_user(user), p)

@api.get("/ai/skill-gap/{jid}")
async def ai_skill_gap(jid: str, user: dict = Depends(require_role("student"))):
    j = await db.jobs.find_one({"id": jid})
    if not j: raise HTTPException(404, "Job not found")
    j.pop("_id", None)
    p = await _profile_or_400(user["id"])
    return await skill_gap(p, j)

@api.get("/ai/job-success/{jid}")
async def ai_job_success(jid: str, user: dict = Depends(require_role("student"))):
    j = await db.jobs.find_one({"id": jid})
    if not j: raise HTTPException(404, "Job not found")
    j.pop("_id", None)
    p = await _profile_or_400(user["id"])
    return await job_success_predictor(public_user(user), p, j)

class MentorIn(BaseModel):
    message: str
    sessionId: Optional[str] = None

@api.post("/ai/mentor")
async def ai_mentor(body: MentorIn, user: dict = Depends(require_role("student"))):
    p = await _profile_or_400(user["id"])
    sid = body.sessionId or f"mentor_{user['id']}_{uuid.uuid4().hex[:8]}"
    reply = await career_mentor_chat(public_user(user), p, sid, body.message)
    return {"sessionId": sid, "reply": reply}

app.include_router(api)
app.add_middleware(
    CORSMiddleware,
    allow_credentials=True,
    allow_origins=os.environ.get("CORS_ORIGINS", "*").split(","),
    allow_methods=["*"], allow_headers=["*"],
)

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

@app.on_event("startup")
async def startup():
    await db.users.create_index("email", unique=True)
    await db.jobs.create_index([("title", "text"), ("description", "text"), ("skillsRequired", "text")])
    # Seed demo accounts
    demo = [
        {"id": "u_student", "name": "Aarav Sharma", "email": "student@placera.app", "role": "student", "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=aarav"},
        {"id": "u_recruiter", "name": "Maya Chen", "email": "recruiter@placera.app", "role": "recruiter", "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=maya"},
        {"id": "u_admin", "name": "Admin", "email": "admin@placera.app", "role": "admin", "avatarUrl": "https://api.dicebear.com/7.x/avataaars/svg?seed=admin"},
    ]
    for d in demo:
        d["isVerified"] = True; d["createdAt"] = now_iso(); d["password_hash"] = hash_password("demo123")
        await db.users.update_one({"email": d["email"]}, {"$setOnInsert": d}, upsert=True)
    logger.info("Placera startup complete; demo accounts ensured.")

@app.on_event("shutdown")
async def shutdown(): client.close()

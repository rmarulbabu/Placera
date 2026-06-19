"""Placera AI features powered by Claude Sonnet 4.5 via emergentintegrations."""
import os, json, uuid, re
from emergentintegrations.llm.chat import LlmChat, UserMessage

LLM_KEY = os.environ["EMERGENT_LLM_KEY"]
MODEL = ("anthropic", "claude-sonnet-4-5-20250929")

async def _ask(system: str, user: str, force_json: bool = True) -> dict | str:
    chat = LlmChat(api_key=LLM_KEY, session_id=str(uuid.uuid4()), system_message=system).with_model(*MODEL)
    txt = await chat.send_message(UserMessage(text=user))
    if not force_json: return txt
    m = re.search(r"\{[\s\S]*\}", txt)
    return json.loads(m.group(0)) if m else {"raw": txt}

def _student_brief(user: dict, profile: dict) -> str:
    return (f"Name: {user.get('name')}\nRole: student\nBio: {profile.get('bio','')}\n"
            f"Skills: {', '.join(profile.get('skills', []))}\n"
            f"Education: {json.dumps(profile.get('education', []))}\n"
            f"Experience: {json.dumps(profile.get('experience', []))}\n"
            f"Links: {json.dumps(profile.get('links', {}))}\n"
            f"Profile completion: {profile.get('profileCompletion', 0)}%")

async def readiness_score(user, profile):
    sys = "You are a career analyst. Return ONLY a JSON object — no prose."
    prompt = (f"Analyze this student and produce scores (0-100):\n{_student_brief(user, profile)}\n\n"
              "Return JSON: {overall, technical, communication, resumeQuality, placementProbability, "
              "suggestions: [string, string, ...]} — 5 sharp suggestions max.")
    return await _ask(sys, prompt)

async def skill_gap(profile, job):
    sys = "You are a skill-gap analyst. Return ONLY a JSON object."
    prompt = (f"Student skills: {profile.get('skills', [])}\n"
              f"Job: {job['title']} at {job['companyName']}\n"
              f"Required skills: {job.get('skillsRequired', [])}\n"
              f"Description: {job.get('description','')[:600]}\n\n"
              "Return JSON: {matchPercent: int, missingSkills: [string], roadmap: [{step, topic, estimatedHours}], "
              "totalLearningHours: int, recommendedCourses: [{title, provider, url}]}")
    return await _ask(sys, prompt)

async def job_success_predictor(user, profile, job):
    sys = "You are a hiring outcomes predictor. Return ONLY JSON."
    prompt = (f"{_student_brief(user, profile)}\n\nJob: {job['title']} at {job['companyName']}\n"
              f"Required: {job.get('skillsRequired', [])}\nDescription: {job.get('description','')[:500]}\n\n"
              "Return JSON: {selectionProbability: int, interviewProbability: int, hiringLikelihood: int, "
              "strengths: [string], weaknesses: [string], improvementSuggestions: [string]}")
    return await _ask(sys, prompt)

async def career_mentor_chat(user, profile, session_id: str, message: str):
    sys = ("You are 'Placera Coach' — a friendly, sharp career mentor for students. "
           "Be concise (under 180 words). Give actionable, specific advice. Reference the student's actual skills/bio when helpful.\n\n"
           f"Student context:\n{_student_brief(user, profile)}")
    chat = LlmChat(api_key=LLM_KEY, session_id=session_id, system_message=sys).with_model(*MODEL)
    return await chat.send_message(UserMessage(text=message))

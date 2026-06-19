// Mock seed data for Placera — fully persisted in localStorage

const SKILLS = ["React", "Node.js", "Python", "TypeScript", "Go", "AWS", "Docker", "PostgreSQL", "MongoDB", "TailwindCSS", "Figma", "Product Design", "Data Analysis", "Machine Learning", "Java", "C++"];

const COMPANIES = [
  { name: "Nimbus Labs", logo: "https://api.dicebear.com/7.x/shapes/svg?seed=nimbus", about: "AI infrastructure for modern engineering teams.", website: "nimbus.dev" },
  { name: "Quanta Cloud", logo: "https://api.dicebear.com/7.x/shapes/svg?seed=quanta", about: "Edge compute platform serving 200M+ users.", website: "quanta.cloud" },
  { name: "Helix Health", logo: "https://api.dicebear.com/7.x/shapes/svg?seed=helix", about: "Reimagining patient experience through software.", website: "helix.health" },
  { name: "Orbit Finance", logo: "https://api.dicebear.com/7.x/shapes/svg?seed=orbit", about: "Banking primitives for the next billion.", website: "orbit.finance" },
  { name: "Atlas Robotics", logo: "https://api.dicebear.com/7.x/shapes/svg?seed=atlas", about: "Autonomous systems for warehouses.", website: "atlas.bot" },
  { name: "Lumen Studio", logo: "https://api.dicebear.com/7.x/shapes/svg?seed=lumen", about: "Design systems & creative tooling.", website: "lumen.studio" },
];

const JOB_TITLES = [
  "Frontend Engineer Intern", "Backend Engineer Intern", "Full-Stack Developer", "Product Design Intern",
  "Data Science Intern", "DevOps Intern", "ML Research Intern", "Mobile Developer Intern",
  "Growth Marketing Intern", "Technical Writer Intern",
];

const LOCATIONS = ["Bangalore, IN", "Remote", "San Francisco, CA", "Berlin, DE", "Singapore", "Mumbai, IN", "London, UK", "New York, NY"];

function rand(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
function randSubset(arr, n) {
  const copy = [...arr].sort(() => 0.5 - Math.random());
  return copy.slice(0, n);
}

export function seedDatabase() {
  // One-time migration: clear old LaunchPad-era keys
  if (localStorage.getItem("placera_migrated") !== "1") {
    ["lp_users", "lp_studentProfiles", "lp_recruiterProfiles", "lp_jobs", "lp_applications", "lp_notifications", "lp_savedJobs", "lp_seeded", "lp_currentUser", "lp_theme"].forEach((k) => localStorage.removeItem(k));
    localStorage.setItem("placera_migrated", "1");
  }
  if (localStorage.getItem("placera_seeded") === "v1") return;

  const users = [
    { id: "u_student", name: "Aarav Sharma", email: "student@placera.app", password: "demo123", role: "student", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=aarav", isVerified: true, createdAt: new Date().toISOString() },
    { id: "u_recruiter", name: "Maya Chen", email: "recruiter@placera.app", password: "demo123", role: "recruiter", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=maya", isVerified: true, createdAt: new Date().toISOString() },
    { id: "u_admin", name: "Admin", email: "admin@placera.app", password: "demo123", role: "admin", avatarUrl: "https://api.dicebear.com/7.x/avataaars/svg?seed=admin", isVerified: true, createdAt: new Date().toISOString() },
  ];

  const studentProfile = {
    userId: "u_student",
    bio: "CS junior passionate about building delightful user experiences. Currently exploring React, distributed systems, and design.",
    skills: ["React", "TypeScript", "Node.js", "TailwindCSS", "Figma"],
    resumeUrl: "aarav_resume.pdf",
    education: [
      { school: "IIT Bombay", degree: "B.Tech, Computer Science", start: "2022", end: "2026" },
    ],
    experience: [
      { company: "Lumen Studio", role: "Design Engineer Intern", start: "May 2024", end: "Aug 2024", summary: "Built a component library used across 3 product surfaces." },
    ],
    links: { github: "github.com/aarav", linkedin: "linkedin.com/in/aarav", portfolio: "aarav.dev" },
    profileCompletion: 78,
  };

  const recruiterProfile = {
    userId: "u_recruiter",
    companyName: "Nimbus Labs",
    logoUrl: COMPANIES[0].logo,
    website: "nimbus.dev",
    about: COMPANIES[0].about,
    isVerified: true,
  };

  const jobs = [];
  for (let i = 0; i < 12; i++) {
    const company = rand(COMPANIES);
    const title = rand(JOB_TITLES);
    const skills = randSubset(SKILLS, 4 + Math.floor(Math.random() * 3));
    const stipendMin = 20 + Math.floor(Math.random() * 30);
    jobs.push({
      id: `j_${i + 1}`,
      recruiterId: i === 0 ? "u_recruiter" : `u_r_${i}`,
      title,
      companyName: company.name,
      companyLogo: company.logo,
      description: `We are looking for a motivated ${title} to join ${company.name}. You'll work alongside senior engineers on real production systems, ship features used by thousands of customers, and grow under thoughtful mentorship.\n\nResponsibilities:\n• Build and maintain features end-to-end\n• Participate in code reviews and design discussions\n• Write tests and clean documentation\n• Collaborate cross-functionally with design and PM`,
      type: rand(["Internship", "Full-time", "Part-time"]),
      location: rand(LOCATIONS),
      isRemote: Math.random() > 0.6,
      stipendMin,
      stipendMax: stipendMin + 10 + Math.floor(Math.random() * 30),
      skillsRequired: skills,
      deadline: new Date(Date.now() + (7 + Math.random() * 30) * 86400000).toISOString(),
      status: i < 10 ? "approved" : "pending",
      screeningQuestions: [
        "Why are you interested in this role?",
        "Describe a project you're proud of.",
      ],
      viewCount: Math.floor(Math.random() * 500) + 50,
      applicationCount: Math.floor(Math.random() * 80),
      createdAt: new Date(Date.now() - Math.random() * 14 * 86400000).toISOString(),
    });
  }

  const statuses = ["Applied", "Under Review", "Shortlisted", "Interview", "Selected"];
  const applications = jobs.slice(0, 5).map((j, idx) => ({
    id: `a_${idx + 1}`,
    studentId: "u_student",
    studentName: "Aarav Sharma",
    studentAvatar: "https://api.dicebear.com/7.x/avataaars/svg?seed=aarav",
    jobId: j.id,
    jobTitle: j.title,
    companyName: j.companyName,
    companyLogo: j.companyLogo,
    status: statuses[idx % statuses.length],
    coverNote: "Excited to apply — would love to contribute.",
    appliedAt: new Date(Date.now() - idx * 86400000).toISOString(),
    statusHistory: [{ status: "Applied", at: new Date(Date.now() - idx * 86400000).toISOString() }],
  }));

  const otherApplicants = [
    { name: "Riya Patel", seed: "riya" },
    { name: "Jordan Lee", seed: "jordan" },
    { name: "Sofia Garcia", seed: "sofia" },
    { name: "Kenji Tanaka", seed: "kenji" },
    { name: "Priya Kapoor", seed: "priya" },
  ];
  otherApplicants.forEach((s, idx) => {
    applications.push({
      id: `a_o_${idx + 1}`,
      studentId: `u_o_${idx + 1}`,
      studentName: s.name,
      studentAvatar: `https://api.dicebear.com/7.x/avataaars/svg?seed=${s.seed}`,
      jobId: "j_1",
      jobTitle: jobs[0].title,
      companyName: jobs[0].companyName,
      companyLogo: jobs[0].companyLogo,
      status: rand(statuses),
      coverNote: "I bring 2 internships and strong frontend chops.",
      appliedAt: new Date(Date.now() - (idx + 1) * 2 * 86400000).toISOString(),
      statusHistory: [{ status: "Applied", at: new Date().toISOString() }],
      skills: randSubset(SKILLS, 4),
    });
  });

  const notifications = [
    { id: "n_1", userId: "u_student", type: "status", message: "Your application to Frontend Engineer Intern moved to Shortlisted.", isRead: false, createdAt: new Date(Date.now() - 3600000).toISOString() },
    { id: "n_2", userId: "u_student", type: "info", message: "5 new internships matching your skills.", isRead: false, createdAt: new Date(Date.now() - 7200000).toISOString() },
    { id: "n_3", userId: "u_recruiter", type: "application", message: "New applicant for Frontend Engineer Intern.", isRead: false, createdAt: new Date(Date.now() - 1800000).toISOString() },
  ];

  localStorage.setItem("placera_users", JSON.stringify(users));
  localStorage.setItem("placera_studentProfiles", JSON.stringify([studentProfile]));
  localStorage.setItem("placera_recruiterProfiles", JSON.stringify([recruiterProfile]));
  localStorage.setItem("placera_jobs", JSON.stringify(jobs));
  localStorage.setItem("placera_applications", JSON.stringify(applications));
  localStorage.setItem("placera_notifications", JSON.stringify(notifications));
  localStorage.setItem("placera_savedJobs", JSON.stringify({ u_student: [] }));
  localStorage.setItem("placera_seeded", "v1");
}

// CRUD helpers
const get = (key, def = []) => JSON.parse(localStorage.getItem(key) || JSON.stringify(def));
const set = (key, val) => localStorage.setItem(key, JSON.stringify(val));

export const db = {
  getUsers: () => get("placera_users"),
  addUser: (u) => { const users = get("placera_users"); users.push(u); set("placera_users", users); return u; },
  findUserByEmail: (email) => get("placera_users").find((u) => u.email === email),

  getJobs: () => get("placera_jobs"),
  getJob: (id) => get("placera_jobs").find((j) => j.id === id),
  addJob: (j) => { const jobs = get("placera_jobs"); jobs.unshift(j); set("placera_jobs", jobs); return j; },
  updateJob: (id, patch) => { const jobs = get("placera_jobs"); const i = jobs.findIndex((j) => j.id === id); if (i >= 0) { jobs[i] = { ...jobs[i], ...patch }; set("placera_jobs", jobs); } },
  deleteJob: (id) => { set("placera_jobs", get("placera_jobs").filter((j) => j.id !== id)); },

  getApplications: () => get("placera_applications"),
  addApplication: (a) => { const apps = get("placera_applications"); apps.unshift(a); set("placera_applications", apps); return a; },
  updateApplication: (id, patch) => { const apps = get("placera_applications"); const i = apps.findIndex((a) => a.id === id); if (i >= 0) { apps[i] = { ...apps[i], ...patch }; set("placera_applications", apps); } },

  getStudentProfile: (userId) => get("placera_studentProfiles").find((p) => p.userId === userId),
  upsertStudentProfile: (profile) => { const list = get("placera_studentProfiles"); const i = list.findIndex((p) => p.userId === profile.userId); if (i >= 0) list[i] = profile; else list.push(profile); set("placera_studentProfiles", list); },
  getRecruiterProfile: (userId) => get("placera_recruiterProfiles").find((p) => p.userId === userId),
  upsertRecruiterProfile: (profile) => { const list = get("placera_recruiterProfiles"); const i = list.findIndex((p) => p.userId === profile.userId); if (i >= 0) list[i] = profile; else list.push(profile); set("placera_recruiterProfiles", list); },

  getNotifications: (userId) => get("placera_notifications").filter((n) => n.userId === userId),
  addNotification: (n) => { const list = get("placera_notifications"); list.unshift(n); set("placera_notifications", list); },
  markNotificationRead: (id) => { const list = get("placera_notifications"); const i = list.findIndex((n) => n.id === id); if (i >= 0) { list[i].isRead = true; set("placera_notifications", list); } },

  getSavedJobs: (userId) => (get("placera_savedJobs", {})[userId] || []),
  toggleSavedJob: (userId, jobId) => {
    const obj = get("placera_savedJobs", {});
    const arr = obj[userId] || [];
    const i = arr.indexOf(jobId);
    if (i >= 0) arr.splice(i, 1); else arr.push(jobId);
    obj[userId] = arr;
    set("placera_savedJobs", obj);
    return arr;
  },
};

export const SKILL_OPTIONS = SKILLS;

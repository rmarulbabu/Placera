# LaunchPad — Internship & Placement Portal (Frontend MVP)

## Original Problem Statement
Build "LaunchPad" — a production-grade Internship & Placement Portal MERN app feeling like a real SaaS product (Internshala/LinkedIn Jobs quality). User asked for **frontend-only React** in this iteration.

## User Choices
- Backend: Mock data with localStorage persistence (1a)
- Default view: Marketing landing → auth (2a)
- Theme: Light + dark with toggle (3c)
- Demo accounts: Yes, seeded
- Vibe: Clean SaaS (delegated to design agent → Swiss/High-Contrast archetype)

## Architecture
- React 19 + React Router v7 + TanStack Query + sonner (toasts) + Recharts (analytics)
- shadcn/ui components, Tailwind, custom CSS variables for light/dark
- Auth state: React Context (`AuthProvider`) backed by localStorage
- Data layer: `db` CRUD helpers wrapping localStorage keys (`lp_users`, `lp_jobs`, `lp_applications`, `lp_notifications`, `lp_studentProfiles`, `lp_recruiterProfiles`, `lp_savedJobs`)
- Seeded on first app mount via `seedDatabase()` with 3 demo users, 12 jobs, 10 applications, 3 notifications

## Demo Credentials (all password: demo123)
- student@launchpad.dev → Student dashboard
- recruiter@launchpad.dev → Recruiter dashboard
- admin@launchpad.dev → Admin dashboard

## What's Implemented (Feb 2026)
**Public**
- Marketing landing (hero + bento features + how-it-works + CTA + footer)
- Login (with one-click demo account autofill)
- Signup (role selector: student / recruiter)
- 404 page

**Student**
- Job feed with search, location, remote-only, stipend slider, multi-skill filter, sort (recent / match / stipend)
- Job detail with viewCount tracking, save-for-later, apply dialog (cover note + screening questions)
- Application Kanban tracker (6 columns, HTML5 drag-and-drop, live status update)
- Profile editor: bio, skills (tag input + suggestions), education timeline, experience, links, resume placeholder, **profile strength meter** that auto-computes

**Recruiter**
- Dashboard with 4 stat cards + list of own postings
- 4-step **job posting wizard** (Role → Details → Screening → Review)
- ATS-style applicants page with search, status filter, per-row status select, **bulk status update**, side-sheet applicant detail with resume placeholder

**Admin**
- 4 platform stat cards
- Activity line chart (7-day signups/applications/postings) via Recharts
- Application funnel pie chart
- Pending job approvals (approve / reject)
- Recent users list

**Cross-cutting**
- Dark / light theme toggle (CSS variables)
- Notifications dropdown with unread indicator
- User menu (Profile / Dashboard / Logout)
- Toast feedback on every action
- Role-based route protection (`ProtectedRoute`)

## Tests (Iteration 1)
`frontend: 100% (11/11)` — landing, theme toggle, all 3 demo logins, job feed + filters, apply flow, kanban render, profile, recruiter dashboard, admin approvals, route protection, 404.

## Backlog / Next Action Items
- P1: Real backend (FastAPI + MongoDB) to replace localStorage layer
- P1: Resume PDF preview (currently mock filename)
- P2: Saved searches & smart match % indicator on job cards
- P2: Recruiter team-seats (invite co-recruiters)
- P2: In-app messaging between recruiter ↔ student
- P3: Framer Motion page transitions & richer micro-animations
- P3: Email verification + password reset flows

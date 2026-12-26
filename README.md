# HireSense – AI Recruitment Platform

A runnable MERN full-stack recruitment platform with recruiter/candidate accounts, job management, applications, resume upload and AI-assisted resume screening.

## Stack
- Frontend: React, Vite, JavaScript, React Router, Axios
- Backend: Node.js, Express
- Database: MongoDB + Mongoose
- Authentication: JWT + bcrypt
- AI: Google Gemini API (optional; core app works without it)
- Resume extraction: `pdf-parse` and `mammoth`

## Requirements
- Node.js 18+
- MongoDB local instance or MongoDB Atlas connection string
- Optional Gemini API key

## 1. Configure the backend

```bash
cd backend
cp .env.example .env
```

Edit `backend/.env`:
- `MONGO_URI`: your MongoDB connection string
- `JWT_SECRET`: use a long random secret
- `GEMINI_API_KEY`: optional, for AI features

Install and start:
```bash
npm install
npm run dev
```
Backend runs at `http://localhost:5000`.

## 2. Configure the frontend

Open a second terminal:
```bash
cd frontend
cp .env.example .env
npm install
npm run dev
```
Frontend runs at `http://localhost:5173`.

## 3. Try the application
1. Register an account as a **Recruiter**.
2. Create a job from the recruiter dashboard.
3. Register another account as a **Candidate**.
4. Upload a PDF or DOCX resume from the profile panel.
5. Browse jobs and apply.
6. As a recruiter, open an application to review the resume and run AI screening.

## AI configuration
HireSense sends resume text and job requirements to Gemini only when `GEMINI_API_KEY` is configured. If no key is configured, the app provides a transparent rule-based matching fallback. Never upload confidential candidate data to an AI provider without appropriate consent.

## Project structure
```text
backend/   server.js, src/{middleware,models,routes,utils}
frontend/  src/{App.jsx,main.jsx,styles.css,services}
```

## Main API routes
- `POST /api/auth/register`
- `POST /api/auth/login`
- `GET /api/auth/me`
- `GET/POST /api/jobs`
- `GET/PUT/DELETE /api/jobs/:id`
- `POST /api/applications`
- `GET /api/applications/mine`
- `GET /api/applications/recruiter`
- `PATCH /api/applications/:id/status`
- `POST /api/resumes/upload`
- `POST /api/ai/analyze/:applicationId`
- `POST /api/ai/interview-questions`

## Notes
- This is a complete starter MVP, not a production-audited hiring system.
- Before production, add rate limiting, email verification, password reset, malware scanning, secure object storage, audit logs, stronger validation, privacy/retention controls, and human review of AI recommendations.
- AI-generated scores are decision-support signals, not objective measures of candidate quality. Recruiters should review evidence and avoid using protected or sensitive attributes.

# HireSense

A job portal built with the MERN stack. Recruiters post jobs and review applicants. Candidates upload a resume and apply.

## Screenshots

*Sample data only.*

**Candidate: browse jobs**

![Job list](screenshots/jobs.png)

**Recruiter: overview**

![Recruiter dashboard](screenshots/recruiter.png)

**Recruiter: resume review (keyword match)**

![Application review](screenshots/review.png)

## Features

**Candidates**
- Search open jobs and apply with an optional cover letter
- Upload a PDF or DOCX resume (max 5 MB)
- Track application status

**Recruiters**
- Post and close jobs
- Read applicants’ resume text and cover letters
- Update application status
- Screen resumes against the job’s required skills
- Generate interview questions

## Resume screening

Without an API key, HireSense does a **keyword match** between the job’s listed skills and the resume, and uses template interview questions. If you add a `GEMINI_API_KEY`, it uses Google Gemini instead.

A score is only a starting point for review, not a hiring decision.

## Tech stack

| Part | Tools |
|---|---|
| Frontend | React, Vite, Axios, Lucide, CSS |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JWT, bcryptjs |
| Resume reading | Multer, pdf-parse, Mammoth |
| AI (optional) | Google Gemini API |

## Run it locally

You need Node.js 20.19 or newer, and MongoDB (local or Atlas).

**Backend**

```bash
cd backend
npm install
cp .env.example .env    # Windows: copy .env.example .env
npm run dev
```

Set `JWT_SECRET` in `backend/.env` to a long random value.

**Frontend** (in a second terminal)

```bash
cd frontend
npm install
cp .env.example .env    # Windows: copy .env.example .env
npm run dev
```

Open http://localhost:5173.

**Port 5000 already in use?** This is common on macOS because of AirPlay Receiver. Set `PORT=5001` in `backend/.env` and `VITE_API_URL=http://localhost:5001/api` in `frontend/.env`, then restart both.

## Project structure

```text
backend/    server.js, src/{middleware,models,routes,utils}
frontend/   src/{App.jsx,main.jsx,styles.css,services}
```

## Known limitations

- Closed jobs still appear under “Active” on the recruiter overview
- The original resume file is not stored, only its text

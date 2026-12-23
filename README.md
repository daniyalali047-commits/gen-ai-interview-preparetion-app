<p align="center">
  <img src="docs/assets/homepage-preview.png" alt="Gen AI Interview Preparation authenticated home page" width="100%" />
</p>

# Gen AI Interview Preparation

Prepare for a specific opportunity—not just a generic interview. This full-stack app turns a candidate’s resume, target job description, and self-description into a personalized interview report with role-specific questions, skill-gap insights, and an actionable preparation plan.

## What the app offers

- **Authenticated workspace:** Register or sign in to reach the home page, learn about the product, create reports, and revisit saved reports.
- **Tailored interview report:** Upload a PDF resume and provide job and self descriptions to generate:
  - A resume-to-role match score
  - Technical and behavioral questions with interviewer intent and suggested answers
  - Skill gaps with severity
  - A day-by-day preparation plan
- **Saved reports:** Reports are stored in MongoDB and can be reopened from the workspace.
- **Report PDF:** Download the generated report itself as a PDF.
- **Tailored resume PDF:** Generate a separate resume PDF based on the saved report and its source information.
- **Email-confirmed logout:** The signed-in user enters their account email in the home-page confirmation dialog before logging out.

AI-generated material is a preparation aid, not a guarantee of interview performance. Review it for accuracy and make sure any resume content reflects your real experience.

## User journey

1. The root URL opens the sign-in page. New users can register, then sign in.
2. After authentication, users land on the workspace, with About Us, Generate Report, and Your Reports sections.
3. The user uploads a resume PDF and enters the job description and self-description.
4. The backend extracts resume text, asks Gemini for a structured report, validates the response, and saves it to MongoDB.
5. The report page presents the match score, questions, skill gaps, and preparation plan.
6. The saved report can be downloaded as a PDF. The separate resume-PDF action creates a tailored resume using Gemini.

## Technology

| Area | Technologies |
| --- | --- |
| Frontend | React 19, React Router, Axios, Sass, Vite |
| Backend | Node.js, Express 5 |
| Database | MongoDB, Mongoose |
| AI | Google Gemini through `@google/genai` |
| PDF processing | `pdf-parse` for uploaded resumes; PDFKit for generated PDFs |
| Authentication | bcrypt password hashing, JWT cookie, MongoDB token blacklist |
| Validation | Zod and `zod-to-json-schema` |

## Project structure

```text
.
├── backend/
│   ├── index.js
│   └── src/
│       ├── app.js
│       ├── config/                 # MongoDB connection
│       ├── controllers/            # Authentication and interview report handlers
│       ├── middlewares/            # JWT authentication and PDF upload handling
│       ├── models/                 # Users, reports, and blacklisted tokens
│       ├── routes/
│       └── services/               # Gemini prompts, validation, and PDF generation
├── frontend/
│   └── src/
│       ├── app-routes.jsx
│       └── features/
│           ├── authenticaton/      # Auth pages, context, hooks, and API calls
│           └── interview/          # Workspace, reports, PDF downloads, and styles
└── docs/
    └── assets/
        └── homepage-preview.png
```

## Run locally

### Prerequisites

- Node.js and npm versions supported by the installed Vite release
- A MongoDB database (local or hosted)
- A Google Gemini API key with access to the configured models

### 1. Configure the backend

Create `backend/.env`:

```dotenv
MONGO_URI=mongodb://127.0.0.1:27017/interview-prep
JWT_SECRET=replace-with-a-long-random-secret
GOOGLE_GEMINI_API=replace-with-your-Gemini-API-key
```

For MongoDB Atlas, use a **database user** in the connection URI, allow the backend host in the Atlas network access list, and URL-encode special characters in the database password. Keep `.env` files and API keys private.

### 2. Install dependencies

```bash
npm --prefix backend install
npm --prefix frontend install
```

### 3. Configure frontend and CORS origins

The frontend API services and backend CORS currently use fixed GitHub Codespaces origins. For local development or another deployment, make the values match your actual origins:

- Set the backend base URL in:
  - `frontend/src/features/authenticaton/services/auth-api.js`
  - `frontend/src/features/interview/services/api.js`
- Set the allowed frontend origin in `backend/src/app.js`.

For local development, the usual Vite and Express origins are `http://localhost:5173` and `http://localhost:3000`. CORS origin matching must be exact; do not add a trailing slash.

### 4. Start the apps

Run each command in a separate terminal:

```bash
npm --prefix backend run dev
```

```bash
npm --prefix frontend run dev
```

Open the frontend URL printed by Vite. Confirm that the backend logs **Connected to Db** before testing registration or report generation. The backend listens on port `3000`.

## API reference

All endpoints are mounted under `/api`. **Protected** endpoints require the JWT cookie from login. The frontend sends credentialed requests.

### Authentication

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/auth/register` | Public | Create an account with `username`, `email`, and `password`. |
| `POST` | `/api/auth/login` | Public | Sign in with `email` and `password`; sets the JWT cookie. |
| `GET` | `/api/auth/logout` | Public | Blacklist the current token and clear the cookie. |
| `GET` | `/api/auth/get-me` | Protected | Return the signed-in user’s basic profile. |

### Interview reports

| Method | Path | Access | Purpose |
| --- | --- | --- | --- |
| `POST` | `/api/interview` | Protected | Generate and save a report. Send `multipart/form-data` with a `resume` PDF, `jobdescription`, and `selfdescription`. |
| `GET` | `/api/interview/report/:id` | Protected | Fetch a report by its MongoDB ID. |
| `GET` | `/api/interview/report/pdf/:interviewReportId` | Protected | Download the saved report as a PDF; the export checks report ownership. |
| `GET` | `/api/interview/user/:userId` | Protected | List reports for a user ID. |
| `POST` | `/api/interview/resume/pdf/:interviewReportId` | Protected | Generate a tailored resume PDF from a saved report. |

## How report generation works

- Resume PDFs are uploaded to memory and limited to **3 MB**; extracted text and the submitted descriptions are stored with the saved report.
- Gemini is prompted to tailor its questions and preparation advice to the candidate’s evidence and the target job. The response is validated against a Zod schema before it is saved.
- The AI service retries overload and rate-limit responses (`503` and `429`) across configured fallback models. If every attempt fails, report generation returns an error and no report is saved.
- Report-PDF export formats the saved report data. Tailored resume-PDF generation is a separate AI request.

## Development checks

```bash
npm --prefix frontend run lint
npm --prefix frontend run build
```

The backend currently has no automated test suite; its `test` script is a placeholder.

## Privacy and deployment notes

- Resumes and descriptions may contain personal information. They are processed by the backend and stored with generated reports in MongoDB; decide on retention and deletion policies before production use.
- Keep Gemini credentials on the backend. Never put API keys in frontend code or commit them to the repository.
- Update the fixed API and CORS origins before deploying outside the current Codespaces setup.
- Review cookie security settings (`HttpOnly`, `Secure`, and `SameSite`) and ensure report ownership checks cover every report-reading endpoint before production.
- Check all AI-generated content for accuracy and remove personal information you do not want to share before using or distributing generated documents.

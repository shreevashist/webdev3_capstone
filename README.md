# LearnHub: Learning Management System (MERN)

Instructors publish courses, students enrol and learn lesson by lesson, take auto-graded quizzes, and admins approve or block courses.

**Stack:** Express, MongoDB/Mongoose, dotenv, bcrypt, jsonwebtoken (backend). React, react-router-dom, Fetch API, Context API (frontend, built with Vite).

## Roles
| Role | Can do |
|---|---|
| Student | Browse approved courses, enrol, read lessons, mark lessons complete, take quizzes |
| Instructor | Create courses, modules, lessons and quizzes, view analytics |
| Admin | Approve or block courses, block or unblock users |

## Setup

### Prerequisites
Node.js 18+ and MongoDB (local or MongoDB Atlas).

### Backend
```bash
cd backend
cp .env.example .env      # then edit the values
npm install
npm run seed              # creates the admin account
npm run dev               # http://localhost:5000
```

### Frontend
```bash
cd frontend
npm install
npm run dev               # http://localhost:5173 (proxies /api to port 5000)
```

### Environment variables (`backend/.env`)
| Variable | Purpose |
|---|---|
| PORT | API port (default 5000) |
| MONGO_URI | MongoDB connection string |
| ACCESS_SECRET / REFRESH_SECRET | Secrets for signing JWTs (use different long random values) |
| ACCESS_EXPIRES / REFRESH_EXPIRES | Token lifetimes (15m / 7d) |
| CLIENT_URL | Allowed CORS origin (frontend URL) |
| ADMIN_NAME / ADMIN_EMAIL / ADMIN_PASSWORD | Used by `npm run seed` |

Frontend (`frontend/.env`, production only): `VITE_API_URL=https://your-backend/api`.
`.env` is listed in `.gitignore` and must never be committed.

## Project structure
```
backend/
  config/       db.js
  models/       User Course Lesson Enrollment Quiz Attempt
  controllers/  auth course lesson enrollment quiz analytics admin
  routes/       one router per controller
  middleware/   auth.js (verifyJWT)  role.js (authorize)  errorHandler.js
  utils/        AppError asyncHandler generateTokens access
  server.js  seed.js
frontend/src/
  api.js (fetch wrapper + auto refresh)  context/AuthContext.jsx
  components/ (Navbar, ProtectedRoute)   pages/ (Login ... Admin)
```

## Database design (ER diagram)
```mermaid
erDiagram
  USER ||--o{ COURSE : "teaches (instructor)"
  USER ||--o{ ENROLLMENT : "enrols (student)"
  COURSE ||--o{ ENROLLMENT : has
  COURSE ||--o{ LESSON : contains
  COURSE ||--o{ QUIZ : has
  QUIZ ||--o{ ATTEMPT : receives
  USER ||--o{ ATTEMPT : makes
  COURSE ||--|{ MODULE : "embeds"
  QUIZ ||--|{ QUESTION : "embeds"
  USER {
    string name
    string email
    string password
    string role
    boolean isBlocked
    string refreshToken
  }
  COURSE {
    string title
    string description
    ObjectId instructor
    string status
  }
  MODULE {
    string title
    number order
  }
  LESSON {
    ObjectId course
    ObjectId moduleId
    string title
    string content
    string videoUrl
    number order
  }
  ENROLLMENT {
    ObjectId student
    ObjectId course
    ObjectId_array completedLessons
  }
  QUIZ {
    ObjectId course
    string title
  }
  QUESTION {
    string text
    string_array options
    number correctIndex
  }
  ATTEMPT {
    ObjectId student
    ObjectId quiz
    number_array answers
    number score
    number total
    date submittedAt
  }
```
Paste the block into https://mermaid.live to export an image.

**Embedded vs referenced:** modules and quiz questions are embedded (small, bounded, always read with their parent). Lessons, enrollments and attempts are referenced (large or unbounded, queried on their own).

**Indexes:** unique `User.email`; unique compound `Enrollment {student, course}` (no double enrolment); `Course {status, createdAt}`; `Lesson {course, order}`.

**Aggregations** (`GET /api/analytics/instructor`): enrolments per course (`$match`, `$lookup`, `$project` with `$size`) and average quiz score per quiz (`$lookup`, `$unwind`, `$match`, `$group` with `$avg`). Enrolment progress also uses a `$group` to count lessons per course.

## Security notes
Passwords hashed with bcrypt (10 rounds). Access token 15 min, refresh token 7 days stored on the user and revoked on logout or block. Admin accounts cannot self-register. Quiz answers are graded on the server and `correctIndex` is never sent to students. Role checks use the `authorize` middleware.

## API documentation
Base URL: `/api`. All routes except register, login and refresh need `Authorization: Bearer <accessToken>`.

| Method | Endpoint | Role | Description |
|---|---|---|---|
| POST | /auth/register | public | `{name,email,password,role: student\|instructor}` |
| POST | /auth/login | public | Returns `accessToken`, `refreshToken`, `user` |
| POST | /auth/refresh | public | `{refreshToken}` returns a new `accessToken` |
| POST | /auth/logout | any | Revokes the refresh token |
| GET | /auth/me | any | Current user |
| GET | /courses?search= | any | Approved courses |
| GET | /courses/mine | instructor | Own courses |
| GET | /courses/all | admin | All courses |
| POST | /courses | instructor | `{title,description,modules:[...]}` (status starts as pending) |
| GET | /courses/:id | any | Course details |
| PATCH | /courses/:id/status | admin | `{status: approved\|blocked\|pending}` |
| POST | /courses/:id/modules | instructor (owner) | `{title}` |
| POST | /courses/:id/enroll | student | Enrol in an approved course (409 if already enrolled) |
| GET | /courses/:id/lessons | enrolled student, owner, admin | Lessons in order |
| POST | /courses/:id/lessons | instructor (owner) | `{title,content,videoUrl,moduleId}` |
| GET | /courses/:id/quizzes | enrolled student, owner, admin | Quiz list |
| POST | /courses/:id/quizzes | instructor (owner) | `{title,questions:[{text,options[],correctIndex}]}` |
| GET | /enrollments/my | student | Enrolments with progress |
| GET | /enrollments/course/:courseId | student | Enrolment and progress for one course |
| PATCH | /enrollments/:id/complete/:lessonId | student | Mark lesson complete |
| GET | /quizzes/:id | enrolled student, owner | Quiz without answers (for students) |
| POST | /quizzes/:id/attempt | student | `{answers:[0,2,...]}` returns score and per-question result |
| GET | /quizzes/:id/attempts/my | student | Own attempts |
| GET | /analytics/instructor | instructor | Enrolments per course, average quiz scores |
| GET | /admin/users | admin | All users |
| PATCH | /admin/users/:id/block | admin | `{isBlocked: true\|false}` |

Errors always return `{ "success": false, "message": "..." }` with 400, 401, 403, 404, 409 or 500.

## Postman
Import `docs/LearnHub.postman_collection.json`. Run `npm run seed` first, then work through the folders in order. The three Login requests switch the active role by saving `{{accessToken}}`.

## Deployment
MongoDB Atlas for the database, Render for the backend (set the env variables there), Vercel or Netlify for the frontend (set `VITE_API_URL`, and add a rewrite of all paths to `index.html` for React Router). Set `CLIENT_URL` on the backend to the frontend URL.



## Live Deployment

- **Frontend (Vercel):** https://webdev3-capstone.vercel.app/
- **Backend (Render):** https://webdev3-capstone.onrender.com/
# NexLern: Learning Management System

> Learn Next. Grow Always.

NexLern is a full-stack learning management system with separate experiences for students, instructors and administrators. Instructors build courses from sections, lessons, quizzes and assignments; students enroll, learn and submit work; admins manage users and review instructor applications.

**Live demo:** https://learning-management-system-peach-kappa.vercel.app

## Features

**Students**
- Browse the course catalogue, register and enroll
- View lessons, take quizzes with automatic scoring, and submit assignments
- Keep lesson notes and collect certificates
- See course completion, daily activity, quiz scores and grades as charts

**Instructors**
- Register with a CV (PDF, DOC or DOCX)
- Create, publish and manage courses, sections and lessons
- Add lessons from a YouTube link, an uploaded video or documents
- Search, edit and delete videos, links and files in the media library
- Hide a lesson from students and show it again
- Build quizzes with multiple-choice questions, and create and grade assignments
- Follow student progress and issue certificates

**Admins**
- Review instructor applications and CVs, then approve or reject them
- Block or unblock students, and view courses and platform statistics
- Search, add, edit, hide and delete lessons and files in any course. A lesson hidden by an admin can only be shown again by an admin

**Everyone**
- Dark theme by default, with a light theme that is remembered
- A short tour on the first visit to each page, which the "?" button replays
- A help chat with built-in answers. It runs in the browser and sends nothing to a server
- Animation stops when the device asks for reduced motion

New instructors can sign in only after an admin approves them. CVs and assignment submissions are private.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS 4, Recharts, Axios |
| Backend | Node.js (ES modules), Express 4, Multer, Morgan |
| Database | MySQL 8 via `mysql2` |
| Auth | JWT (7-day tokens), bcrypt |
| Hosting config | Vercel (client), Railway (server) |

## Architecture

```mermaid
flowchart LR
    Browser["React client"] -->|"/api + Bearer JWT"| API["Express API"]
    API --> MW["Auth and role middleware"]
    MW --> C["Controllers"]
    C --> DB[("MySQL")]
    C --> FS["server/uploads"]
```

```text
.
├── client/                       # React app
│   ├── public/                   # Icons and manifest
│   └── src/
│       ├── api/                  # Axios instance and API functions
│       ├── components/           # Shared, course and UI components
│       ├── context/              # Auth state
│       └── pages/                # Landing, auth, dashboards, course pages
├── server/                       # Express API
│   ├── scripts/                  # Database and admin utilities
│   ├── uploads/                  # Uploaded files
│   └── src/
│       ├── config/               # MySQL connection pool
│       ├── controllers/          # Request handlers and queries
│       ├── db/                   # Schema, init scripts, migrations
│       ├── middleware/           # Auth and error handling
│       ├── routes/               # Route definitions
│       └── utils/                # Upload handling
├── COMPLETE_DATABASE_SCHEMA.sql  # Full schema
├── LMS_API.postman_collection.json
└── package.json                  # Scripts that run both apps
```

## Getting started

### Prerequisites

- Node.js 20.19+ or 22.12+
- MySQL 8.0.29+ with SSL enabled (MySQL 8 enables it by default; the server always connects over SSL)

### 1. Clone and install

```bash
git clone https://github.com/AsfandAhmad/Learning_Management_system.git
cd Learning_Management_system
npm run install:all
```

### 2. Configure the server

Copy `server/.env.example` to `server/.env` and fill it in:

```env
PORT=5000
NODE_ENV=development

DB_HOST=127.0.0.1
DB_PORT=3306
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=NexLern

JWT_SECRET=replace_with_a_long_random_string

# Optional: extra allowed frontend origins, comma-separated
ALLOWED_ORIGINS=
```

The five `DB_*` values above are required; the server does not start without them. Set `DB_SSL_REJECT_UNAUTHORIZED=true` to verify the database certificate.

The client needs no configuration in development, because Vite proxies `/api` and `/uploads` to `http://localhost:5000` (change this with `API_PROXY_TARGET`). To use a different API, set `VITE_API_URL` in `client/.env`.

### 3. Create the database

```bash
mysql -u root -p -e "CREATE DATABASE NexLern"
mysql -u root -p --init-command="SET FOREIGN_KEY_CHECKS=0" NexLern < COMPLETE_DATABASE_SCHEMA.sql
```

Foreign key checks are turned off for the import because some tables reference tables created later in the file.

If your database was created before December 26, 2026, update it instead of importing the schema again. From `server/`, run:

```bash
npm run db:migrate
```

This adds the lesson visibility columns and keeps your data. It uses the five `DB_*` values, prints the database it changes, and can be run again safely.

> [!WARNING]
> `npm run server:db:init` is a reset: it **drops all existing tables** in the configured database and recreates them. It also creates a smaller schema, without quiz descriptions, passing marks, views or stored procedures.

### 4. Run

```bash
npm run dev
```

- Client: http://localhost:3000
- API: http://localhost:5000/api
- Health check: http://localhost:5000/api/health

### 5. Create an admin

Set `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `server/.env`, then run:

```bash
cd server
npm run db:seed-admin
```

Then sign in using the admin login at `/admin/login`.

## Scripts

Run these from the repository root.

| Command | Purpose |
| --- | --- |
| `npm run install:all` | Install root, server and client dependencies |
| `npm run dev` | Run client and server together |
| `npm run server:dev` / `npm run client:dev` | Run one of them |
| `npm start` | Start the API without auto-reload |
| `npm run client:build` | Build the client into `client/dist` |
| `npm run client:lint` | Lint the client |
| `npm run server:test` | Test the database connection |
| `npm run db:migrate` (in `server/`) | Update an existing database without losing data |
| `npm run server:db:init` | Reset the database (**deletes data**) |

To approve an instructor from the command line, run `node scripts/approve-teacher.js <email>` in `server/`. Set `DB_SSL=true` if your database requires SSL.

## API overview

All routes start with `/api`. Protected routes expect an `Authorization: Bearer <token>` header.

| Route | Purpose |
| --- | --- |
| `/auth` | Registration and login for each role |
| `/courses` | Course listing, management and enrollment |
| `/courses/:courseId/sections` | Sections and curriculum |
| `/sections/:sectionId/lessons` | Lessons, videos, documents, notes and progress |
| `/courses/:courseId/lessons/:lessonId/visibility` | Hide or show a lesson |
| `/courses/:courseId/quizzes` | Quizzes, submissions and attempts |
| `/courses/:courseId/quizzes/:quizId/questions` | Quiz questions |
| `/courses/:courseId/assignments` | Assignments, submissions and grading |
| `/enrollments` | Enrollments, progress and certificates |
| `/progress` | Student and instructor analytics, and chart data (`/progress/student/charts`) |
| `/activities` | Activity logs |
| `/student`, `/teacher` | Profiles and role-specific data, including the media library (`/teacher/media`) |
| `/admin` | User management, statistics and the content list (`/admin/content`) |

Import `LMS_API.postman_collection.json` into Postman for sample requests; it does not cover the newest endpoints yet. See `server/src/routes/` for every endpoint.

## Deployment

**Existing database:** update it before you deploy the new server, because the new code needs the new columns. The old server keeps working after the update, so use this order:

1. Back up the database.
2. In `server/`, run `npm run db:migrate` with the `DB_*` values of the production database. Check the database name and host it prints.
3. Deploy the server.
4. Deploy the client.

**Server (Railway):** use `server/` as the root directory; `railway.toml` defines the build and start commands. Set the variables from `server/.env`, and add your frontend URL to `ALLOWED_ORIGINS` (`*.vercel.app` origins are already allowed). Uploads are written to local disk, so attach persistent storage to keep them between deployments.

**Client (Vercel):** use `client/` as the root directory, with `npm run build` as the build command and `dist` as the output directory. Set `VITE_API_URL` to the server URL.

## Known limitations

- This is a learning project. Review authentication and access control before using it in production.
- Quiz time limits are enforced in the browser only.
- Login has no rate limiting, and changing a password does not sign out other sessions.
- Uploaded lesson files are served by direct link, so someone who saved the link to a file can still open it after its lesson is hidden.
- There is no automated test suite in the repository yet.

## Contributing

1. Fork the repository and create a branch.
2. Make your changes, and check that `npm run client:build` succeeds and `npm run client:lint` reports no errors.
3. Open a pull request describing what changed and why.

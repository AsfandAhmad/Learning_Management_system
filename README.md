# NexLern: Learning Management System

> Learn Next. Grow Always.

NexLern is a full-stack learning management system with separate experiences for students, instructors and administrators. Instructors build courses from sections, lessons, quizzes and assignments; students enroll, learn and submit work; admins manage users and review instructor applications.

**Live demo:** https://learning-management-system-peach-kappa.vercel.app

## Features

**Students**
- Register, browse courses and enroll
- View lessons, take quizzes with automatic scoring, and submit assignments
- Track course progress

**Instructors**
- Register with a CV (PDF, DOC or DOCX)
- Create, publish and manage courses, sections and lessons
- Attach videos and documents to lessons
- Build quizzes with multiple-choice questions, and create assignments

**Admins**
- Review instructor applications and CVs, then approve or reject them
- View platform statistics

The API also has endpoints for lesson notes, assignment grading, certificates, activity logs and learning analytics.

## Tech stack

| Layer | Technologies |
| --- | --- |
| Frontend | React 19, Vite 7, React Router 7, Tailwind CSS 4, Axios |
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

Create `server/.env`:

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

Set every `DB_*` value. The server falls back to a hosted database configuration when they are missing.

The client needs no configuration in development, because Vite proxies `/api` to `http://localhost:5000`. To use a different API, set `VITE_API_URL` in `client/.env`.

### 3. Create the database

```bash
mysql -u root -p -e "CREATE DATABASE NexLern"
mysql -u root -p --init-command="SET FOREIGN_KEY_CHECKS=0" NexLern < COMPLETE_DATABASE_SCHEMA.sql
```

Foreign key checks are turned off for the import because some tables reference tables created later in the file.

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

Generate a password hash:

```bash
cd server
node -e "import('bcrypt').then(async b => console.log(await b.default.hash(process.argv[1], 10)))" "choose-a-strong-password"
```

Insert the admin in MySQL, using the hash you generated:

```sql
INSERT INTO Admin (FullName, Email, PasswordHash)
VALUES ('Admin', 'admin@example.com', '<generated-hash>');
```

Then sign in using the admin login in the site footer.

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
| `/courses/:courseId/quizzes` | Quizzes, submissions and attempts |
| `/courses/:courseId/quizzes/:quizId/questions` | Quiz questions |
| `/courses/:courseId/assignments` | Assignments, submissions and grading |
| `/enrollments` | Enrollments, progress and certificates |
| `/progress` | Student and instructor analytics |
| `/activities` | Activity logs |
| `/student`, `/teacher` | Profiles and role-specific data |
| `/admin` | User management and statistics |

Import `LMS_API.postman_collection.json` into Postman for sample requests. See `server/src/routes/` for every endpoint.

## Deployment

**Server (Railway):** use `server/` as the root directory; `railway.toml` defines the build and start commands. Set the variables from `server/.env`, and add your frontend URL to `ALLOWED_ORIGINS` (`*.vercel.app` origins are already allowed). Uploads are written to local disk, so attach persistent storage to keep them between deployments.

**Client (Vercel):** use `client/` as the root directory, with `npm run build` as the build command and `dist` as the output directory. Set `VITE_API_URL` to the server URL.

## Known limitations

- This is a learning project. Review authentication and access control before using it in production.
- Uploaded files are saved in `server/uploads`, but `/uploads` is served from a different directory, so file links currently return 404.
- The Express server does not serve the built client, so host the two separately.
- There is no automated test suite yet; `npm test` points to a script that is not in the repository.

## Contributing

1. Fork the repository and create a branch.
2. Make your changes, and check that `npm run client:build` succeeds and `npm run client:lint` shows no new problems (it currently reports existing ones).
3. Open a pull request describing what changed and why.

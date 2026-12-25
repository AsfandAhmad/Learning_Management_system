import express from "express";
import cors from "cors";
import morgan from "morgan";
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import authRoutes from "./routes/auth.routes.js";
import adminRoutes from "./routes/admin.routes.js";
import coursesRoutes from "./routes/courses.routes.js";
import teacherRoutes from "./routes/teacher.routes.js";
import studentRoutes from "./routes/student.routes.js";
import sectionsRoutes from "./routes/sections.routes.js";
import lessonsRoutes from "./routes/lessons.routes.js";
import assignmentsRoutes from "./routes/assignments.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
import enrollmentRoutes from "./routes/enrollment.routes.js";
import questionRoutes from "./routes/question.routes.js";
import activitylogRoutes from "./routes/activitylog.routes.js";
import fileRoutes from "./routes/file.routes.js";
import progressRoutes from "./routes/progress.routes.js";
import { notFound, errorHandler } from "./middleware/error.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();

// Honor X-Forwarded-* headers from Railway/hosting proxies
app.set('trust proxy', 1);

const allowedOrigins = [
  'http://localhost:5173',
  'http://localhost:3000',
  ...(process.env.ALLOWED_ORIGINS
    ? process.env.ALLOWED_ORIGINS.split(',').map((origin) => origin.trim()).filter(Boolean)
    : [])
];

const isAllowedOrigin = (origin, host) => {
  if (!origin) return true; // Allow server-to-server and tools without Origin header
  if (allowedOrigins.includes(origin)) return true;

  try {
    const url = new URL(origin);
    // Browsers also send Origin on same-origin writes, when this server hosts the client.
    return url.host === host || url.hostname.endsWith('.vercel.app');
  } catch {
    return false;
  }
};

// Middleware
app.use(cors((req, callback) => {
  if (isAllowedOrigin(req.headers.origin, req.headers.host)) {
    return callback(null, { origin: true, credentials: true });
  }
  callback(Object.assign(new Error('Not allowed by CORS'), { status: 403 }));
}));
app.use(express.json({ limit: "1mb" }));
app.use(express.urlencoded({ extended: true, limit: "1mb" }));
app.use(morgan("dev"));

app.use("/uploads", fileRoutes);
app.use("/api/uploads", fileRoutes);

app.get("/api/health", (_, res) => res.json({ ok: true }));

// JSON parse error handler (body-parser/express.json throws SyntaxError on bad JSON)
app.use((err, req, res, next) => {
  if (err && err instanceof SyntaxError && err.status === 400 && 'body' in err) {
    return res.status(400).json({ message: 'Invalid JSON payload' });
  }
  next(err);
});

// Authentication routes
app.use("/api/auth", authRoutes);

// Admin routes
app.use("/api/admin", adminRoutes);

// Teacher routes
app.use("/api/teacher", teacherRoutes);

// Student routes
app.use("/api/student", studentRoutes);

// Course routes with nested sections, assignments, and quizzes
app.use("/api/courses", coursesRoutes);
app.use("/api/courses/:courseId/sections", sectionsRoutes);
app.use("/api/sections/:sectionId/lessons", lessonsRoutes);
app.use("/api/courses/:courseId/lessons", lessonsRoutes);
app.use("/api/courses/:courseId/lectures", lessonsRoutes);
app.use("/api/courses/:courseId/assignments", assignmentsRoutes);
app.use("/api/assignments", assignmentsRoutes);
app.use("/api/courses/:courseId/quizzes", quizRoutes);
app.use("/api/quizzes", quizRoutes);

// Question routes
app.use("/api/courses/:courseId", questionRoutes);
app.use("/api/questions", questionRoutes);

// Activity Log routes
app.use("/api/activities", activitylogRoutes);

// Enrollment routes
app.use("/api/enrollments", enrollmentRoutes);

// Progress and Analytics routes
app.use("/api/progress", progressRoutes);

app.use("/api", notFound);

// Serve the built React app, if present, with a fallback for client-side routes
const clientDist = path.join(__dirname, "../../client/dist");
if (fs.existsSync(path.join(clientDist, "index.html"))) {
  app.use(express.static(clientDist));
  app.get("*", (req, res) => res.sendFile(path.join(clientDist, "index.html")));
}

// Error handling
app.use(notFound);
app.use(errorHandler);

export default app;

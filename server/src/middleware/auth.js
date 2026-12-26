import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";

const readToken = (req) => {
  const header = req.headers.authorization || "";
  return header.startsWith("Bearer ") ? header.slice(7) : null;
};

export function isAuth(req, res, next) {
  const token = readToken(req);
  if (!token) return res.status(401).json({ message: "No token provided" });

  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET);
  } catch {
    return res.status(401).json({ message: "Invalid or expired token" });
  }
  next();
}

// For public reads: sets req.user when a valid token is sent, otherwise continues anonymously.
export function optionalAuth(req, res, next) {
  const token = readToken(req);
  if (token) {
    try {
      req.user = jwt.verify(token, process.env.JWT_SECRET);
    } catch {
      req.user = undefined;
    }
  }
  next();
}

const isRead = (req) => req.method === "GET" || req.method === "HEAD";

// Tokens outlive a rejection or a block by up to 7 days, so writes re-check the account.
export async function isInstructor(req, res, next) {
  if (!req.user?.teacherId) {
    return res.status(403).json({ message: "Unauthorized - Teacher access required" });
  }
  if (isRead(req)) return next();

  try {
    const [rows] = await pool.query("SELECT Status FROM Teacher WHERE TeacherID = ?", [req.user.teacherId]);
    if (rows[0]?.Status !== "Approved") {
      return res.status(403).json({ message: "Your account is not approved" });
    }
    next();
  } catch (e) {
    next(e);
  }
}

// Lesson content is edited by teachers and admins. A deleted admin's token would otherwise still work.
export async function isContentEditor(req, res, next) {
  if (!req.user?.adminId) {
    if (req.user?.teacherId) return isInstructor(req, res, next);
    return res.status(403).json({ message: "Unauthorized - Teacher or admin access required" });
  }

  try {
    const [rows] = await pool.query("SELECT 1 FROM Admin WHERE AdminID = ?", [req.user.adminId]);
    if (!rows.length) return res.status(403).json({ message: "Your admin account no longer exists" });
    next();
  } catch (e) {
    next(e);
  }
}

export async function isStudent(req, res, next) {
  if (!req.user?.studentId) {
    return res.status(403).json({ message: "Unauthorized - Student access required" });
  }
  if (isRead(req)) return next();

  try {
    const [rows] = await pool.query("SELECT Status FROM Student WHERE StudentID = ?", [req.user.studentId]);
    if (!rows.length || rows[0].Status === "Blocked") {
      return res.status(403).json({ message: "Student account is blocked" });
    }
    next();
  } catch (e) {
    next(e);
  }
}

export function isAdmin(req, res, next) {
  if (!req.user?.adminId) {
    return res.status(403).json({ message: "Unauthorized - Admin access required" });
  }
  next();
}

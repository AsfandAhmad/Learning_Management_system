import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { pool } from "../config/db.js";
import { deleteFile } from "../utils/fileUpload.js";
import { insertCv } from "../utils/teacherCv.js";
import {
  hashPassword,
  httpError,
  normaliseEmail,
  parseRegistration
} from "../utils/accounts.js";
import { parseText } from "../utils/validate.js";

const TRANSIENT_DB_ERRORS = ["ECONNRESET", "PROTOCOL_CONNECTION_LOST"];
const LOOKUP_ATTEMPTS = 3;
const RETRY_DELAY_MS = 1000;

const signToken = (claims) =>
  jwt.sign(claims, process.env.JWT_SECRET, { expiresIn: "7d" });

// The unique index is the final guard when two registrations race
const asDuplicateEmail = (err) =>
  err.code === "ER_DUP_ENTRY" ? httpError(409, "Email already registered") : err;

// table is always a constant from this file.
// The hosted database drops idle connections, so the first query after a pause may need a retry.
async function findByEmail(table, email) {
  for (let attempt = 1; ; attempt++) {
    try {
      const [rows] = await pool.query(`SELECT * FROM ${table} WHERE Email = ?`, [email]);
      return rows[0];
    } catch (err) {
      if (attempt === LOOKUP_ATTEMPTS || !TRANSIENT_DB_ERRORS.includes(err.code)) throw err;
      await new Promise((resolve) => setTimeout(resolve, RETRY_DELAY_MS));
    }
  }
}

// Status is only checked by callers after this, so it is never revealed without the password
async function verifyCredentials(table, { email, password }) {
  if (!email || !password) throw httpError(400, "Email and password required");

  const account = typeof password === "string" && await findByEmail(table, normaliseEmail(email));
  if (!account || !(await bcrypt.compare(password, account.PasswordHash))) {
    throw httpError(401, "Invalid credentials");
  }
  return account;
}

async function assertEmailAvailable(table, email) {
  if (await findByEmail(table, email)) throw httpError(409, "Email already registered");
}

// ===== STUDENT AUTHENTICATION =====

export async function registerStudent(req, res, next) {
  try {
    const { fullName, email, password } = parseRegistration(req.body);
    await assertEmailAvailable("Student", email);

    const [result] = await pool.query(
      "INSERT INTO Student (FullName, Email, PasswordHash, Status) VALUES (?, ?, ?, 'Active')",
      [fullName, email, await hashPassword(password)]
    );
    const student = { studentId: result.insertId, fullName, email };

    res.status(201).json({
      token: signToken({ ...student, role: "student" }),
      studentId: student.studentId,
      student,
      message: "Student registered successfully"
    });
  } catch (e) { next(asDuplicateEmail(e)); }
}

export async function loginStudent(req, res, next) {
  try {
    const account = await verifyCredentials("Student", req.body);
    if (account.Status === "Blocked") throw httpError(403, "Account is blocked");

    const student = {
      studentId: account.StudentID,
      fullName: account.FullName,
      email: account.Email
    };
    res.json({
      token: signToken({ ...student, role: "student" }),
      student,
      message: "Login successful"
    });
  } catch (e) { next(e); }
}

// ===== TEACHER AUTHENTICATION =====

async function createTeacher(teacher, cvFile) {
  const passwordHash = await hashPassword(teacher.password);
  const connection = await pool.getConnection();
  try {
    await connection.beginTransaction();
    const [result] = await connection.query(
      `INSERT INTO Teacher (FullName, Email, PasswordHash, Qualification, Bio, ProfilePhoto, Status)
       VALUES (?, ?, ?, ?, ?, ?, 'Pending')`,
      [
        teacher.fullName, teacher.email, passwordHash,
        teacher.qualification, teacher.bio, teacher.profilePhoto
      ]
    );
    if (cvFile) await insertCv(connection, result.insertId, cvFile);
    await connection.commit();
    return result.insertId;
  } catch (err) {
    await connection.rollback();
    throw err;
  } finally {
    connection.release();
  }
}

// Best effort: the pending list is the source of truth for admins
async function notifyAdminsOfTeacher({ fullName, email }) {
  try {
    await pool.query(
      `INSERT INTO Notification (UserID, NotificationType, NotificationTitle, NotificationMessage, NotificationLink)
       VALUES (NULL, 'Admin', ?, ?, '/admin/teachers')`,
      ["New Teacher Pending Approval", `A new teacher has registered: ${fullName} (${email})`]
    );
  } catch (err) {
    console.error("Could not create teacher registration notification:", err.message);
  }
}

export async function registerTeacher(req, res, next) {
  try {
    const teacher = {
      ...parseRegistration(req.body),
      qualification: parseText(req.body.qualification, "Qualification", { max: 1000 }),
      bio: parseText(req.body.bio, "Bio", { max: 5000 }),
      profilePhoto: parseText(req.body.profilePhoto, "Profile photo URL", { max: 255 })
    };
    await assertEmailAvailable("Teacher", teacher.email);

    const teacherId = await createTeacher(teacher, req.file);
    await notifyAdminsOfTeacher(teacher);

    res.status(201).json({
      teacherId,
      message: "Teacher registered successfully. Awaiting admin approval."
    });
  } catch (e) {
    if (req.file) deleteFile(req.file.path);
    next(asDuplicateEmail(e));
  }
}

function assertApproved({ Status, RejectionReason }) {
  if (Status === "Approved") return;
  if (Status === "Rejected") {
    const reason = RejectionReason ? `: ${RejectionReason}` : "";
    throw httpError(403, `Your account application was rejected${reason}`);
  }
  throw httpError(403, "Your account is awaiting admin approval");
}

export async function loginTeacher(req, res, next) {
  try {
    const account = await verifyCredentials("Teacher", req.body);
    assertApproved(account);

    const teacher = {
      teacherId: account.TeacherID,
      fullName: account.FullName,
      email: account.Email
    };
    res.json({
      token: signToken({ ...teacher, role: "teacher" }),
      teacher: { ...teacher, qualification: account.Qualification },
      message: "Login successful"
    });
  } catch (e) { next(e); }
}

// ===== ADMIN AUTHENTICATION =====

export async function registerAdmin(req, res, next) {
  try {
    const { fullName, email, password } = parseRegistration(req.body);
    await assertEmailAvailable("Admin", email);

    const [result] = await pool.query(
      "INSERT INTO Admin (FullName, Email, PasswordHash) VALUES (?, ?, ?)",
      [fullName, email, await hashPassword(password)]
    );
    res.status(201).json({
      adminId: result.insertId,
      message: "Admin registered successfully"
    });
  } catch (e) { next(asDuplicateEmail(e)); }
}

export async function loginAdmin(req, res, next) {
  try {
    const account = await verifyCredentials("Admin", req.body);
    const admin = {
      adminId: account.AdminID,
      fullName: account.FullName,
      email: account.Email
    };
    res.json({
      token: signToken({ ...admin, role: "admin" }),
      admin,
      message: "Admin login successful"
    });
  } catch (e) { next(e); }
}

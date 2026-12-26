import { pool } from "../config/db.js";
import { httpError } from "../utils/accounts.js";
import { listContent } from "../utils/contentLibrary.js";
import { adminCvUrl, findCv, sendCv, withCvLinks } from "../utils/teacherCv.js";
import { parseText } from "../utils/validate.js";

const TEACHER_STATUSES = ["Pending", "Approved", "Rejected"];
const STUDENT_STATUSES = ["Active", "Blocked"];
const COURSE_STATUSES = ["Published", "Draft", "Rejected"];

// Returns the canonical status, or null when no filter was requested
function parseStatusFilter(value, allowed) {
  if (value === undefined || value === "") return null;
  const status = allowed.find((s) => s.toLowerCase() === String(value).toLowerCase());
  if (!status) throw httpError(400, `Invalid status. Must be one of: ${allowed.join(", ")}`);
  return status;
}

const teacherSummary = (teacher, status) => ({
  teacherId: teacher.TeacherID,
  fullName: teacher.FullName,
  email: teacher.Email,
  status
});

async function findTeacher(teacherId) {
  const [[teacher]] = await pool.query(
    `SELECT TeacherID, FullName, Email, Qualification, Bio, Status, CreatedAt, ProfilePhoto,
            ApprovedAt, RejectedAt, RejectionReason
     FROM Teacher WHERE TeacherID = ?`,
    [teacherId]
  );
  if (!teacher) throw httpError(404, "Teacher not found");
  return teacher;
}

async function findDocuments(teacherId) {
  const [documents] = await pool.query(
    `SELECT DocumentID, DocumentType, FileName, FileURL, UploadedAt
     FROM TeacherDocument WHERE TeacherID = ? ORDER BY UploadedAt DESC`,
    [teacherId]
  );
  return withCvLinks(documents, adminCvUrl(teacherId));
}

// ===== TEACHERS =====

// Get all pending teachers with CV details
export async function getPendingTeachers(req, res, next) {
  try {
    const [rows] = await pool.query(
      `SELECT t.TeacherID, t.FullName, t.Email, t.Qualification, t.Bio, t.CreatedAt,
              td.FileName AS CVFileName
       FROM Teacher t
       LEFT JOIN TeacherDocument td ON td.DocumentID = (
         SELECT MAX(DocumentID) FROM TeacherDocument WHERE TeacherID = t.TeacherID AND DocumentType = 'CV'
       )
       WHERE t.Status = 'Pending'
       ORDER BY t.CreatedAt DESC, t.TeacherID DESC`
    );
    const teachers = rows.map((row) => ({
      ...row,
      CVFileURL: row.CVFileName ? adminCvUrl(row.TeacherID) : null
    }));

    res.json({ teachers, count: teachers.length });
  } catch (e) { next(e); }
}

// Get all teachers, optionally filtered by ?status=
export async function getAllTeachers(req, res, next) {
  try {
    const status = parseStatusFilter(req.query.status, TEACHER_STATUSES);
    const [rows] = await pool.query(
      `SELECT t.TeacherID, t.FullName, t.Email, t.Qualification, t.Status, t.CreatedAt,
              t.ApprovedAt, t.RejectedAt, t.RejectionReason,
              EXISTS(SELECT 1 FROM TeacherDocument WHERE TeacherID = t.TeacherID AND DocumentType = 'CV') AS HasCV,
              (SELECT COUNT(*) FROM Course WHERE TeacherID = t.TeacherID) AS CourseCount
       FROM Teacher t
       ${status ? "WHERE t.Status = ?" : ""}
       ORDER BY t.CreatedAt DESC, t.TeacherID DESC`,
      status ? [status] : []
    );
    const teachers = rows.map((row) => ({ ...row, HasCV: Boolean(row.HasCV) }));

    res.json({ teachers, count: teachers.length });
  } catch (e) { next(e); }
}

// Approve a teacher
export async function approveTeacher(req, res, next) {
  try {
    const teacher = await findTeacher(req.params.teacherId);
    if (teacher.Status === "Approved") throw httpError(409, "Teacher is already approved");

    await pool.query(
      `UPDATE Teacher
       SET Status = 'Approved', ApprovedByAdminID = ?, ApprovedAt = NOW(),
           RejectedByAdminID = NULL, RejectedAt = NULL, RejectionReason = NULL
       WHERE TeacherID = ?`,
      [req.user.adminId, teacher.TeacherID]
    );
    res.json({
      message: "Teacher approved successfully",
      teacher: teacherSummary(teacher, "Approved")
    });
  } catch (e) { next(e); }
}

// Reject a teacher with an optional reason, which is shown to them at login
export async function rejectTeacher(req, res, next) {
  try {
    const { teacherId } = req.params;
    const reason = parseText(req.body?.reason, "Reason", { max: 1000 }) ?? null;
    const teacher = await findTeacher(teacherId);

    await pool.query(
      `UPDATE Teacher
       SET Status = 'Rejected', RejectedByAdminID = ?, RejectedAt = NOW(), RejectionReason = ?,
           ApprovedByAdminID = NULL, ApprovedAt = NULL
       WHERE TeacherID = ?`,
      [req.user.adminId, reason, teacherId]
    );
    res.json({
      message: "Teacher rejected successfully",
      teacher: { ...teacherSummary(teacher, "Rejected"), reason }
    });
  } catch (e) { next(e); }
}

// Get teacher details and documents for review. Also serves the /documents route.
export async function getTeacherDetails(req, res, next) {
  try {
    const { teacherId } = req.params;
    const [teacher, documents] = await Promise.all([
      findTeacher(teacherId),
      findDocuments(teacherId)
    ]);
    res.json({ teacher, documents });
  } catch (e) { next(e); }
}

// Get CV details for review
export async function getTeacherCV(req, res, next) {
  try {
    const { teacherId } = req.params;
    const [{ TeacherID, FullName, Email }, cv] = await Promise.all([
      findTeacher(teacherId),
      findCv(teacherId)
    ]);
    const teacher = { TeacherID, FullName, Email };

    if (!cv) {
      return res.status(404).json({ teacher, cv: null, message: "No CV uploaded for this teacher" });
    }
    res.json({
      teacher,
      cv: { documentId: cv.DocumentID, fileName: cv.FileName, fileURL: adminCvUrl(teacherId) }
    });
  } catch (e) { next(e); }
}

// Stream a teacher's CV file
export async function downloadTeacherCV(req, res, next) {
  try {
    await sendCv(res, next, req.params.teacherId);
  } catch (e) { next(e); }
}

// ===== STUDENTS =====

// Get all students, optionally filtered by ?status=
export async function getAllStudents(req, res, next) {
  try {
    const status = parseStatusFilter(req.query.status, STUDENT_STATUSES);
    const [students] = await pool.query(
      `SELECT s.StudentID, s.FullName, s.Email, s.Status, s.CreatedAt, s.StreakCount, s.LastActiveDate,
              (SELECT COUNT(*) FROM Enrollment WHERE StudentID = s.StudentID) AS EnrollmentCount
       FROM Student s
       ${status ? "WHERE s.Status = ?" : ""}
       ORDER BY s.CreatedAt DESC, s.StudentID DESC`,
      status ? [status] : []
    );
    res.json({ students, count: students.length });
  } catch (e) { next(e); }
}

// Get student details with their enrollments
export async function getStudentDetails(req, res, next) {
  try {
    const { studentId } = req.params;
    const [[[student]], [enrollments]] = await Promise.all([
      pool.query(
        `SELECT StudentID, FullName, Email, Status, CreatedAt, StreakCount, LastActiveDate
         FROM Student WHERE StudentID = ?`,
        [studentId]
      ),
      pool.query(
        `SELECT e.EnrollmentID, e.CourseID, c.Title, e.Status, e.ProgressPercentage, e.EnrollDate
         FROM Enrollment e JOIN Course c ON e.CourseID = c.CourseID
         WHERE e.StudentID = ? ORDER BY e.EnrollDate DESC`,
        [studentId]
      )
    ]);
    if (!student) return res.status(404).json({ message: "Student not found" });

    res.json({
      student,
      enrollments,
      enrollmentCount: enrollments.length,
      completedCount: enrollments.filter((e) => e.Status === "Completed").length
    });
  } catch (e) { next(e); }
}

// Block or unblock a student
export async function toggleStudentStatus(req, res, next) {
  try {
    const { studentId } = req.params;
    const { status } = req.body;
    if (!STUDENT_STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status. Must be 'Active' or 'Blocked'" });
    }

    const [result] = await pool.query(
      "UPDATE Student SET Status = ? WHERE StudentID = ?",
      [status, studentId]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Student not found" });

    res.json({
      message: `Student ${status === "Blocked" ? "blocked" : "unblocked"} successfully`,
      studentId,
      status
    });
  } catch (e) { next(e); }
}

// ===== COURSES =====

// Get courses in every status, optionally filtered by ?status=
export async function getAllCourses(req, res, next) {
  try {
    const status = parseStatusFilter(req.query.status, COURSE_STATUSES);
    const [courses] = await pool.query(
      `SELECT c.CourseID, c.Title, c.Description, c.Category, c.Level, c.Status, c.ThumbnailURL, c.CreatedAt,
              c.TeacherID, t.FullName AS TeacherName,
              (SELECT COUNT(*) FROM Enrollment WHERE CourseID = c.CourseID) AS StudentCount,
              (SELECT COUNT(*) FROM Section WHERE CourseID = c.CourseID) AS SectionCount,
              (SELECT COUNT(*) FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
               WHERE s.CourseID = c.CourseID) AS LessonCount
       FROM Course c
       JOIN Teacher t ON c.TeacherID = t.TeacherID
       ${status ? "WHERE c.Status = ?" : ""}
       ORDER BY c.CreatedAt DESC, c.CourseID DESC`,
      status ? [status] : []
    );
    res.json({ courses, count: courses.length });
  } catch (e) { next(e); }
}

// ===== CONTENT =====

// Get every lesson and document on the site
export async function getContent(req, res, next) {
  try {
    res.json(await listContent(req.query));
  } catch (e) { next(e); }
}

// ===== STATISTICS =====

const countByStatus = async (table) => {
  const [rows] = await pool.query(`SELECT Status, COUNT(*) AS count FROM ${table} GROUP BY Status`);
  const counts = Object.fromEntries(rows.map((row) => [row.Status, row.count]));
  return {
    total: rows.reduce((sum, row) => sum + row.count, 0),
    of: (status) => counts[status] || 0
  };
};

export async function getStatistics(req, res, next) {
  try {
    const [teachers, students, courses, enrollments] = await Promise.all(
      ["Teacher", "Student", "Course", "Enrollment"].map(countByStatus)
    );

    res.json({
      teachers: {
        total: teachers.total,
        pending: teachers.of("Pending"),
        approved: teachers.of("Approved"),
        rejected: teachers.of("Rejected")
      },
      students: {
        total: students.total,
        active: students.of("Active"),
        blocked: students.of("Blocked")
      },
      courses: {
        total: courses.total,
        draft: courses.of("Draft"),
        published: courses.of("Published")
      },
      enrollments: enrollments.total
    });
  } catch (e) { next(e); }
}

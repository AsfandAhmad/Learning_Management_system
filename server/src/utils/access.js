import { pool } from "../config/db.js";

export async function isEnrolled(studentId, courseId) {
  if (!studentId || !courseId) return false;
  const [rows] = await pool.query(
    "SELECT 1 FROM Enrollment WHERE StudentID = ? AND CourseID = ? LIMIT 1",
    [studentId, courseId]
  );
  return rows.length > 0;
}

export async function ownsCourse(teacherId, courseId) {
  if (!teacherId || !courseId) return false;
  const [rows] = await pool.query(
    "SELECT 1 FROM Course WHERE CourseID = ? AND TeacherID = ? LIMIT 1",
    [courseId, teacherId]
  );
  return rows.length > 0;
}

// Full course content is for admins, the owning teacher and enrolled students.
export async function canAccessContent(user, courseId) {
  if (!user) return false;
  if (user.adminId) return true;
  if (user.teacherId) return ownsCourse(user.teacherId, courseId);
  return isEnrolled(user.studentId, courseId);
}

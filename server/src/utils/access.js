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

// Admins and the owning teacher edit a course's content and see its hidden lessons.
export async function canManageContent(user, courseId) {
  if (!user) return false;
  return !!user.adminId || ownsCourse(user.teacherId, courseId);
}

// Full course content is for those who manage it and for enrolled students.
export async function canAccessContent(user, courseId) {
  return (await canManageContent(user, courseId)) || isEnrolled(user?.studentId, courseId);
}

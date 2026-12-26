import { pool } from "../config/db.js";
import { changePassword, parseFullName } from "../utils/accounts.js";
import { readField } from "../utils/validate.js";

const findProfile = async (studentId) => {
    const [[student]] = await pool.query(
        "SELECT StudentID, FullName, Email, Status, LastActiveDate, StreakCount, CreatedAt FROM Student WHERE StudentID = ?",
        [studentId]
    );
    return student;
};

// GET student profile
export async function getStudentProfile(req, res, next) {
    try {
        const student = await findProfile(req.user.studentId);
        if (!student) return res.status(404).json({ message: "Student not found" });
        res.json(student);
    } catch (e) { next(e); }
}

// UPDATE student profile
export async function updateStudentProfile(req, res, next) {
    try {
        const { studentId } = req.user;
        const fullName = parseFullName(readField(req.body, "FullName"));

        await pool.query("UPDATE Student SET FullName = ? WHERE StudentID = ?", [fullName, studentId]);
        res.json({
            ok: true,
            message: "Profile updated successfully",
            profile: await findProfile(studentId)
        });
    } catch (e) { next(e); }
}

// UPDATE student password
export async function updateStudentPassword(req, res, next) {
    try {
        await changePassword(pool, "Student", "StudentID", req.user.studentId, req.body);
        res.json({ ok: true, message: "Password updated successfully" });
    } catch (e) { next(e); }
}

// GET student's enrolled courses with progress, including completed ones
export async function getStudentCourses(req, res, next) {
    try {
        const [enrollments] = await pool.query(
            `SELECT e.EnrollmentID, e.ProgressPercentage, e.Status, e.EnrollDate, e.CompletionDate, e.CertificateIssued,
              c.CourseID, c.Title, c.Description, c.Category, c.Level, c.ThumbnailURL,
              t.FullName AS TeacherName, t.TeacherID,
              (SELECT COUNT(*) FROM Section WHERE CourseID = c.CourseID) AS SectionCount,
              (SELECT COUNT(*) FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
               WHERE s.CourseID = c.CourseID AND l.HiddenBy IS NULL) AS LessonCount
       FROM Enrollment e
       JOIN Course c ON e.CourseID = c.CourseID
       JOIN Teacher t ON c.TeacherID = t.TeacherID
       WHERE e.StudentID = ?
       ORDER BY e.EnrollDate DESC`,
            [req.user.studentId]
        );
        res.json(enrollments);
    } catch (e) { next(e); }
}

// GET student's progress across all enrolled courses
export async function getStudentProgress(req, res, next) {
    try {
        const { studentId } = req.user;
        const [progress] = await pool.query(
            `SELECT c.CourseID, c.Title, e.Status, e.ProgressPercentage,
              (SELECT COUNT(DISTINCT a.LessonID) FROM ActivityLog a
               JOIN Lesson l ON a.LessonID = l.LessonID JOIN Section s ON l.SectionID = s.SectionID
               WHERE a.StudentID = ? AND a.ActivityType = 'LessonView' AND s.CourseID = c.CourseID AND l.HiddenBy IS NULL) AS LessonsViewed,
              (SELECT COUNT(*) FROM LessonProgress lp
               JOIN Lesson l ON lp.LessonID = l.LessonID JOIN Section s ON l.SectionID = s.SectionID
               WHERE lp.StudentID = ? AND lp.Completed = TRUE AND s.CourseID = c.CourseID AND l.HiddenBy IS NULL) AS LessonsCompleted,
              (SELECT COUNT(*) FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
               WHERE s.CourseID = c.CourseID AND l.HiddenBy IS NULL) AS TotalLessons
       FROM Enrollment e
       JOIN Course c ON e.CourseID = c.CourseID
       WHERE e.StudentID = ?
       ORDER BY e.ProgressPercentage DESC`,
            [studentId, studentId, studentId]
        );
        res.json(progress);
    } catch (e) { next(e); }
}

// GET student's certificates
export async function getStudentCertificates(req, res, next) {
    try {
        const [certificates] = await pool.query(
            `SELECT cert.CertificateID, cert.EnrollmentID, cert.CourseID, cert.IssueDate,
              c.Title AS CourseName, c.Title AS CourseTitle,
              t.FullName AS TeacherName, st.FullName AS StudentName
       FROM Certificate cert
       JOIN Course c ON cert.CourseID = c.CourseID
       JOIN Teacher t ON c.TeacherID = t.TeacherID
       JOIN Student st ON cert.StudentID = st.StudentID
       WHERE cert.StudentID = ?
       ORDER BY cert.IssueDate DESC, cert.CertificateID DESC`,
            [req.user.studentId]
        );
        res.json(certificates);
    } catch (e) { next(e); }
}

// GET student's activity log
export async function getStudentActivity(req, res, next) {
    try {
        const [activities] = await pool.query(
            `SELECT a.LogID AS ActivityLogID, a.ActivityType, a.ActivityDate, a.CourseID, l.LessonID,
              c.Title AS CourseTitle, l.Title AS LessonTitle
       FROM ActivityLog a
       LEFT JOIN Course c ON a.CourseID = c.CourseID
       LEFT JOIN Lesson l ON a.LessonID = l.LessonID AND l.HiddenBy IS NULL
       WHERE a.StudentID = ?
       ORDER BY a.ActivityDate DESC, a.LogID DESC
       LIMIT 100`,
            [req.user.studentId]
        );
        res.json(activities);
    } catch (e) { next(e); }
}

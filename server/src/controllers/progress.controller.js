import { pool } from "../config/db.js";
import { httpError, parseId, requireCourseOwner, toNumbers } from "../utils/assessment.js";

// Rounded down like Enrollment.ProgressPercentage, so 100 always means finished.
const percentage = (part, total) => (total > 0 ? Math.floor((part * 100) / total) : 0);

// GET student's progress through a course, section by section
export async function getCourseProgress(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        const { studentId } = req.user;

        const [enrollments] = await pool.query(
            `SELECT EnrollmentID, ProgressPercentage, Status FROM Enrollment
             WHERE StudentID = ? AND CourseID = ?`,
            [studentId, courseId]
        );
        if (!enrollments.length) throw httpError(404, "Not enrolled in this course");

        const [rows] = await pool.query(
            `SELECT s.SectionID, s.Title,
                    COUNT(l.LessonID) AS totalLessons,
                    COUNT(lp.LessonID) AS completedLessons
             FROM Section s
             LEFT JOIN Lesson l ON l.SectionID = s.SectionID
             LEFT JOIN LessonProgress lp ON lp.LessonID = l.LessonID AND lp.StudentID = ? AND lp.Completed = TRUE
             WHERE s.CourseID = ?
             GROUP BY s.SectionID
             ORDER BY s.PositionOrder, s.SectionID`,
            [studentId, courseId]
        );
        const sections = rows.map((section) => ({
            ...section,
            sectionProgress: percentage(section.completedLessons, section.totalLessons)
        }));
        const totalLessons = sections.reduce((sum, section) => sum + section.totalLessons, 0);
        const totalCompleted = sections.reduce((sum, section) => sum + section.completedLessons, 0);

        res.json({
            enrollment: enrollments[0],
            overallProgress: percentage(totalCompleted, totalLessons),
            sections,
            totalLessons,
            totalCompleted
        });
    } catch (e) { next(e); }
}

async function getLearningStreak(studentId) {
    // The stored count is only refreshed on activity, so it has lapsed once a full day was missed.
    const [[student]] = await pool.query(
        `SELECT COALESCE(StreakCount, 0) AS storedStreak,
                IF(LastActiveDate >= CURDATE() - INTERVAL 1 DAY, COALESCE(StreakCount, 0), 0) AS currentStreak
         FROM Student WHERE StudentID = ?`,
        [studentId]
    );
    // Consecutive days share the same value of (date - row number).
    const [[activity]] = await pool.query(
        `SELECT COALESCE(MAX(days), 0) AS longestRun
         FROM (
             SELECT COUNT(*) AS days
             FROM (
                 SELECT ActivityDate - INTERVAL ROW_NUMBER() OVER (ORDER BY ActivityDate) DAY AS runKey
                 FROM (
                     SELECT DISTINCT ActivityDate FROM ActivityLog
                     WHERE StudentID = ? AND ActivityDate IS NOT NULL
                 ) activeDays
             ) numberedDays
             GROUP BY runKey
         ) runs`,
        [studentId]
    );
    return {
        currentStreak: student?.currentStreak ?? 0,
        longestStreak: Math.max(student?.storedStreak ?? 0, activity.longestRun)
    };
}

// GET student analytics
export async function getStudentAnalytics(req, res, next) {
    try {
        const { studentId } = req.user;

        const [[enrollments], [timeStats], [quizStats], [assignmentStats], learningStreak] = await Promise.all([
            pool.query(
                `SELECT c.CourseID, c.Title, e.ProgressPercentage, e.Status, e.EnrollDate, e.CompletionDate
                 FROM Enrollment e
                 JOIN Course c ON e.CourseID = c.CourseID
                 WHERE e.StudentID = ?
                 ORDER BY e.EnrollDate DESC, e.EnrollmentID DESC`,
                [studentId]
            ),
            pool.query(
                `SELECT COALESCE(SUM(TimeSpent), 0) AS TotalTimeSpent,
                        COUNT(CASE WHEN Completed THEN 1 END) AS LessonsCompleted
                 FROM LessonProgress
                 WHERE StudentID = ?`,
                [studentId]
            ),
            pool.query(
                `SELECT AVG(qa.Score) AS AverageScore,
                        AVG(qa.Score / marks.Total) * 100 AS AveragePercentage,
                        COUNT(*) AS QuizzesTaken
                 FROM QuizAttempt qa
                 LEFT JOIN (
                     SELECT qq.QuizID, NULLIF(SUM(COALESCE(q.Marks, 1)), 0) AS Total
                     FROM QuizQuestions qq
                     JOIN Question q ON q.QuestionID = qq.QuestionID
                     WHERE qq.QuizID IN (SELECT QuizID FROM QuizAttempt WHERE StudentID = ?)
                     GROUP BY qq.QuizID
                 ) marks ON marks.QuizID = qa.QuizID
                 WHERE qa.StudentID = ?`,
                [studentId, studentId]
            ),
            pool.query(
                `SELECT COUNT(sub.MarksObtained) AS SubmissionsGraded,
                        AVG(sub.MarksObtained) AS AverageMarks,
                        AVG(sub.MarksObtained / NULLIF(a.MaxMarks, 0)) * 100 AS AveragePercentage,
                        COUNT(DISTINCT sub.AssignmentID) AS AssignmentsSubmitted
                 FROM AssignmentSubmission sub
                 JOIN Assignment a ON a.AssignmentID = sub.AssignmentID
                 WHERE sub.StudentID = ?`,
                [studentId]
            ),
            getLearningStreak(studentId)
        ]);

        res.json({
            enrollments,
            timeStats: toNumbers(timeStats[0], ["TotalTimeSpent"]),
            quizStats: toNumbers(quizStats[0], ["AverageScore", "AveragePercentage"]),
            assignmentStats: toNumbers(assignmentStats[0], ["AverageMarks", "AveragePercentage"]),
            learningStreak
        });
    } catch (e) { next(e); }
}

// GET progress of everyone enrolled in a course (course owner)
export async function getCourseEnrollmentProgress(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        await requireCourseOwner(req.user, courseId);

        const [enrollments] = await pool.query(
            `SELECT e.EnrollmentID, e.StudentID, s.FullName, s.Email,
                    e.ProgressPercentage, e.Status, e.EnrollDate, e.CompletionDate, e.CertificateIssued,
                    COALESCE(done.LessonsCompleted, 0) AS LessonsCompleted
             FROM Enrollment e
             JOIN Student s ON e.StudentID = s.StudentID
             LEFT JOIN (
                 SELECT lp.StudentID, COUNT(*) AS LessonsCompleted
                 FROM LessonProgress lp
                 JOIN Lesson l ON l.LessonID = lp.LessonID
                 JOIN Section sec ON sec.SectionID = l.SectionID
                 WHERE sec.CourseID = ? AND lp.Completed = TRUE
                 GROUP BY lp.StudentID
             ) done ON done.StudentID = e.StudentID
             WHERE e.CourseID = ?
             ORDER BY e.ProgressPercentage DESC, s.FullName`,
            [courseId, courseId]
        );
        const [stats] = await pool.query(
            `SELECT AVG(ProgressPercentage) AS AverageProgress,
                    COUNT(CASE WHEN Status = 'Completed' THEN 1 END) AS CompletedStudents,
                    COUNT(CASE WHEN Status = 'Active' THEN 1 END) AS ActiveStudents,
                    COUNT(*) AS TotalStudents,
                    (SELECT COUNT(*) FROM Lesson l JOIN Section sec ON sec.SectionID = l.SectionID
                     WHERE sec.CourseID = ?) AS TotalLessons
             FROM Enrollment
             WHERE CourseID = ?`,
            [courseId, courseId]
        );

        res.json({
            courseStats: toNumbers(stats[0], ["AverageProgress"]),
            enrollments
        });
    } catch (e) { next(e); }
}

// GET instructor analytics dashboard
export async function getInstructorAnalytics(req, res, next) {
    try {
        const { teacherId } = req.user;

        const [courses] = await pool.query(
            `SELECT c.CourseID, c.Title, c.Status,
                    COUNT(e.EnrollmentID) AS TotalEnrollments,
                    AVG(e.ProgressPercentage) AS AverageProgress,
                    COUNT(CASE WHEN e.Status = 'Completed' THEN 1 END) AS CompletedStudents
             FROM Course c
             LEFT JOIN Enrollment e ON c.CourseID = e.CourseID
             WHERE c.TeacherID = ?
             GROUP BY c.CourseID
             ORDER BY c.CreatedAt DESC, c.CourseID DESC`,
            [teacherId]
        );
        const [overallStats] = await pool.query(
            `SELECT courseStats.*, studentStats.*,
                    (SELECT COUNT(*) FROM Lesson l
                     JOIN Section s ON s.SectionID = l.SectionID
                     JOIN Course c ON c.CourseID = s.CourseID
                     WHERE c.TeacherID = ?) AS TotalLessons,
                    (SELECT COUNT(*) FROM Quiz q
                     JOIN Course c ON c.CourseID = q.CourseID
                     WHERE c.TeacherID = ?) AS TotalQuizzes
             FROM (
                 SELECT COUNT(*) AS TotalCourses, COUNT(CASE WHEN Status = 'Published' THEN 1 END) AS PublishedCourses
                 FROM Course WHERE TeacherID = ?
             ) courseStats
             CROSS JOIN (
                 SELECT COUNT(DISTINCT e.StudentID) AS TotalStudents, AVG(e.ProgressPercentage) AS AverageStudentProgress
                 FROM Enrollment e
                 JOIN Course c ON c.CourseID = e.CourseID
                 WHERE c.TeacherID = ?
             ) studentStats`,
            [teacherId, teacherId, teacherId, teacherId]
        );

        res.json({
            courses: courses.map((course) => toNumbers(course, ["AverageProgress"])),
            overallStats: toNumbers(overallStats[0], ["AverageStudentProgress"])
        });
    } catch (e) { next(e); }
}

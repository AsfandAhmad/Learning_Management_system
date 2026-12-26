import { pool } from "../config/db.js";
import {
    httpError,
    logStudentActivity,
    parseId,
    requireCourseOwner,
    requireCourseViewer,
    requireEnrollment
} from "../utils/assessment.js";
import { parseChoice } from "../utils/validate.js";

const ACTIVITY_TYPES = ["Login", "LessonView", "QuizAttempt", "Submission"];

// Students are limited to their own rows of a course; its owner and admins see everyone's.
async function courseActivityFilter(req) {
    const courseId = parseId(req.params.courseId, "course id");
    const viewer = await requireCourseViewer(req.user, courseId);
    return viewer === "student"
        ? { viewer, where: "al.CourseID = ? AND al.StudentID = ?", values: [courseId, req.user.studentId] }
        : { viewer, where: "al.CourseID = ?", values: [courseId] };
}

// GET the student's own recent activities
export async function getStudentActivities(req, res, next) {
    try {
        const [activities] = await pool.query(
            `SELECT al.LogID, al.StudentID, al.ActivityDate, al.ActivityType,
                    c.CourseID, c.Title AS CourseName
             FROM ActivityLog al
             LEFT JOIN Course c ON al.CourseID = c.CourseID
             WHERE al.StudentID = ?
             ORDER BY al.ActivityDate DESC, al.LogID DESC
             LIMIT 100`,
            [req.user.studentId]
        );
        res.json(activities);
    } catch (e) { next(e); }
}

// GET the student's own activity summary
export async function getActivitySummary(req, res, next) {
    try {
        const [summary] = await pool.query(
            `SELECT COUNT(*) AS TotalActivities,
                    COUNT(CASE WHEN ActivityType = 'LessonView' THEN 1 END) AS LessonsViewed,
                    COUNT(CASE WHEN ActivityType = 'QuizAttempt' THEN 1 END) AS QuizzesAttempted,
                    COUNT(CASE WHEN ActivityType = 'Submission' THEN 1 END) AS AssignmentsSubmitted,
                    COUNT(DISTINCT CourseID) AS ActiveCourses,
                    MAX(ActivityDate) AS LastActive
             FROM ActivityLog
             WHERE StudentID = ?`,
            [req.user.studentId]
        );
        res.json(summary[0]);
    } catch (e) { next(e); }
}

// GET activities of a course
export async function getCourseActivities(req, res, next) {
    try {
        const { where, values } = await courseActivityFilter(req);
        const [activities] = await pool.query(
            `SELECT al.LogID, al.StudentID, al.ActivityDate, al.ActivityType, s.FullName
             FROM ActivityLog al
             JOIN Student s ON al.StudentID = s.StudentID
             WHERE ${where}
             ORDER BY al.ActivityDate DESC, al.LogID DESC
             LIMIT 500`,
            values
        );
        res.json(activities);
    } catch (e) { next(e); }
}

// GET activity statistics of a course
export async function getCourseActivityStats(req, res, next) {
    try {
        const { where, values } = await courseActivityFilter(req);
        const [stats] = await pool.query(
            `SELECT COUNT(*) AS TotalActivities,
                    COUNT(CASE WHEN al.ActivityType = 'Login' THEN 1 END) AS Logins,
                    COUNT(CASE WHEN al.ActivityType = 'LessonView' THEN 1 END) AS LessonViews,
                    COUNT(CASE WHEN al.ActivityType = 'QuizAttempt' THEN 1 END) AS QuizAttempts,
                    COUNT(CASE WHEN al.ActivityType = 'Submission' THEN 1 END) AS Submissions,
                    MAX(al.ActivityDate) AS LastActivity,
                    MIN(al.ActivityDate) AS FirstActivity
             FROM ActivityLog al
             WHERE ${where}`,
            values
        );
        res.json(stats[0]);
    } catch (e) { next(e); }
}

// GET activity history of a lesson
export async function getLessonActivityHistory(req, res, next) {
    try {
        const { viewer, where, values } = await courseActivityFilter(req);
        const [activities] = await pool.query(
            `SELECT al.LogID, al.ActivityDate, al.ActivityType,
                    l.Title AS LessonTitle, s.Title AS SectionTitle
             FROM ActivityLog al
             JOIN Lesson l ON al.LessonID = l.LessonID
             JOIN Section s ON l.SectionID = s.SectionID
             WHERE ${where} AND al.LessonID = ? ${viewer === "student" ? "AND l.HiddenBy IS NULL" : ""}
             ORDER BY al.ActivityDate DESC, al.LogID DESC
             LIMIT 500`,
            [...values, parseId(req.params.lessonId, "lesson id")]
        );
        res.json(activities);
    } catch (e) { next(e); }
}

// POST log the student's own activity
export async function logActivity(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        await requireEnrollment(req.user, courseId);

        const activityType = parseChoice(req.body.ActivityType, "ActivityType", ACTIVITY_TYPES);
        if (!activityType) throw httpError(400, "ActivityType is required");

        const logId = await logStudentActivity(pool, req.user.studentId, courseId, activityType);
        res.json({ LogID: logId, message: "Activity logged successfully" });
    } catch (e) { next(e); }
}

// GET class activity, one row per student and day (course owner)
export async function getClassActivity(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        await requireCourseOwner(req.user, courseId);

        const [activities] = await pool.query(
            `SELECT MAX(al.LogID) AS LogID, al.StudentID, al.ActivityDate,
                    GROUP_CONCAT(DISTINCT al.ActivityType ORDER BY al.ActivityType) AS ActivityType,
                    s.FullName, s.Email, COUNT(*) AS ActivityCount
             FROM ActivityLog al
             JOIN Student s ON al.StudentID = s.StudentID
             WHERE al.CourseID = ?
             GROUP BY al.StudentID, al.ActivityDate
             ORDER BY al.ActivityDate DESC, LogID DESC
             LIMIT 500`,
            [courseId]
        );
        res.json(activities);
    } catch (e) { next(e); }
}

// DELETE activity (admin)
export async function deleteActivity(req, res, next) {
    try {
        const [result] = await pool.query(
            "DELETE FROM ActivityLog WHERE LogID = ?",
            [parseId(req.params.logId, "activity id")]
        );
        if (!result.affectedRows) throw httpError(404, "Activity not found");
        res.json({ message: "Activity deleted successfully" });
    } catch (e) { next(e); }
}

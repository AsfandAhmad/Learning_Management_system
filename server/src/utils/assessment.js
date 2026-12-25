import { pool } from "../config/db.js";
import { isEnrolled, ownsCourse } from "./access.js";
import { recordLessonViews } from "./courseProgress.js";

// Longest text that fits a TEXT column when every character takes four bytes.
export const MAX_TEXT = 16000;

export function httpError(status, message) {
    const error = new Error(message);
    error.status = status;
    return error;
}

export function parseId(value, name = "id") {
    if (!/^[1-9]\d{0,9}$/.test(String(value))) throw httpError(400, `Invalid ${name}`);
    return Number(value);
}

// Returns undefined for an omitted field, so partial updates can skip it, and null for a cleared one.
export function parseDate(value, name) {
    if (value === undefined) return undefined;
    if (value === null || value === "") return null;
    const day = String(value).slice(0, 10);
    const date = new Date(`${day}T00:00:00Z`);
    if (Number.isNaN(date.getTime()) || date.toISOString().slice(0, 10) !== day) {
        throw httpError(400, `${name} must be a valid date (YYYY-MM-DD)`);
    }
    return day;
}

export function withoutUndefined(fields) {
    return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
}

// mysql2 returns SUM and AVG results as strings.
export function toNumbers(row, keys) {
    const converted = { ...row };
    for (const key of keys) {
        if (converted[key] !== null && converted[key] !== undefined) converted[key] = Number(converted[key]);
    }
    return converted;
}

async function denyCourse(courseId, message) {
    const [rows] = await pool.query("SELECT CourseID FROM Course WHERE CourseID = ?", [courseId]);
    throw rows.length ? httpError(403, message) : httpError(404, "Course not found");
}

export async function requireCourseOwner(user, courseId) {
    if (user.teacherId && (await ownsCourse(user.teacherId, courseId))) return;
    await denyCourse(courseId, "You do not own this course");
}

export async function requireEnrollment(user, courseId) {
    if (user.studentId && (await isEnrolled(user.studentId, courseId))) return;
    await denyCourse(courseId, "You are not enrolled in this course");
}

/** Resolves how the user may view a course ("owner", "student" or "admin"), or throws 403/404. */
export async function requireCourseViewer(user, courseId) {
    if (user.adminId) return "admin";
    if (user.teacherId) {
        await requireCourseOwner(user, courseId);
        return "owner";
    }
    await requireEnrollment(user, courseId);
    return "student";
}

export async function logStudentActivity(connection, studentId, courseId, activityType) {
    const [result] = await connection.query(
        "INSERT INTO ActivityLog (StudentID, CourseID, ActivityDate, ActivityType) VALUES (?, ?, CURDATE(), ?)",
        [studentId, courseId, activityType]
    );
    // Without lessons this only advances the daily streak.
    await recordLessonViews(connection, studentId, courseId, []);
    return result.insertId;
}

/**
 * Marks needed to pass. Quizzes made with the earlier editor stored PassingMarks as a percentage,
 * so a value above the quiz's total can only be one of those.
 */
export function passMark(passingMarks, totalMarks) {
    if (passingMarks === null) return totalMarks / 2;
    if (passingMarks <= totalMarks) return passingMarks;
    return Math.ceil((totalMarks * Math.min(passingMarks, 100)) / 100);
}

export function withPassMark(quiz) {
    return { ...quiz, PassMark: quiz.QuestionCount ? passMark(quiz.PassingMarks, quiz.TotalMarks) : null };
}

/** Loads a quiz, treating one outside the course named in the URL (if any) as missing. */
export async function loadQuiz(params) {
    const quizId = parseId(params.quizId, "quiz id");
    // Marks come from the questions; the stored column is only a teacher's estimate made before any exist.
    const [rows] = await pool.query(
        `SELECT q.QuizID, q.CourseID, q.Title, q.Description, q.TimeLimit, q.PassingMarks, q.CreatedAt,
                COALESCE(CAST(SUM(COALESCE(qu.Marks, 1) * (qu.QuestionID IS NOT NULL)) AS SIGNED), 0) AS QuestionMarks,
                q.TotalMarks, COUNT(qu.QuestionID) AS QuestionCount
         FROM Quiz q
         LEFT JOIN QuizQuestions qq ON qq.QuizID = q.QuizID
         LEFT JOIN Question qu ON qu.QuestionID = qq.QuestionID
         WHERE q.QuizID = ?
         GROUP BY q.QuizID`,
        [quizId]
    );
    const quiz = rows[0];
    if (!quiz || (params.courseId !== undefined && quiz.CourseID !== parseId(params.courseId, "course id"))) {
        throw httpError(404, "Quiz not found");
    }
    const { QuestionMarks, ...fields } = quiz;
    return withPassMark({ ...fields, TotalMarks: quiz.QuestionCount ? QuestionMarks : quiz.TotalMarks });
}

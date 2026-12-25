import { pool } from "../config/db.js";
import { withTransaction } from "../utils/transaction.js";
import { parseInteger, parseText, readField } from "../utils/validate.js";
import {
    MAX_TEXT,
    httpError,
    loadQuiz,
    logStudentActivity,
    parseId,
    passMark,
    requireCourseOwner,
    requireCourseViewer,
    requireEnrollment,
    withPassMark,
    withoutUndefined
} from "../utils/assessment.js";

const OPTIONS = ["A", "B", "C", "D"];
const MAX_TIME_LIMIT = 1440;

function readQuizFields(body) {
    const TimeLimit = parseInteger(readField(body, "TimeLimit"), "TimeLimit", { min: 1 });
    if (TimeLimit > MAX_TIME_LIMIT) throw httpError(400, `TimeLimit must be at most ${MAX_TIME_LIMIT} minutes`);
    return withoutUndefined({
        Title: parseText(readField(body, "Title"), "Title", { max: 150, required: true }),
        Description: parseText(readField(body, "Description"), "Description", { max: MAX_TEXT }),
        TotalMarks: parseInteger(readField(body, "TotalMarks"), "TotalMarks"),
        TimeLimit,
        PassingMarks: parseInteger(readField(body, "PassingMarks"), "PassingMarks")
    });
}

async function getLastAttempts(studentId, quizIds) {
    if (!quizIds.length) return new Map();
    const [attempts] = await pool.query(
        "SELECT QuizID, Score, SubmittedAt FROM QuizAttempt WHERE StudentID = ? AND QuizID IN (?) ORDER BY AttemptID",
        [studentId, quizIds]
    );
    return new Map(attempts.map(({ QuizID, ...attempt }) => [QuizID, attempt]));
}

async function getQuizQuestions(quizId) {
    const [questions] = await pool.query(
        `SELECT q.QuestionID, q.QuestionText, q.OptionA, q.OptionB, q.OptionC, q.OptionD, q.CorrectOption,
                COALESCE(q.Marks, 1) AS Marks
         FROM Question q
         JOIN QuizQuestions qq ON qq.QuestionID = q.QuestionID
         WHERE qq.QuizID = ?
         ORDER BY q.QuestionID`,
        [quizId]
    );
    return questions;
}

// GET all quizzes for a course
export async function getQuizzes(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        const viewer = await requireCourseViewer(req.user, courseId);

        const [rows] = await pool.query(
            `SELECT q.QuizID, q.CourseID, q.Title, q.Description, q.TimeLimit, q.PassingMarks, q.CreatedAt,
                    COALESCE(
                        (SELECT CAST(SUM(COALESCE(qu.Marks, 1)) AS SIGNED)
                         FROM QuizQuestions qq JOIN Question qu ON qu.QuestionID = qq.QuestionID
                         WHERE qq.QuizID = q.QuizID),
                        q.TotalMarks
                    ) AS TotalMarks,
                    (SELECT COUNT(*) FROM QuizQuestions qq WHERE qq.QuizID = q.QuizID) AS QuestionCount,
                    (SELECT COUNT(*) FROM QuizAttempt qa WHERE qa.QuizID = q.QuizID) AS AttemptCount
             FROM Quiz q
             WHERE q.CourseID = ?
             ORDER BY q.CreatedAt DESC, q.QuizID DESC`,
            [courseId]
        );
        const quizzes = rows.map(withPassMark);
        if (viewer !== "student") return res.json(quizzes);

        const lastAttempts = await getLastAttempts(req.user.studentId, quizzes.map((quiz) => quiz.QuizID));
        res.json(quizzes.map((quiz) => ({ ...quiz, LastAttempt: lastAttempts.get(quiz.QuizID) ?? null })));
    } catch (e) { next(e); }
}

// GET single quiz with questions
export async function getQuizById(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        const viewer = await requireCourseViewer(req.user, quiz.CourseID);
        const questions = await getQuizQuestions(quiz.QuizID);

        if (viewer === "owner") return res.json({ ...quiz, questions });

        const response = { ...quiz, questions: questions.map(({ CorrectOption, ...question }) => question) };
        if (viewer === "student") {
            const lastAttempts = await getLastAttempts(req.user.studentId, [quiz.QuizID]);
            response.LastAttempt = lastAttempts.get(quiz.QuizID) ?? null;
        }
        res.json(response);
    } catch (e) { next(e); }
}

// POST create quiz
export async function createQuiz(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        await requireCourseOwner(req.user, courseId);

        const fields = readQuizFields(req.body);
        if (!fields.Title) throw httpError(400, "Title is required");

        const [result] = await pool.query("INSERT INTO Quiz SET ?", [
            { TotalMarks: 100, TimeLimit: 30, ...fields, CourseID: courseId }
        ]);
        res.status(201).json({
            quizId: result.insertId,
            QuizID: result.insertId,
            message: "Quiz created successfully"
        });
    } catch (e) { next(e); }
}

// PUT update quiz (omitted fields keep their value)
export async function updateQuiz(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        await requireCourseOwner(req.user, quiz.CourseID);

        const fields = readQuizFields(req.body);
        if (!Object.keys(fields).length) throw httpError(400, "No fields to update");

        await pool.query("UPDATE Quiz SET ? WHERE QuizID = ?", [fields, quiz.QuizID]);
        res.json({ ok: true, message: "Quiz updated successfully" });
    } catch (e) { next(e); }
}

// DELETE quiz with its attempts and the questions no other quiz uses
export async function deleteQuiz(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        await requireCourseOwner(req.user, quiz.CourseID);

        await withTransaction(async (connection) => {
            await connection.query("DELETE FROM QuizAttempt WHERE QuizID = ?", [quiz.QuizID]);
            await connection.query(
                `DELETE q FROM Question q
                 JOIN QuizQuestions qq ON qq.QuestionID = q.QuestionID AND qq.QuizID = ?
                 LEFT JOIN QuizQuestions other ON other.QuestionID = q.QuestionID AND other.QuizID <> qq.QuizID
                 WHERE other.QuizID IS NULL`,
                [quiz.QuizID]
            );
            await connection.query("DELETE FROM Quiz WHERE QuizID = ?", [quiz.QuizID]);
        });
        res.json({ ok: true, message: "Quiz deleted successfully" });
    } catch (e) { next(e); }
}

function readAnswers(body) {
    const { answers } = body;
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) {
        throw httpError(400, "answers must be an object of question ids and selected options");
    }
    if (Object.values(answers).some((option) => option !== null && !OPTIONS.includes(option))) {
        throw httpError(400, "Each answer must be A, B, C or D");
    }
    return answers;
}

// POST submit quiz attempt
export async function submitQuizAttempt(req, res, next) {
    try {
        const { studentId } = req.user;
        const quiz = await loadQuiz(req.params);
        await requireEnrollment(req.user, quiz.CourseID);

        const answers = readAnswers(req.body);
        const questions = await getQuizQuestions(quiz.QuizID);
        if (!questions.length) throw httpError(400, "This quiz has no questions yet");

        let score = 0;
        let totalMarks = 0;
        const results = questions.map(({ QuestionID, CorrectOption, Marks }) => {
            const Selected = answers[QuestionID] ?? null;
            const IsCorrect = Selected !== null && Selected === CorrectOption;
            totalMarks += Marks;
            if (IsCorrect) score += Marks;
            return { QuestionID, Selected, Correct: CorrectOption, IsCorrect };
        });

        const attemptId = await withTransaction(async (connection) => {
            const [result] = await connection.query(
                "INSERT INTO QuizAttempt (QuizID, StudentID, Score) VALUES (?, ?, ?)",
                [quiz.QuizID, studentId, score]
            );
            await logStudentActivity(connection, studentId, quiz.CourseID, "QuizAttempt");
            return result.insertId;
        });

        res.status(201).json({
            AttemptID: attemptId,
            Score: score,
            TotalMarks: totalMarks,
            Percentage: totalMarks ? Math.round((score / totalMarks) * 100) : 0,
            Passed: score >= passMark(quiz.PassingMarks, totalMarks),
            results,
            message: "Quiz attempt recorded"
        });
    } catch (e) { next(e); }
}

// GET student's own quiz attempts
export async function getStudentQuizAttempts(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        await requireEnrollment(req.user, quiz.CourseID);

        const [attempts] = await pool.query(
            "SELECT * FROM QuizAttempt WHERE QuizID = ? AND StudentID = ? ORDER BY AttemptID DESC",
            [quiz.QuizID, req.user.studentId]
        );
        res.json(attempts);
    } catch (e) { next(e); }
}

import { pool } from "../config/db.js";
import { withTransaction } from "../utils/transaction.js";
import { parseChoice, parseInteger, parseText } from "../utils/validate.js";
import {
    MAX_TEXT,
    httpError,
    loadQuiz,
    parseId,
    requireCourseOwner,
    requireCourseViewer,
    toNumbers,
    withoutUndefined
} from "../utils/assessment.js";

const QUESTION_COLUMNS =
    "q.QuestionID, q.QuestionText, q.OptionA, q.OptionB, q.OptionC, q.OptionD, q.CorrectOption, q.Marks";
const OPTION_FIELDS = ["OptionA", "OptionB", "OptionC", "OptionD"];
const REQUIRED_FIELDS = ["QuestionText", ...OPTION_FIELDS, "CorrectOption"];
const MAX_BULK_QUESTIONS = 200;
const MAX_MARKS = 1000;

function readQuestionFields(body) {
    const fields = {
        QuestionText: parseText(body?.QuestionText, "QuestionText", { max: MAX_TEXT, required: true }),
        CorrectOption: parseChoice(body?.CorrectOption, "CorrectOption", ["A", "B", "C", "D"]),
        Marks: parseInteger(body?.Marks, "Marks", { min: 1 }) ?? undefined
    };
    if (fields.Marks > MAX_MARKS) throw httpError(400, `Marks must be at most ${MAX_MARKS}`);
    for (const name of OPTION_FIELDS) {
        fields[name] = parseText(body?.[name], name, { max: 255, required: true });
    }
    return withoutUndefined(fields);
}

function readNewQuestion(body) {
    const fields = readQuestionFields(body);
    const missing = REQUIRED_FIELDS.find((name) => !fields[name]);
    if (missing) throw httpError(400, `${missing} is required`);
    return { Marks: 1, ...fields };
}

async function insertQuestion(connection, quizId, fields) {
    const [result] = await connection.query("INSERT INTO Question SET ?", [fields]);
    await connection.query("INSERT INTO QuizQuestions (QuizID, QuestionID) VALUES (?, ?)", [quizId, result.insertId]);
    return result.insertId;
}

async function listQuestions(quizId) {
    const [questions] = await pool.query(
        `SELECT ${QUESTION_COLUMNS}
         FROM Question q
         JOIN QuizQuestions qq ON qq.QuestionID = q.QuestionID
         WHERE qq.QuizID = ?
         ORDER BY q.QuestionID`,
        [quizId]
    );
    return questions;
}

const withoutAnswer = ({ CorrectOption, ...question }) => question;

// A question reaches its course only through QuizQuestions.
async function loadQuestion(params) {
    const questionId = parseId(params.questionId, "question id");
    const [rows] = await pool.query(
        `SELECT ${QUESTION_COLUMNS}, qz.QuizID, qz.CourseID
         FROM Question q
         JOIN QuizQuestions qq ON qq.QuestionID = q.QuestionID
         JOIN Quiz qz ON qz.QuizID = qq.QuizID
         WHERE q.QuestionID = ?
         ORDER BY qz.QuizID`,
        [questionId]
    );
    const courseId = params.courseId === undefined ? rows[0]?.CourseID : parseId(params.courseId, "course id");
    const question = rows.find((row) => row.CourseID === courseId);
    if (!question) throw httpError(404, "Question not found");
    return question;
}

// GET all questions for a quiz
export async function getQuestions(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        const viewer = await requireCourseViewer(req.user, quiz.CourseID);
        const questions = await listQuestions(quiz.QuizID);
        res.json(viewer === "owner" ? questions : questions.map(withoutAnswer));
    } catch (e) { next(e); }
}

// GET single question
export async function getQuestion(req, res, next) {
    try {
        const { CourseID, ...question } = await loadQuestion(req.params);
        const viewer = await requireCourseViewer(req.user, CourseID);
        res.json(viewer === "owner" ? question : withoutAnswer(question));
    } catch (e) { next(e); }
}

// POST create question
export async function createQuestion(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        await requireCourseOwner(req.user, quiz.CourseID);
        const fields = readNewQuestion(req.body);

        const questionId = await withTransaction((connection) => insertQuestion(connection, quiz.QuizID, fields));
        res.status(201).json({ QuestionID: questionId, message: "Question created successfully" });
    } catch (e) { next(e); }
}

// POST bulk create questions (all or none)
export async function bulkCreateQuestions(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        await requireCourseOwner(req.user, quiz.CourseID);

        const { questions } = req.body;
        if (!Array.isArray(questions) || !questions.length || questions.length > MAX_BULK_QUESTIONS) {
            throw httpError(400, `questions must be an array of 1 to ${MAX_BULK_QUESTIONS} questions`);
        }
        const newQuestions = questions.map(readNewQuestion);

        const created = await withTransaction(async (connection) => {
            const ids = [];
            for (const fields of newQuestions) {
                ids.push({ QuestionID: await insertQuestion(connection, quiz.QuizID, fields) });
            }
            return ids;
        });
        res.status(201).json({
            message: `${created.length} questions created successfully`,
            questions: created
        });
    } catch (e) { next(e); }
}

// PUT update question (omitted fields keep their value)
export async function updateQuestion(req, res, next) {
    try {
        const question = await loadQuestion(req.params);
        await requireCourseOwner(req.user, question.CourseID);

        const fields = readQuestionFields(req.body);
        if (!Object.keys(fields).length) throw httpError(400, "No fields to update");

        await pool.query("UPDATE Question SET ? WHERE QuestionID = ?", [fields, question.QuestionID]);
        res.json({ message: "Question updated successfully" });
    } catch (e) { next(e); }
}

// DELETE question
export async function deleteQuestion(req, res, next) {
    try {
        const question = await loadQuestion(req.params);
        await requireCourseOwner(req.user, question.CourseID);

        await pool.query("DELETE FROM Question WHERE QuestionID = ?", [question.QuestionID]);
        res.json({ message: "Question deleted successfully" });
    } catch (e) { next(e); }
}

// GET questions with answer key (course owner only)
export async function getQuestionsWithAnswerKey(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        await requireCourseOwner(req.user, quiz.CourseID);
        res.json(await listQuestions(quiz.QuizID));
    } catch (e) { next(e); }
}

// GET question statistics (course owner only)
export async function getQuestionStats(req, res, next) {
    try {
        const quiz = await loadQuiz(req.params);
        await requireCourseOwner(req.user, quiz.CourseID);

        const [stats] = await pool.query(
            `SELECT COUNT(*) AS TotalQuestions,
                    AVG(q.Marks) AS AverageMarks,
                    SUM(q.Marks) AS TotalMarks,
                    MIN(q.Marks) AS MinMarks,
                    MAX(q.Marks) AS MaxMarks
             FROM Question q
             JOIN QuizQuestions qq ON qq.QuestionID = q.QuestionID
             WHERE qq.QuizID = ?`,
            [quiz.QuizID]
        );
        res.json(toNumbers(stats[0], ["AverageMarks", "TotalMarks"]));
    } catch (e) { next(e); }
}

import express from "express";
import {
    getQuestions,
    getQuestion,
    createQuestion,
    updateQuestion,
    deleteQuestion,
    getQuestionsWithAnswerKey,
    bulkCreateQuestions,
    getQuestionStats
} from "../controllers/question.controller.js";
import { isAuth, isInstructor } from "../middleware/auth.js";

const router = express.Router({ mergeParams: true });

// Enrolled students, the course owner and admins; only the owner sees the answers
router.get("/quizzes/:quizId/questions", isAuth, getQuestions);
router.get("/questions/:questionId", isAuth, getQuestion);

// Teacher routes
router.get("/quizzes/:quizId/questions/stats", isAuth, isInstructor, getQuestionStats);
router.get("/quizzes/:quizId/questions/answer-key", isAuth, isInstructor, getQuestionsWithAnswerKey);
router.post("/quizzes/:quizId/questions", isAuth, isInstructor, createQuestion);
router.post("/quizzes/:quizId/questions/bulk", isAuth, isInstructor, bulkCreateQuestions);
router.put("/questions/:questionId", isAuth, isInstructor, updateQuestion);
router.delete("/questions/:questionId", isAuth, isInstructor, deleteQuestion);

export default router;

import express from "express";
import {
    getStudentActivities,
    getCourseActivities,
    getCourseActivityStats,
    logActivity,
    getActivitySummary,
    deleteActivity,
    getLessonActivityHistory,
    getClassActivity
} from "../controllers/activitylog.controller.js";
import { isAdmin, isAuth, isInstructor, isStudent } from "../middleware/auth.js";

const router = express.Router();

// Student routes
router.get("/student/activities", isAuth, isStudent, getStudentActivities);
router.get("/student/activity-summary", isAuth, isStudent, getActivitySummary);
router.post("/courses/:courseId/activities/log", isAuth, isStudent, logActivity);

// Enrolled students (own rows), the course owner and admins
router.get("/courses/:courseId/activities", isAuth, getCourseActivities);
router.get("/courses/:courseId/activities/stats", isAuth, getCourseActivityStats);
router.get("/courses/:courseId/lessons/:lessonId/activity-history", isAuth, getLessonActivityHistory);

// Teacher routes
router.get("/courses/:courseId/class-activity", isAuth, isInstructor, getClassActivity);

// Admin routes
router.delete("/:logId", isAuth, isAdmin, deleteActivity);

export default router;

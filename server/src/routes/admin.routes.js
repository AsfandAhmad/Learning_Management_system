import { Router } from "express";
import {
  getPendingTeachers,
  approveTeacher,
  rejectTeacher,
  getAllTeachers,
  getTeacherDetails,
  getTeacherCV,
  downloadTeacherCV,
  getAllStudents,
  getStudentDetails,
  toggleStudentStatus,
  getAllCourses,
  getContent,
  getStatistics
} from "../controllers/admin.controller.js";
import { isAuth, isAdmin } from "../middleware/auth.js";
import { numericParam } from "../utils/validate.js";

const router = Router();

// All routes require admin authentication
router.use(isAuth, isAdmin);
router.param("teacherId", numericParam);
router.param("studentId", numericParam);

// Teacher Management
router.get("/teachers", getAllTeachers);
router.get("/teachers/pending", getPendingTeachers);
router.get("/teachers/:teacherId/details", getTeacherDetails);
router.get("/teachers/:teacherId/cv", getTeacherCV);
router.get("/teachers/:teacherId/cv/file", downloadTeacherCV);
router.patch("/teachers/:teacherId/approve", approveTeacher);
router.patch("/teachers/:teacherId/reject", rejectTeacher);

// Teacher documents/CV
router.get("/teachers/:teacherId/documents", getTeacherDetails);

// Student Management
router.get("/students", getAllStudents);
router.get("/students/:studentId/details", getStudentDetails);
router.patch("/students/:studentId/status", toggleStudentStatus);

// Course overview (all statuses)
router.get("/courses", getAllCourses);

// Lessons and documents of every course
router.get("/content", getContent);

// Statistics
router.get("/statistics", getStatistics);

export default router;

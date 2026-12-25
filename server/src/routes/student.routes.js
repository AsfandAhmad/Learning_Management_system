import { Router } from "express";
import {
	getStudentProfile,
	updateStudentProfile,
	updateStudentPassword,
	getStudentCourses,
	getStudentProgress,
	getStudentCertificates,
	getStudentActivity
} from "../controllers/student.controller.js";
import { isAuth, isStudent } from "../middleware/auth.js";

const router = Router();

router.use(isAuth, isStudent);

// Profile and password
router.get("/profile", getStudentProfile);
router.put("/profile", updateStudentProfile);
router.put("/password", updateStudentPassword);

// Courses and progress
router.get("/courses", getStudentCourses);
router.get("/progress", getStudentProgress);
router.get("/certificates", getStudentCertificates);
router.get("/activity", getStudentActivity);

export default router;

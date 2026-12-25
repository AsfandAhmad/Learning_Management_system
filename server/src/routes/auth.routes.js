import { Router } from "express";
import { uploadCV } from "../utils/fileUpload.js";
import { isAuth, isAdmin } from "../middleware/auth.js";
import {
  registerStudent,
  loginStudent,
  registerTeacher,
  loginTeacher,
  registerAdmin,
  loginAdmin
} from "../controllers/auth.controller.js";

const router = Router();

// Student routes
router.post("/student/register", registerStudent);
router.post("/student/login", loginStudent);

// Teacher routes
router.post("/teacher/register", uploadCV, registerTeacher);
router.post("/teacher/login", loginTeacher);

// Admin routes
// Only an existing admin can create another admin
router.post("/admin/register", isAuth, isAdmin, registerAdmin);
router.post("/admin/login", loginAdmin);

export default router;

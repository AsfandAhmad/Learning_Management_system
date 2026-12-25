import { Router } from "express";
import {
  createCourse,
  deleteCourse,
  getCourseById,
  getStudentCourses,
  getTeacherCourses,
  listCourses,
  loadVisibleCourse,
  requireCourseOwner,
  updateCourse,
  uploadCourseThumbnail
} from "../controllers/courses.controller.js";
import { enrollStudent, getCourseEnrollments, unenrollStudent } from "../controllers/enrollment.controller.js";
import { isAuth, isInstructor, isStudent, optionalAuth } from "../middleware/auth.js";
import { uploadThumbnail } from "../utils/fileUpload.js";
import { numericParam } from "../utils/validate.js";

const router = Router();
router.param("courseId", numericParam);
router.param("enrollmentId", numericParam);

router.get("/", optionalAuth, listCourses);
router.post("/", isAuth, isInstructor, createCourse);

// Fixed paths come before /:courseId
router.get("/teacher/my-courses", isAuth, isInstructor, getTeacherCourses);
router.get("/student/my-courses", isAuth, isStudent, getStudentCourses);

router.get("/:courseId", optionalAuth, loadVisibleCourse, getCourseById);
router.put("/:courseId", isAuth, isInstructor, requireCourseOwner, updateCourse);
router.delete("/:courseId", isAuth, isInstructor, requireCourseOwner, deleteCourse);
router.post("/:courseId/thumbnail", isAuth, isInstructor, requireCourseOwner, uploadThumbnail, uploadCourseThumbnail);

// Aliases of the /api/enrollments endpoints
router.post("/:courseId/enroll", isAuth, isStudent, enrollStudent);
router.get("/:courseId/enrollments", isAuth, isInstructor, getCourseEnrollments);
router.delete("/enrollments/:enrollmentId", isAuth, unenrollStudent);

export default router;

import { Router } from "express";
import { loadVisibleCourse, requireCourseEditor, requireCourseOwner } from "../controllers/courses.controller.js";
import {
  createSection,
  deleteSection,
  getCourseCurriculum,
  getSectionById,
  getSections,
  getStudentProgress,
  markSectionComplete,
  requireSectionInCourse,
  updateSection
} from "../controllers/sections.controller.js";
import { isAuth, isContentEditor, isInstructor, isStudent, optionalAuth } from "../middleware/auth.js";
import { numericParam, requireNumericParams } from "../utils/validate.js";

const router = Router({ mergeParams: true });
router.use(requireNumericParams("courseId"));
router.param("sectionId", numericParam);

router.get("/", optionalAuth, loadVisibleCourse, getSections);
router.post("/", isAuth, isContentEditor, requireCourseEditor, createSection);

// Fixed paths come before /:sectionId
router.get("/curriculum", optionalAuth, loadVisibleCourse, getCourseCurriculum);
router.get("/student/progress", isAuth, isStudent, getStudentProgress);

router.get("/:sectionId", optionalAuth, loadVisibleCourse, requireSectionInCourse, getSectionById);
router.put("/:sectionId", isAuth, isInstructor, requireCourseOwner, requireSectionInCourse, updateSection);
router.delete("/:sectionId", isAuth, isInstructor, requireCourseOwner, requireSectionInCourse, deleteSection);
router.post("/:sectionId/complete", isAuth, isStudent, requireSectionInCourse, markSectionComplete);

export default router;

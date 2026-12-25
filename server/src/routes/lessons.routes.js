import { Router } from "express";
import {
  createLesson,
  deleteDocument,
  deleteLesson,
  deleteStudentNote,
  deleteVideo,
  getLessonById,
  getLessonDocuments,
  getLessons,
  getLessonVideos,
  getLessonViews,
  getStudentNotes,
  loadLesson,
  loadLessonParent,
  requireContentAccess,
  requireEnrollment,
  requireLessonOwner,
  requireOwnerOrAdmin,
  saveStudentNote,
  updateLesson,
  updateLessonProgress,
  updateStudentNote,
  uploadLessonDocument,
  uploadLessonVideo
} from "../controllers/lessons.controller.js";
import { isAuth, isInstructor, isStudent } from "../middleware/auth.js";
import { uploadDocument, uploadVideo } from "../utils/fileUpload.js";
import { numericParam, requireNumericParams } from "../utils/validate.js";

// Mounted below both /courses/:courseId and /sections/:sectionId
const router = Router({ mergeParams: true });
router.use(requireNumericParams("courseId", "sectionId"));
router.param("lessonId", numericParam);
router.param("noteId", numericParam);

const asMember = [isAuth, loadLesson, requireContentAccess];
const asOwner = [isAuth, isInstructor, loadLesson, requireLessonOwner];
const asStudent = [isAuth, isStudent, loadLesson, requireEnrollment];

router.get("/", isAuth, loadLessonParent, requireContentAccess, getLessons);
router.post("/", isAuth, isInstructor, loadLessonParent, requireLessonOwner, createLesson);

router.get("/:lessonId", asMember, getLessonById);
router.put("/:lessonId", asOwner, updateLesson);
router.delete("/:lessonId", asOwner, deleteLesson);
router.get("/:lessonId/views", isAuth, loadLesson, requireOwnerOrAdmin, getLessonViews);

router.get("/:lessonId/videos", asMember, getLessonVideos);
router.post("/:lessonId/videos/upload", asOwner, uploadVideo, uploadLessonVideo);
router.delete("/:lessonId/videos/:videoId", asOwner, deleteVideo);

router.get("/:lessonId/documents", asMember, getLessonDocuments);
router.post("/:lessonId/documents/upload", asOwner, uploadDocument, uploadLessonDocument);
router.delete("/:lessonId/documents/:docId", asOwner, deleteDocument);

router.put("/:lessonId/progress", asStudent, updateLessonProgress);

router.get("/:lessonId/notes", asStudent, getStudentNotes);
router.post("/:lessonId/notes", asStudent, saveStudentNote);
router.put("/:lessonId/notes/:noteId", asStudent, updateStudentNote);
router.delete("/:lessonId/notes/:noteId", asStudent, deleteStudentNote);

export default router;

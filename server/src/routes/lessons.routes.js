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
  renameDocument,
  requireContentAccess,
  requireEnrollment,
  requireOwnerOrAdmin,
  requireVisibleLesson,
  saveStudentNote,
  setLessonVisibility,
  updateLesson,
  updateLessonProgress,
  updateStudentNote,
  uploadLessonDocument,
  uploadLessonVideo
} from "../controllers/lessons.controller.js";
import { isAuth, isContentEditor, isStudent } from "../middleware/auth.js";
import { uploadDocument, uploadVideo } from "../utils/fileUpload.js";
import { numericParam, requireNumericParams } from "../utils/validate.js";

// Mounted below both /courses/:courseId and /sections/:sectionId
const router = Router({ mergeParams: true });
router.use(requireNumericParams("courseId", "sectionId"));
router.param("lessonId", numericParam);
router.param("noteId", numericParam);

const asMember = [isAuth, loadLesson, requireVisibleLesson, requireContentAccess];
const asEditor = [isAuth, isContentEditor, loadLesson, requireOwnerOrAdmin];
const asStudent = [isAuth, isStudent, loadLesson, requireVisibleLesson, requireEnrollment];

router.get("/", isAuth, loadLessonParent, requireContentAccess, getLessons);
router.post("/", isAuth, isContentEditor, loadLessonParent, requireOwnerOrAdmin, createLesson);

router.get("/:lessonId", asMember, getLessonById);
router.put("/:lessonId", asEditor, updateLesson);
router.delete("/:lessonId", asEditor, deleteLesson);
router.patch("/:lessonId/visibility", asEditor, setLessonVisibility);
router.get("/:lessonId/views", isAuth, loadLesson, requireOwnerOrAdmin, getLessonViews);

router.get("/:lessonId/videos", asMember, getLessonVideos);
router.post("/:lessonId/videos/upload", asEditor, uploadVideo, uploadLessonVideo);
router.delete("/:lessonId/videos/:videoId", asEditor, deleteVideo);

router.get("/:lessonId/documents", asMember, getLessonDocuments);
router.post("/:lessonId/documents/upload", asEditor, uploadDocument, uploadLessonDocument);
router.patch("/:lessonId/documents/:docId", asEditor, renameDocument);
router.delete("/:lessonId/documents/:docId", asEditor, deleteDocument);

router.put("/:lessonId/progress", asStudent, updateLessonProgress);

router.get("/:lessonId/notes", asStudent, getStudentNotes);
router.post("/:lessonId/notes", asStudent, saveStudentNote);
router.put("/:lessonId/notes/:noteId", asStudent, updateStudentNote);
router.delete("/:lessonId/notes/:noteId", asStudent, deleteStudentNote);

export default router;

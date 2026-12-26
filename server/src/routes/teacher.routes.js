import { Router } from "express";
import {
    getTeacherProfile,
    updateTeacherProfile,
    updateTeacherPassword,
    getTeacherDocuments,
    uploadDocument,
    deleteDocument,
    getTeacherCourses,
    getTeacherMedia,
    getTeacherStats,
    getTeacherEnrollments,
    uploadCV,
    getTeacherCV,
    downloadOwnCV
} from "../controllers/teacher.controller.js";
import { isAuth, isInstructor } from "../middleware/auth.js";
import { uploadCV as receiveCv } from "../utils/fileUpload.js";
import { numericParam } from "../utils/validate.js";

const router = Router();

router.use(isAuth);
router.param("teacherId", numericParam);
router.param("docId", numericParam);

// CV metadata is shared with admins, so it is registered before the teacher-only guard.
// "/cv/file" must come first or it would match ":teacherId".
router.get("/cv/file", isInstructor, downloadOwnCV);
router.get("/cv/:teacherId", getTeacherCV);

router.use(isInstructor);

// Profile and password
router.get("/profile", getTeacherProfile);
router.put("/profile", updateTeacherProfile);
router.put("/password", updateTeacherPassword);

// Documents
router.post("/cv/upload", receiveCv, uploadCV);
router.get("/documents", getTeacherDocuments);
router.post("/documents", uploadDocument);
router.delete("/documents/:docId", deleteDocument);

// Courses, media, statistics and enrollments
router.get("/courses", getTeacherCourses);
router.get("/media", getTeacherMedia);
router.get("/stats", getTeacherStats);
router.get("/enrollments", getTeacherEnrollments);

export default router;

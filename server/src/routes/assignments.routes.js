import { Router } from "express";
import {
    getAssignments,
    getAssignmentById,
    createAssignment,
    updateAssignment,
    deleteAssignment,
    getSubmissions,
    getSubmissionById,
    downloadSubmissionFile,
    checkCanSubmit,
    submitAssignment,
    gradeSubmission,
    getAssignmentStats
} from "../controllers/assignments.controller.js";
import { isAuth, isInstructor, isStudent } from "../middleware/auth.js";
import { uploadAssignment } from "../utils/fileUpload.js";

const router = Router({ mergeParams: true });

// Submissions: the submitting student and the course owner
router.get("/submissions/:submissionId", isAuth, getSubmissionById);
router.get("/submissions/:submissionId/file", isAuth, downloadSubmissionFile);
router.put("/submissions/:submissionId/grade", isAuth, isInstructor, gradeSubmission);

// Enrolled students, the course owner and admins
router.get("/", isAuth, getAssignments);
router.get("/:assignmentId", isAuth, getAssignmentById);

// Teacher routes
router.post("/", isAuth, isInstructor, createAssignment);
router.put("/:assignmentId", isAuth, isInstructor, updateAssignment);
router.delete("/:assignmentId", isAuth, isInstructor, deleteAssignment);
router.get("/:assignmentId/stats", isAuth, isInstructor, getAssignmentStats);
router.get("/:assignmentId/submissions", isAuth, isInstructor, getSubmissions);

// Student submission
router.post("/:assignmentId/submit", isAuth, isStudent, checkCanSubmit, uploadAssignment, submitAssignment);

export default router;

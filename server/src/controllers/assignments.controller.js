import fs from "fs/promises";
import path from "path";
import { pool } from "../config/db.js";
import { lockEnrollment } from "../utils/courseProgress.js";
import { withTransaction } from "../utils/transaction.js";
import { deleteFile, removeUploadFolder, uploadsDir } from "../utils/fileUpload.js";
import { parseChoice, parseInteger, parseText } from "../utils/validate.js";
import {
    MAX_TEXT,
    httpError,
    logStudentActivity,
    parseDate,
    parseId,
    requireCourseOwner,
    requireCourseViewer,
    requireEnrollment,
    toNumbers,
    withoutUndefined
} from "../utils/assessment.js";

const SUBMISSIONS_DIR = path.join(uploadsDir, "assignments");
const SUBMISSION_TYPES = ["FileUpload", "Text", "Link"];

// DueDate is a calendar day: sent as text so that time zones cannot shift it.
const ASSIGNMENT_COLUMNS = `a.AssignmentID, a.CourseID, a.SectionID, a.Title, a.Description,
    DATE_FORMAT(a.DueDate, '%Y-%m-%d') AS DueDate, a.MaxMarks, a.SubmissionType,
    a.AllowLateSubmission, a.MaxAttempts, a.CreatedAt,
    COALESCE(CURDATE() > a.DueDate, 0) AS IsPastDue`;

const STUDENT_SUBMISSION_COLUMNS = `SubmissionID, AssignmentID, FileURL, SubmissionText, SubmissionLink,
    SubmittedAt, MarksObtained, Feedback, GradedAt, AttemptNumber`;

function parseFlag(value, name) {
    if (value === undefined) return undefined;
    if ([true, 1, "1", "true"].includes(value)) return true;
    if ([false, 0, "0", "false"].includes(value)) return false;
    throw httpError(400, `${name} must be true or false`);
}

async function readAssignmentFields(body, courseId) {
    const SectionID = parseInteger(body.SectionID, "SectionID", { min: 1 });
    if (SectionID) {
        const [sections] = await pool.query(
            "SELECT SectionID FROM Section WHERE SectionID = ? AND CourseID = ?",
            [SectionID, courseId]
        );
        if (!sections.length) throw httpError(400, "SectionID does not belong to this course");
    }
    return withoutUndefined({
        SectionID,
        Title: parseText(body.Title, "Title", { max: 150, required: true }),
        Description: parseText(body.Description, "Description", { max: MAX_TEXT }),
        DueDate: parseDate(body.DueDate, "DueDate"),
        MaxMarks: parseInteger(body.MaxMarks, "MaxMarks", { min: 1 }) ?? undefined,
        SubmissionType: parseChoice(body.SubmissionType, "SubmissionType", SUBMISSION_TYPES),
        AllowLateSubmission: parseFlag(body.AllowLateSubmission, "AllowLateSubmission"),
        MaxAttempts: parseInteger(body.MaxAttempts, "MaxAttempts", { min: 1 }) ?? undefined
    });
}

async function loadAssignment(params) {
    const assignmentId = parseId(params.assignmentId, "assignment id");
    const [rows] = await pool.query(
        `SELECT ${ASSIGNMENT_COLUMNS} FROM Assignment a WHERE a.AssignmentID = ?`,
        [assignmentId]
    );
    const assignment = rows[0];
    const outsideCourse =
        params.courseId !== undefined && assignment?.CourseID !== parseId(params.courseId, "course id");
    if (!assignment || outsideCourse) throw httpError(404, "Assignment not found");
    return assignment;
}

async function loadSubmission(params) {
    const [rows] = await pool.query(
        `SELECT sub.*, a.CourseID, a.MaxMarks
         FROM AssignmentSubmission sub
         JOIN Assignment a ON a.AssignmentID = sub.AssignmentID
         WHERE sub.SubmissionID = ?`,
        [parseId(params.submissionId, "submission id")]
    );
    if (!rows.length) throw httpError(404, "Submission not found");
    return rows[0];
}

async function requireSubmissionViewer(user, submission) {
    if (user.studentId && user.studentId === submission.StudentID) return;
    if (!user.teacherId) throw httpError(403, "You cannot view this submission");
    await requireCourseOwner(user, submission.CourseID);
}

async function getOwnSubmissions(studentId, assignmentIds) {
    if (!assignmentIds.length) return new Map();
    const [submissions] = await pool.query(
        `SELECT ${STUDENT_SUBMISSION_COLUMNS}
         FROM AssignmentSubmission
         WHERE StudentID = ? AND AssignmentID IN (?)
         ORDER BY AttemptNumber, SubmissionID`,
        [studentId, assignmentIds]
    );
    return new Map(submissions.map((submission) => [submission.AssignmentID, submission]));
}

// GET all assignments for a course
export async function getAssignments(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        const viewer = await requireCourseViewer(req.user, courseId);

        const [assignments] = await pool.query(
            `SELECT ${ASSIGNMENT_COLUMNS},
                    COUNT(sub.SubmissionID) AS SubmissionCount,
                    COUNT(sub.SubmissionID) AS TotalSubmissions,
                    COUNT(sub.MarksObtained) AS GradedCount
             FROM Assignment a
             LEFT JOIN AssignmentSubmission sub ON sub.AssignmentID = a.AssignmentID
             WHERE a.CourseID = ?
             GROUP BY a.AssignmentID
             ORDER BY a.DueDate DESC, a.AssignmentID DESC`,
            [courseId]
        );
        if (viewer !== "student") return res.json(assignments);

        const submissions = await getOwnSubmissions(req.user.studentId, assignments.map((a) => a.AssignmentID));
        res.json(assignments.map((a) => ({ ...a, Submission: submissions.get(a.AssignmentID) ?? null })));
    } catch (e) { next(e); }
}

// GET single assignment
export async function getAssignmentById(req, res, next) {
    try {
        const assignment = await loadAssignment(req.params);
        const viewer = await requireCourseViewer(req.user, assignment.CourseID);
        if (viewer !== "student") return res.json(assignment);

        const submissions = await getOwnSubmissions(req.user.studentId, [assignment.AssignmentID]);
        res.json({ ...assignment, Submission: submissions.get(assignment.AssignmentID) ?? null });
    } catch (e) { next(e); }
}

// POST create assignment
export async function createAssignment(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        await requireCourseOwner(req.user, courseId);

        const fields = await readAssignmentFields(req.body, courseId);
        if (!fields.Title) throw httpError(400, "Title is required");

        const [result] = await pool.query("INSERT INTO Assignment SET ?", [
            { MaxMarks: 100, ...fields, CourseID: courseId }
        ]);
        res.status(201).json({
            assignmentId: result.insertId,
            AssignmentID: result.insertId,
            message: "Assignment created successfully"
        });
    } catch (e) { next(e); }
}

// PUT update assignment (omitted fields keep their value)
export async function updateAssignment(req, res, next) {
    try {
        const assignment = await loadAssignment(req.params);
        await requireCourseOwner(req.user, assignment.CourseID);

        const fields = await readAssignmentFields(req.body, assignment.CourseID);
        if (!Object.keys(fields).length) throw httpError(400, "No fields to update");

        if (fields.MaxMarks) {
            const [[{ highest }]] = await pool.query(
                "SELECT MAX(MarksObtained) AS highest FROM AssignmentSubmission WHERE AssignmentID = ?",
                [assignment.AssignmentID]
            );
            if (highest > fields.MaxMarks) {
                throw httpError(409, `A submission has already been graded ${highest}; MaxMarks cannot be lower`);
            }
        }

        await pool.query("UPDATE Assignment SET ? WHERE AssignmentID = ?", [fields, assignment.AssignmentID]);
        res.json({ ok: true, message: "Assignment updated successfully" });
    } catch (e) { next(e); }
}

// DELETE assignment with its submissions and their files
export async function deleteAssignment(req, res, next) {
    try {
        const assignment = await loadAssignment(req.params);
        await requireCourseOwner(req.user, assignment.CourseID);

        await withTransaction(async (connection) => {
            await connection.query("DELETE FROM AssignmentSubmission WHERE AssignmentID = ?", [assignment.AssignmentID]);
            await connection.query("DELETE FROM Assignment WHERE AssignmentID = ?", [assignment.AssignmentID]);
        });
        await removeUploadFolder("assignments", assignment.AssignmentID);
        res.json({ ok: true, message: "Assignment deleted successfully" });
    } catch (e) { next(e); }
}

// GET assignment submissions
export async function getSubmissions(req, res, next) {
    try {
        const assignment = await loadAssignment(req.params);
        await requireCourseOwner(req.user, assignment.CourseID);

        const [submissions] = await pool.query(
            `SELECT sub.*, s.FullName, s.Email,
                    COALESCE(DATE(sub.SubmittedAt) > a.DueDate, 0) AS IsLate
             FROM AssignmentSubmission sub
             JOIN Assignment a ON a.AssignmentID = sub.AssignmentID
             JOIN Student s ON s.StudentID = sub.StudentID
             WHERE sub.AssignmentID = ?
             ORDER BY sub.SubmittedAt DESC, sub.SubmissionID DESC`,
            [assignment.AssignmentID]
        );
        res.json(submissions);
    } catch (e) { next(e); }
}

// GET single submission
export async function getSubmissionById(req, res, next) {
    try {
        const submission = await loadSubmission(req.params);
        await requireSubmissionViewer(req.user, submission);
        res.json(submission);
    } catch (e) { next(e); }
}

// GET the uploaded file of a submission
export async function downloadSubmissionFile(req, res, next) {
    try {
        const submission = await loadSubmission(req.params);
        await requireSubmissionViewer(req.user, submission);

        // Older rows hold a client-supplied URL, so only a file this student uploaded for this assignment is served.
        const fileName = path.posix.basename(submission.FileURL ?? "");
        const filePath = path.join(SUBMISSIONS_DIR, String(submission.AssignmentID), fileName);
        const isOwnUpload = fileName.startsWith(`${submission.StudentID}_`);
        const exists = isOwnUpload && (await fs.access(filePath).then(() => true, () => false));
        if (!exists) throw httpError(404, "Submission file not found");

        const downloadName =
            `assignment-${submission.AssignmentID}-student-${submission.StudentID}${path.extname(fileName)}`;
        res.download(filePath, downloadName, (e) => {
            if (e && !res.headersSent) next(e);
        });
    } catch (e) { next(e); }
}

// Runs before the upload so that a refused request never writes a file.
export async function checkCanSubmit(req, res, next) {
    try {
        const assignment = await loadAssignment(req.params);
        await requireEnrollment(req.user, assignment.CourseID);
        if (assignment.IsPastDue && !assignment.AllowLateSubmission) {
            throw httpError(403, "The due date has passed and late submissions are not allowed");
        }
        req.assignment = assignment;
        next();
    } catch (e) { next(e); }
}

function parseLink(value) {
    const link = parseText(value, "SubmissionLink", { max: 255 });
    if (!link) return null;
    if (!/^https?:\/\//i.test(link) || !URL.canParse(link)) {
        throw httpError(400, "SubmissionLink must be a valid http:// or https:// address");
    }
    return link;
}

function readSubmission(req) {
    const { AssignmentID, SubmissionType } = req.assignment;
    const submission = {
        FileURL: req.file ? `/uploads/assignments/${AssignmentID}/${req.file.filename}` : null,
        SubmissionText: parseText(req.body.SubmissionText, "SubmissionText", { max: MAX_TEXT }) ?? null,
        SubmissionLink: parseLink(req.body.SubmissionLink)
    };
    if (SubmissionType === "FileUpload" && !submission.FileURL) throw httpError(400, "A submission file is required");
    if (SubmissionType === "Text" && !submission.SubmissionText) throw httpError(400, "SubmissionText is required");
    if (SubmissionType === "Link" && !submission.SubmissionLink) throw httpError(400, "SubmissionLink is required");
    if (SubmissionType !== "FileUpload" && submission.FileURL) {
        throw httpError(400, "This assignment does not accept files");
    }
    return submission;
}

function saveSubmission(studentId, assignment, submission) {
    return withTransaction(async (connection) => {
        // Locking the enrollment serialises double submits, which no unique key prevents.
        await lockEnrollment(connection, studentId, assignment.CourseID);
        const [[existing]] = await connection.query(
            `SELECT SubmissionID, FileURL, MarksObtained, AttemptNumber
             FROM AssignmentSubmission
             WHERE AssignmentID = ? AND StudentID = ?
             ORDER BY AttemptNumber DESC, SubmissionID DESC
             LIMIT 1 FOR UPDATE`,
            [assignment.AssignmentID, studentId]
        );
        if (existing && existing.MarksObtained !== null) {
            throw httpError(409, "This submission has already been graded and cannot be changed");
        }
        await logStudentActivity(connection, studentId, assignment.CourseID, "Submission");

        if (existing) {
            await connection.query(
                `UPDATE AssignmentSubmission
                 SET ?, SubmittedAt = CURRENT_TIMESTAMP, AttemptNumber = COALESCE(AttemptNumber, 1) + 1
                 WHERE SubmissionID = ?`,
                [submission, existing.SubmissionID]
            );
            return { submissionId: existing.SubmissionID, replacedFileUrl: existing.FileURL };
        }
        const [result] = await connection.query("INSERT INTO AssignmentSubmission SET ?", [
            { ...submission, AssignmentID: assignment.AssignmentID, StudentID: studentId }
        ]);
        return { submissionId: result.insertId, isNew: true };
    });
}

// POST submit assignment; an ungraded submission is replaced
export async function submitAssignment(req, res, next) {
    try {
        const { assignment } = req;
        const { studentId } = req.user;
        const { submissionId, isNew, replacedFileUrl } =
            await saveSubmission(studentId, assignment, readSubmission(req));

        const replacedFile = path.posix.basename(replacedFileUrl ?? "");
        if (replacedFile.startsWith(`${studentId}_`)) {
            deleteFile(path.join(SUBMISSIONS_DIR, String(assignment.AssignmentID), replacedFile));
        }
        res.status(isNew ? 201 : 200).json({
            ok: true,
            SubmissionID: submissionId,
            message: isNew ? "Assignment submitted successfully" : "Submission updated successfully"
        });
    } catch (e) {
        if (req.file) deleteFile(req.file.path);
        next(e);
    }
}

// PUT grade submission
export async function gradeSubmission(req, res, next) {
    try {
        const submission = await loadSubmission(req.params);
        await requireCourseOwner(req.user, submission.CourseID);

        const marks = parseInteger(req.body.MarksObtained, "MarksObtained");
        if (marks === undefined || marks === null) throw httpError(400, "MarksObtained is required");
        if (submission.MaxMarks !== null && marks > submission.MaxMarks) {
            throw httpError(400, `MarksObtained must be between 0 and ${submission.MaxMarks}`);
        }
        const fields = withoutUndefined({
            MarksObtained: marks,
            Feedback: parseText(req.body.Feedback, "Feedback", { max: MAX_TEXT })
        });

        await pool.query(
            "UPDATE AssignmentSubmission SET ?, GradedAt = CURRENT_TIMESTAMP WHERE SubmissionID = ?",
            [fields, submission.SubmissionID]
        );
        res.json({ ok: true, message: "Submission graded successfully" });
    } catch (e) { next(e); }
}

// GET assignment statistics
export async function getAssignmentStats(req, res, next) {
    try {
        const assignment = await loadAssignment(req.params);
        await requireCourseOwner(req.user, assignment.CourseID);

        const [stats] = await pool.query(
            `SELECT COUNT(*) AS TotalSubmissions,
                    COUNT(MarksObtained) AS GradedSubmissions,
                    AVG(MarksObtained) AS AverageMarks,
                    MAX(MarksObtained) AS HighestMarks,
                    MIN(MarksObtained) AS LowestMarks
             FROM AssignmentSubmission
             WHERE AssignmentID = ?`,
            [assignment.AssignmentID]
        );
        res.json(toNumbers(stats[0], ["AverageMarks"]));
    } catch (e) { next(e); }
}

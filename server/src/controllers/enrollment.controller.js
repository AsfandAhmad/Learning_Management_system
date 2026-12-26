import { pool } from "../config/db.js";
import { recalculateProgress } from "../utils/courseProgress.js";
import { withTransaction } from "../utils/transaction.js";
import { parseChoice, parseInteger } from "../utils/validate.js";
import {
    httpError,
    parseDate,
    parseId,
    requireCourseOwner,
    toNumbers,
    withoutUndefined
} from "../utils/assessment.js";

const ENROLLMENT_STATUSES = ["Active", "Completed", "Restarted"];

async function loadEnrollment(params, connection = pool, lock = "") {
    const [rows] = await connection.query(
        `SELECT * FROM Enrollment WHERE EnrollmentID = ? ${lock}`,
        [parseId(params.enrollmentId, "enrollment id")]
    );
    if (!rows.length) throw httpError(404, "Enrollment not found");
    return rows[0];
}

// GET all enrollments for a student
export async function getStudentEnrollments(req, res, next) {
    try {
        const [enrollments] = await pool.query(
            `SELECT e.*, c.Title, c.Description, c.Category, c.Level, c.ThumbnailURL,
                    t.FullName AS TeacherName,
                    (SELECT COUNT(*) FROM Section WHERE CourseID = c.CourseID) AS SectionCount,
                    (SELECT COUNT(*) FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
                     WHERE s.CourseID = c.CourseID AND l.HiddenBy IS NULL) AS LessonCount
             FROM Enrollment e
             JOIN Course c ON e.CourseID = c.CourseID
             JOIN Teacher t ON c.TeacherID = t.TeacherID
             WHERE e.StudentID = ?
             ORDER BY e.EnrollDate DESC, e.EnrollmentID DESC`,
            [req.user.studentId]
        );
        res.json(enrollments);
    } catch (e) { next(e); }
}

// GET single enrollment details
export async function getEnrollmentById(req, res, next) {
    try {
        // Both tables have a Status column; the enrollment's is the one returned as Status.
        const [enrollments] = await pool.query(
            `SELECT c.*, c.Status AS CourseStatus, e.*, t.FullName AS TeacherName
             FROM Enrollment e
             JOIN Course c ON e.CourseID = c.CourseID
             JOIN Teacher t ON c.TeacherID = t.TeacherID
             WHERE e.EnrollmentID = ? AND e.StudentID = ?`,
            [parseId(req.params.enrollmentId, "enrollment id"), req.user.studentId]
        );
        if (!enrollments.length) throw httpError(404, "Enrollment not found");
        res.json(enrollments[0]);
    } catch (e) { next(e); }
}

// GET all enrollments for a course (course owner)
export async function getCourseEnrollments(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        await requireCourseOwner(req.user, courseId);

        const [enrollments] = await pool.query(
            `SELECT e.*, s.FullName, s.Email, s.LastActiveDate
             FROM Enrollment e
             JOIN Student s ON e.StudentID = s.StudentID
             WHERE e.CourseID = ?
             ORDER BY e.EnrollDate DESC, e.EnrollmentID DESC`,
            [courseId]
        );
        res.json(enrollments);
    } catch (e) { next(e); }
}

// POST enroll the student; the course id comes from the URL or the body
export async function enrollStudent(req, res, next) {
    try {
        const { studentId } = req.user;
        const courseId = parseId(req.params.courseId ?? req.body.courseId, "course id");

        const [courses] = await pool.query("SELECT Status FROM Course WHERE CourseID = ?", [courseId]);
        if (!courses.length) throw httpError(404, "Course not found");
        if (courses[0].Status !== "Published") throw httpError(400, "Course is not published");

        const enrollmentId = await withTransaction(async (connection) => {
            const [result] = await connection.query(
                "INSERT INTO Enrollment (StudentID, CourseID, Status) VALUES (?, ?, 'Active')",
                [studentId, courseId]
            );
            // Lesson progress survives leaving a course, so a returning student resumes where they stopped.
            await recalculateProgress(connection, courseId, { studentId });
            return result.insertId;
        });
        res.status(201).json({
            EnrollmentID: enrollmentId,
            message: "Enrolled in course successfully",
            CourseID: courseId,
            StudentID: studentId
        });
    } catch (e) {
        next(e.code === "ER_DUP_ENTRY" ? httpError(409, "Already enrolled in this course") : e);
    }
}

// PUT update enrollment (course owner; omitted fields keep their value)
export async function updateEnrollment(req, res, next) {
    try {
        const enrollment = await loadEnrollment(req.params);
        await requireCourseOwner(req.user, enrollment.CourseID);

        const fields = withoutUndefined({
            ProgressPercentage: parseInteger(req.body.ProgressPercentage, "ProgressPercentage") ?? undefined,
            Status: parseChoice(req.body.Status, "Status", ENROLLMENT_STATUSES),
            CompletionDate: parseDate(req.body.CompletionDate, "CompletionDate")
        });
        if (fields.ProgressPercentage > 100) throw httpError(400, "ProgressPercentage must be at most 100");
        if (!Object.keys(fields).length) throw httpError(400, "No fields to update");

        // A completion without a date counts as provisional (see recalculateProgress), which this one is not.
        const dateCompletion =
            fields.Status === "Completed" ? ", CompletionDate = COALESCE(CompletionDate, CURDATE())" : "";
        await pool.query(`UPDATE Enrollment SET ? ${dateCompletion} WHERE EnrollmentID = ?`, [
            fields,
            enrollment.EnrollmentID
        ]);
        res.json({ ok: true, message: "Enrollment updated successfully" });
    } catch (e) { next(e); }
}

// POST issue certificate (course owner)
export async function issueCertificate(req, res, next) {
    try {
        const certificateId = await withTransaction(async (connection) => {
            // The lock stops two requests from issuing two certificates.
            const enrollment = await loadEnrollment(req.params, connection, "FOR UPDATE");
            await requireCourseOwner(req.user, enrollment.CourseID);
            if (enrollment.CertificateIssued) throw httpError(409, "A certificate has already been issued");
            if (enrollment.Status !== "Completed") {
                throw httpError(400, "The student has not completed this course yet");
            }

            const [result] = await connection.query(
                "INSERT INTO Certificate (EnrollmentID, StudentID, CourseID, IssueDate) VALUES (?, ?, ?, CURDATE())",
                [enrollment.EnrollmentID, enrollment.StudentID, enrollment.CourseID]
            );
            await connection.query(
                `UPDATE Enrollment
                 SET CertificateIssued = TRUE, CompletionDate = COALESCE(CompletionDate, CURDATE())
                 WHERE EnrollmentID = ?`,
                [enrollment.EnrollmentID]
            );
            return result.insertId;
        });
        res.status(201).json({
            ok: true,
            CertificateID: certificateId,
            message: "Certificate issued successfully"
        });
    } catch (e) { next(e); }
}

// DELETE the student's own enrollment
export async function unenrollStudent(req, res, next) {
    try {
        const enrollment = await loadEnrollment(req.params);
        if (enrollment.StudentID !== req.user.studentId) throw httpError(403, "This is not your enrollment");

        await pool.query("DELETE FROM Enrollment WHERE EnrollmentID = ?", [enrollment.EnrollmentID]);
        res.json({ ok: true, message: "Unenrolled successfully" });
    } catch (e) {
        const hasCertificate = e.code === "ER_ROW_IS_REFERENCED_2";
        next(hasCertificate ? httpError(409, "You cannot leave a course you hold a certificate for") : e);
    }
}

// GET enrollment statistics (course owner)
export async function getEnrollmentStats(req, res, next) {
    try {
        const courseId = parseId(req.params.courseId, "course id");
        await requireCourseOwner(req.user, courseId);

        const [stats] = await pool.query(
            `SELECT COUNT(*) AS TotalEnrolled,
                    COUNT(CASE WHEN Status = 'Active' THEN 1 END) AS ActiveStudents,
                    COUNT(CASE WHEN Status = 'Completed' THEN 1 END) AS CompletedStudents,
                    COUNT(CASE WHEN CertificateIssued THEN 1 END) AS CertificatesIssued,
                    AVG(ProgressPercentage) AS AverageProgress
             FROM Enrollment
             WHERE CourseID = ?`,
            [courseId]
        );
        res.json(toNumbers(stats[0], ["AverageProgress"]));
    } catch (e) { next(e); }
}

// GET student progress in a course
export async function getStudentProgress(req, res, next) {
    try {
        const { studentId } = req.user;
        const [enrollments] = await pool.query(
            `SELECT e.*, c.Title,
                    (SELECT COUNT(*) FROM Section WHERE CourseID = c.CourseID) AS TotalSections,
                    (SELECT COUNT(*) FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
                     WHERE s.CourseID = c.CourseID AND l.HiddenBy IS NULL) AS TotalLessons
             FROM Enrollment e
             JOIN Course c ON e.CourseID = c.CourseID
             WHERE e.EnrollmentID = ? AND e.StudentID = ?`,
            [parseId(req.params.enrollmentId, "enrollment id"), studentId]
        );
        if (!enrollments.length) throw httpError(404, "Enrollment not found");
        const [enrollment] = enrollments;

        const [[quizStats], [assignmentStats]] = await Promise.all([
            pool.query(
                `SELECT COUNT(DISTINCT qa.QuizID) AS QuizzesTaken, AVG(qa.Score) AS AverageScore
                 FROM QuizAttempt qa
                 JOIN Quiz q ON qa.QuizID = q.QuizID
                 WHERE q.CourseID = ? AND qa.StudentID = ?`,
                [enrollment.CourseID, studentId]
            ),
            pool.query(
                `SELECT COUNT(DISTINCT sub.AssignmentID) AS AssignmentsSubmitted, AVG(sub.MarksObtained) AS AverageMarks
                 FROM AssignmentSubmission sub
                 JOIN Assignment a ON sub.AssignmentID = a.AssignmentID
                 WHERE a.CourseID = ? AND sub.StudentID = ?`,
                [enrollment.CourseID, studentId]
            )
        ]);
        res.json({
            enrollment,
            quizStats: toNumbers(quizStats[0], ["AverageScore"]),
            assignmentStats: toNumbers(assignmentStats[0], ["AverageMarks"])
        });
    } catch (e) { next(e); }
}

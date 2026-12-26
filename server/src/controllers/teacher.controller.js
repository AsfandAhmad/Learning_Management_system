import { pool } from "../config/db.js";
import { listContent } from "../utils/contentLibrary.js";
import { deleteFile } from "../utils/fileUpload.js";
import {
    changePassword,
    httpError,
    parseFullName
} from "../utils/accounts.js";
import {
    adminCvUrl,
    deleteCvFile,
    findCv,
    insertCv,
    ownCvUrl,
    sendCv,
    withCvLinks
} from "../utils/teacherCv.js";
import { parseText, readField } from "../utils/validate.js";

const LINKED_DOCUMENT_TYPES = ["Certificate", "Qualification", "Other"];

const findProfile = async (teacherId) => {
    const [[teacher]] = await pool.query(
        "SELECT TeacherID, FullName, Email, Qualification, Bio, ProfilePhoto, Status, CreatedAt FROM Teacher WHERE TeacherID = ?",
        [teacherId]
    );
    return teacher;
};

// GET teacher profile
export async function getTeacherProfile(req, res, next) {
    try {
        const teacher = await findProfile(req.user.teacherId);
        if (!teacher) return res.status(404).json({ message: "Teacher not found" });
        res.json(teacher);
    } catch (e) { next(e); }
}

// PUT update teacher profile; omitted fields keep their value
export async function updateTeacherProfile(req, res, next) {
    try {
        const { teacherId } = req.user;
        const fullName = readField(req.body, "FullName");
        const qualification = readField(req.body, "Qualification");
        const bio = readField(req.body, "Bio");

        const changes = {};
        if (fullName !== undefined) changes.FullName = parseFullName(fullName);
        if (qualification !== undefined) {
            changes.Qualification = parseText(qualification, "Qualification", { max: 1000 });
        }
        if (bio !== undefined) changes.Bio = parseText(bio, "Bio", { max: 5000 });
        if (!Object.keys(changes).length) throw httpError(400, "No profile fields provided");

        await pool.query("UPDATE Teacher SET ? WHERE TeacherID = ?", [changes, teacherId]);
        res.json({
            ok: true,
            message: "Profile updated successfully",
            profile: await findProfile(teacherId)
        });
    } catch (e) { next(e); }
}

// PUT update teacher password
export async function updateTeacherPassword(req, res, next) {
    try {
        await changePassword(pool, "Teacher", "TeacherID", req.user.teacherId, req.body);
        res.json({ ok: true, message: "Password updated successfully" });
    } catch (e) { next(e); }
}

// Swaps the CV record and returns the file URLs that are no longer referenced
async function replaceCv(teacherId, file) {
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();
        const [previous] = await connection.query(
            "SELECT FileURL FROM TeacherDocument WHERE TeacherID = ? AND DocumentType = 'CV' FOR UPDATE",
            [teacherId]
        );
        await connection.query(
            "DELETE FROM TeacherDocument WHERE TeacherID = ? AND DocumentType = 'CV'",
            [teacherId]
        );
        await insertCv(connection, teacherId, file);
        await connection.commit();
        return previous.map((doc) => doc.FileURL);
    } catch (err) {
        await connection.rollback();
        throw err;
    } finally {
        connection.release();
    }
}

// POST upload CV document, replacing any existing one
export async function uploadCV(req, res, next) {
    if (!req.file) return res.status(400).json({ message: "No file uploaded" });
    try {
        const replacedUrls = await replaceCv(req.user.teacherId, req.file);
        replacedUrls.forEach(deleteCvFile);

        res.status(201).json({
            message: "CV uploaded successfully",
            fileName: req.file.originalname,
            fileURL: ownCvUrl
        });
    } catch (e) {
        deleteFile(req.file.path);
        next(e);
    }
}

// GET teacher documents
export async function getTeacherDocuments(req, res, next) {
    try {
        const [documents] = await pool.query(
            "SELECT DocumentID, DocumentType, FileName, FileURL, UploadedAt FROM TeacherDocument WHERE TeacherID = ? ORDER BY UploadedAt DESC",
            [req.user.teacherId]
        );
        res.json(withCvLinks(documents, ownCvUrl));
    } catch (e) { next(e); }
}

// GET CV details, for the teacher concerned or an admin
export async function getTeacherCV(req, res, next) {
    try {
        const teacherId = Number(req.params.teacherId);
        const isAdmin = Boolean(req.user.adminId);
        if (!isAdmin && req.user.teacherId !== teacherId) {
            return res.status(403).json({ message: "You can only view your own CV" });
        }

        const cv = await findCv(teacherId);
        if (!cv) return res.status(404).json({ message: "CV not found" });
        res.json({ ...cv, FileURL: isAdmin ? adminCvUrl(teacherId) : ownCvUrl });
    } catch (e) { next(e); }
}

// GET the signed-in teacher's CV file
export async function downloadOwnCV(req, res, next) {
    try {
        await sendCv(res, next, req.user.teacherId);
    } catch (e) { next(e); }
}

function parseDocumentLink(value) {
    const link = parseText(value, "File URL", { max: 500 });
    // Admins open these links, so only web addresses are accepted
    if (!link || !/^https?:\/\//i.test(link) || !URL.canParse(link)) {
        throw httpError(400, "File URL must be a valid http(s) link");
    }
    return link;
}

// POST add a supporting document by link. CVs go through the upload endpoint instead.
export async function uploadDocument(req, res, next) {
    try {
        const { DocumentType } = req.body;
        if (!LINKED_DOCUMENT_TYPES.includes(DocumentType)) {
            throw httpError(400, `Document type must be one of: ${LINKED_DOCUMENT_TYPES.join(", ")}`);
        }
        const fileName = parseText(req.body.FileName, "File name", { max: 255 });
        if (!fileName) throw httpError(400, "File name is required");
        const fileUrl = parseDocumentLink(req.body.FileURL);

        const [result] = await pool.query(
            "INSERT INTO TeacherDocument (TeacherID, DocumentType, FileName, FileURL) VALUES (?, ?, ?, ?)",
            [req.user.teacherId, DocumentType, fileName, fileUrl]
        );
        res.status(201).json({ DocumentID: result.insertId, message: "Document uploaded successfully" });
    } catch (e) { next(e); }
}

// DELETE document
export async function deleteDocument(req, res, next) {
    try {
        const { docId } = req.params;
        const [[doc]] = await pool.query(
            "SELECT TeacherID, DocumentType, FileURL FROM TeacherDocument WHERE DocumentID = ?",
            [docId]
        );
        if (!doc) return res.status(404).json({ message: "Document not found" });
        if (doc.TeacherID !== req.user.teacherId) return res.status(403).json({ message: "Unauthorized" });

        await pool.query("DELETE FROM TeacherDocument WHERE DocumentID = ?", [docId]);
        if (doc.DocumentType === "CV") deleteCvFile(doc.FileURL);
        res.json({ ok: true, message: "Document deleted successfully" });
    } catch (e) { next(e); }
}

// GET teacher courses
export async function getTeacherCourses(req, res, next) {
    try {
        const teacherId = req.user.teacherId;

        const [courses] = await pool.query(
            `SELECT c.CourseID, c.Title, c.Description, c.Category, c.Level, c.ThumbnailURL, c.Status, c.CreatedAt,
              (SELECT COUNT(*) FROM Enrollment WHERE CourseID = c.CourseID) as StudentCount,
              (SELECT COUNT(*) FROM Section WHERE CourseID = c.CourseID) as SectionCount,
              (SELECT COUNT(*) FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID WHERE s.CourseID = c.CourseID) as LessonCount
       FROM Course c 
       WHERE c.TeacherID = ? 
       ORDER BY c.CreatedAt DESC`,
            [teacherId]
        );
        res.json(courses);
    } catch (e) { next(e); }
}

// GET the videos, links and documents of the teacher's own courses
export async function getTeacherMedia(req, res, next) {
    try {
        res.json(await listContent(req.query, { teacherId: req.user.teacherId }));
    } catch (e) { next(e); }
}

// GET teacher statistics
export async function getTeacherStats(req, res, next) {
    try {
        const teacherId = req.user.teacherId;

        const [stats] = await pool.query(
            `SELECT 
        (SELECT COUNT(*) FROM Course WHERE TeacherID = ?) as TotalCourses,
        (SELECT COUNT(*) FROM Course WHERE TeacherID = ? AND Status = 'Published') as PublishedCourses,
        (SELECT COUNT(DISTINCT e.StudentID) FROM Enrollment e JOIN Course c ON e.CourseID = c.CourseID WHERE c.TeacherID = ?) as TotalStudents,
        (SELECT COUNT(*) FROM Assignment a JOIN Course c ON a.CourseID = c.CourseID WHERE c.TeacherID = ?) as TotalAssignments`,
            [teacherId, teacherId, teacherId, teacherId]
        );
        res.json(stats[0] || {});
    } catch (e) { next(e); }
}

// GET teacher enrollments (all students across all courses)
export async function getTeacherEnrollments(req, res, next) {
    try {
        const teacherId = req.user.teacherId;

        const [enrollments] = await pool.query(
            `SELECT e.*, s.FullName, s.Email, c.Title as CourseName
       FROM Enrollment e 
       JOIN Student s ON e.StudentID = s.StudentID 
       JOIN Course c ON e.CourseID = c.CourseID 
       WHERE c.TeacherID = ? 
       ORDER BY e.EnrollDate DESC`,
            [teacherId]
        );
        res.json(enrollments);
    } catch (e) { next(e); }
}

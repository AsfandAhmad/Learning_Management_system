import path from "path";
import { pool } from "../config/db.js";
import { deleteFile, uploadsDir } from "./fileUpload.js";

const CV_DIR = path.join(uploadsDir, "cvs");
const CV_PREFIX = "/uploads/cvs/";
const CONTENT_TYPES = {
  ".pdf": "application/pdf",
  ".doc": "application/msword",
  ".docx": "application/vnd.openxmlformats-officedocument.wordprocessingml.document"
};

export async function insertCv(connection, teacherId, file) {
  await connection.query(
    "INSERT INTO TeacherDocument (TeacherID, DocumentType, FileName, FileURL) VALUES (?, 'CV', ?, ?)",
    [teacherId, file.originalname.slice(-255), CV_PREFIX + file.filename]
  );
}

export async function findCv(teacherId) {
  const [[cv]] = await pool.query(
    `SELECT DocumentID, FileName, FileURL, UploadedAt FROM TeacherDocument
     WHERE TeacherID = ? AND DocumentType = 'CV'
     ORDER BY DocumentID DESC LIMIT 1`,
    [teacherId]
  );
  return cv || null;
}

// Older rows hold absolute URLs, so only the file name is trusted. basename blocks traversal.
function cvPath(fileUrl) {
  const pathname = fileUrl.split(/[?#]/)[0];
  if (!pathname.includes(CV_PREFIX)) return null;
  return path.join(CV_DIR, path.basename(pathname));
}

export function deleteCvFile(fileUrl) {
  const filePath = cvPath(fileUrl);
  if (filePath) deleteFile(filePath);
}

export const adminCvUrl = (teacherId) => `/api/admin/teachers/${teacherId}/cv/file`;
export const ownCvUrl = "/api/teacher/cv/file";

// CVs are private, so responses link to the authenticated endpoint, not the stored path
export const withCvLinks = (documents, cvUrl) =>
  documents.map((doc) => (doc.DocumentType === "CV" ? { ...doc, FileURL: cvUrl } : doc));

export async function sendCv(res, next, teacherId) {
  const cv = await findCv(teacherId);
  const filePath = cv && cvPath(cv.FileURL);
  if (!filePath) return res.status(404).json({ message: "CV not found" });

  const headers = {
    "Content-Type": CONTENT_TYPES[path.extname(filePath).toLowerCase()] || "application/octet-stream",
    "X-Content-Type-Options": "nosniff",
    "Cache-Control": "private, no-store"
  };
  res.download(filePath, cv.FileName, { headers, cacheControl: false }, (err) => {
    if (!err || res.headersSent) return;
    if (err.code === "ENOENT") {
      res.removeHeader("Content-Disposition");
      return res.status(404).json({ message: "The CV file is no longer available" });
    }
    next(err);
  });
}

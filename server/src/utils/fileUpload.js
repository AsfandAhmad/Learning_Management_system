import multer from "multer";
import crypto from "crypto";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

export const uploadsDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../../uploads");

const MB = 1024 * 1024;
const DOC = "application/msword";
const DOCX = "application/vnd.openxmlformats-officedocument.wordprocessingml.document";
const ZIP = ["application/zip", "application/x-zip-compressed"];

// Files are served by extension, so the extension must be allowed and agree with the declared type.
const TYPES = {
  ".pdf": ["application/pdf"],
  ".doc": [DOC],
  ".docx": [DOCX],
  ".xls": ["application/vnd.ms-excel"],
  ".xlsx": ["application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"],
  ".ppt": ["application/vnd.ms-powerpoint"],
  ".pptx": ["application/vnd.openxmlformats-officedocument.presentationml.presentation"],
  ".zip": ZIP,
  ".txt": ["text/plain"],
  ".md": ["text/markdown", "text/x-markdown", "text/plain"],
  ".jpg": ["image/jpeg"],
  ".jpeg": ["image/jpeg"],
  ".png": ["image/png"],
  ".webp": ["image/webp"],
  ".mp4": ["video/mp4"],
  ".m4v": ["video/mp4", "video/x-m4v"],
  ".webm": ["video/webm"],
  ".ogv": ["video/ogg"],
  ".ogg": ["video/ogg"],
  ".mov": ["video/quicktime"]
};

const IMAGES = [".jpg", ".jpeg", ".png", ".webp"];
const OFFICE = [".pdf", ".doc", ".docx", ".xls", ".xlsx", ".ppt", ".pptx", ".zip", ".txt"];
const VIDEOS = [".mp4", ".m4v", ".webm", ".ogv", ".ogg", ".mov"];

const extensionOf = (name) => path.extname(name || "").toLowerCase();

export const isInlineSafe = (filePath) => extensionOf(filePath) in TYPES;

const badRequest = (message) => Object.assign(new Error(message), { status: 400 });

const fileFilter = (extensions, message) => (req, file, cb) => {
  // Browsers send multipart filenames as UTF-8, which multer decodes as latin1.
  file.originalname = Buffer.from(file.originalname, "latin1").toString("utf8");
  const extension = extensionOf(file.originalname);
  const typeMatches =
    file.mimetype === "application/octet-stream" || TYPES[extension]?.includes(file.mimetype);
  if (extensions.includes(extension) && typeMatches) return cb(null, true);
  cb(badRequest(message));
};

const createUpload = ({ field, folder, prefix, extensions, maxSize, message }) =>
  multer({
    storage: multer.diskStorage({
      destination: (req, file, cb) => {
        let directory;
        try {
          directory = path.join(uploadsDir, folder(req));
        } catch (err) {
          return cb(err);
        }
        fs.mkdir(directory, { recursive: true }, (err) => cb(err, directory));
      },
      filename: (req, file, cb) => {
        const unique = `${Date.now()}_${crypto.randomBytes(6).toString("hex")}`;
        cb(null, `${prefix(req)}_${unique}${extensionOf(file.originalname)}`);
      }
    }),
    fileFilter: fileFilter(extensions, message),
    limits: { fileSize: maxSize, files: 1 }
  }).single(field);

// Route params become folder names, so only plain numeric ids are accepted.
const idSegment = (value) => {
  if (!/^\d+$/.test(String(value))) throw badRequest("Invalid id");
  return String(value);
};

export const uploadCV = createUpload({
  field: "cv",
  folder: () => "cvs",
  prefix: () => "teacher",
  extensions: [".pdf", ".doc", ".docx"],
  maxSize: 5 * MB,
  message: "Only PDF, DOC, and DOCX files are allowed for CV"
});

export const uploadThumbnail = createUpload({
  field: "thumbnail",
  folder: () => "thumbnails",
  prefix: () => "course",
  extensions: IMAGES,
  maxSize: 2 * MB,
  message: "Only JPG, PNG, and WebP images are allowed"
});

// Lesson uploads run after the lesson has been loaded and its owner verified (req.lesson).
export const uploadVideo = createUpload({
  field: "video",
  folder: (req) => path.join("videos", idSegment(req.lesson.CourseID), idSegment(req.lesson.LessonID)),
  prefix: () => "lecture",
  extensions: VIDEOS,
  maxSize: 500 * MB,
  message: "Only MP4, WebM, OGG and MOV videos are allowed"
});

export const uploadDocument = createUpload({
  field: "document",
  folder: (req) => path.join("documents", idSegment(req.lesson.CourseID)),
  prefix: () => "doc",
  extensions: [...OFFICE, ".md", ...IMAGES],
  maxSize: 100 * MB,
  message: "File type not allowed for course documents"
});

export const uploadAssignment = createUpload({
  field: "submission",
  folder: (req) => path.join("assignments", idSegment(req.params.assignmentId)),
  prefix: (req) => req.user?.studentId || "user",
  extensions: [...OFFICE, ...IMAGES],
  maxSize: 25 * MB,
  message: "File type not allowed for submission"
});

// Maps a stored URL ("/uploads/..." or an older absolute one) to its path on disk, or null if it is not an upload.
export const resolveUpload = (url) => {
  const match = /^(?:https?:\/\/[^/]+)?\/uploads\/([^?#]+)/i.exec(url || "");
  if (!match) return null;
  let relative;
  try {
    relative = decodeURIComponent(match[1]);
  } catch {
    return null;
  }
  const resolved = path.resolve(uploadsDir, relative);
  return resolved.startsWith(uploadsDir + path.sep) ? resolved : null;
};

export const deleteFile = (filePath) => {
  if (!filePath) return false;
  try {
    fs.unlinkSync(filePath);
    return true;
  } catch (err) {
    if (err.code !== "ENOENT") console.error("Error deleting file:", err.message);
    return false;
  }
};

// Deletes a folder below uploads, for example removeUploadFolder("videos", courseId).
export const removeUploadFolder = async (...segments) => {
  try {
    await fs.promises.rm(path.join(uploadsDir, ...segments.map(String)), { recursive: true, force: true });
  } catch (err) {
    console.error("Error deleting folder:", err.message);
  }
};

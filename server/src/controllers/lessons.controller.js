import path from "path";
import { pool } from "../config/db.js";
import { canAccessContent, canManageContent, isEnrolled } from "../utils/access.js";
import {
  getProgressPercentage,
  lockEnrollment,
  recalculateProgress,
  recordLessonViews
} from "../utils/courseProgress.js";
import {
  LESSON_COLUMNS,
  loadCourseLessons,
  parseDocuments,
  presentDocuments,
  presentLessons
} from "../utils/curriculum.js";
import { deleteFile } from "../utils/fileUpload.js";
import { deleteDocumentFile, deleteLessonFiles, deleteLessonVideoFile } from "../utils/lessonFiles.js";
import { withTransaction } from "../utils/transaction.js";
import { badRequest, parseInteger, parseText, parseUrl, readField } from "../utils/validate.js";
import { parseYouTubeUrl } from "../utils/youtube.js";

const CONTENT_TYPES = {
  pdf: "PDF",
  document: "PDF",
  documents: "PDF",
  video: "Video",
  lecture: "Video",
  text: "Text",
  reading: "Text",
  interactive: "Text",
  assignment: "Text"
};

const LESSON_TYPES = {
  video: "Video",
  lecture: "Video",
  text: "Reading",
  reading: "Reading",
  interactive: "Interactive"
};

const lookup = (map, value) => map[String(value || "").trim().toLowerCase()];

// ==================== ACCESS ====================

// Loads the lesson named in the URL into req.lesson, provided it belongs to the parent section or course.
export async function loadLesson(req, res, next) {
  try {
    const { lessonId, sectionId = null, courseId = null } = req.params;
    const [rows] = await pool.query(
      `SELECT ${LESSON_COLUMNS}, s.CourseID
       FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
       WHERE l.LessonID = ? AND (? IS NULL OR s.SectionID = ?) AND (? IS NULL OR s.CourseID = ?)`,
      [lessonId, sectionId, sectionId, courseId, courseId]
    );
    if (!rows.length) return res.status(404).json({ message: "Lesson not found" });
    req.lesson = rows[0];
    next();
  } catch (e) {
    next(e);
  }
}

// Finds the course the lesson collection belongs to: /courses/:courseId/lessons or /sections/:sectionId/lessons.
export async function loadLessonParent(req, res, next) {
  try {
    const { courseId } = req.params;
    const sectionId = req.params.sectionId ?? req.body?.SectionID ?? req.body?.sectionId;
    const [rows] = sectionId
      ? await pool.query("SELECT CourseID, SectionID FROM Section WHERE SectionID = ? AND (? IS NULL OR CourseID = ?)", [
          parseInteger(sectionId, "Section", { min: 1 }),
          courseId ?? null,
          courseId ?? null
        ])
      : await pool.query("SELECT CourseID FROM Course WHERE CourseID = ?", [courseId]);
    if (!rows.length) return res.status(404).json({ message: sectionId ? "Section not found" : "Course not found" });
    req.lessonParent = rows[0];
    next();
  } catch (e) {
    next(e);
  }
}

const courseOf = (req) => (req.lesson || req.lessonParent).CourseID;

const allowWhen = (check, message) => async (req, res, next) => {
  try {
    if (await check(req.user, courseOf(req))) return next();
    res.status(403).json({ message });
  } catch (e) {
    next(e);
  }
};

export const requireContentAccess = allowWhen(canAccessContent, "Enroll in this course to view its lessons");
export const requireEnrollment = allowWhen((user, courseId) => isEnrolled(user.studentId, courseId), "Not enrolled in this course");
export const requireOwnerOrAdmin = allowWhen(canManageContent, "You do not own this course");

// To everyone else a hidden lesson looks like a missing one.
export async function requireVisibleLesson(req, res, next) {
  try {
    if (!req.lesson.HiddenBy || (await canManageContent(req.user, req.lesson.CourseID))) return next();
    res.status(404).json({ message: "Lesson not found" });
  } catch (e) {
    next(e);
  }
}

// ==================== LESSONS ====================

export async function getLessons(req, res, next) {
  try {
    const { CourseID, SectionID } = req.lessonParent;
    const includeHidden = await canManageContent(req.user, CourseID);
    res.json(await loadCourseLessons(CourseID, { sectionId: SectionID, studentId: req.user.studentId, includeHidden }));
  } catch (e) {
    next(e);
  }
}

const loadNotes = async (studentId, lessonId) => {
  const [notes] = await pool.query(
    `SELECT NoteID, Content, VideoTimestamp, CreatedAt, UpdatedAt FROM StudentNotes
     WHERE StudentID = ? AND LessonID = ? ORDER BY CreatedAt DESC, NoteID DESC`,
    [studentId, lessonId]
  );
  return notes;
};

export async function getLessonById(req, res, next) {
  try {
    const { studentId } = req.user;
    const [lesson] = await presentLessons([req.lesson], studentId);
    if (studentId) lesson.studentNotes = await loadNotes(studentId, lesson.LessonID);
    res.json(lesson);
  } catch (e) {
    next(e);
  }
}

// Returns only the columns present in the body, so updates leave everything else untouched.
const readLessonFields = (body) => {
  const youTubeURL = parseYouTubeUrl(readField(body, "YouTubeURL"));
  const contentURL = youTubeURL || parseUrl(readField(body, "ContentURL"), "Content URL");
  const videoURL = youTubeURL || parseUrl(readField(body, "VideoURL"), "Video URL");
  const contentType = readField(body, "ContentType");
  const lessonType = readField(body, "LessonType");
  const notes = readField(body, "Notes");
  const duration = readField(body, "VideoDuration");

  const fields = {
    ContentType: contentType === undefined ? undefined : lookup(CONTENT_TYPES, contentType),
    // Players read ContentURL, so a video link sent on its own fills both columns.
    ContentURL: contentURL || (videoURL === undefined ? contentURL : videoURL),
    VideoURL: videoURL,
    VideoDuration: parseInteger(duration === undefined ? body?.duration : duration, "Video duration"),
    Notes: parseText(notes === undefined ? readField(body, "Content") : notes, "Lesson content"),
    LessonType: lessonType === undefined ? undefined : lookup(LESSON_TYPES, lessonType) || "Mixed",
    PositionOrder: parseInteger(readField(body, "PositionOrder"), "Position", { min: 1 }) || undefined
  };
  if (youTubeURL) fields.ContentType = "Video";
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
};

export async function createLesson(req, res, next) {
  try {
    const { CourseID, SectionID } = req.lessonParent;
    if (!SectionID) throw badRequest("Section ID is required");

    const title = parseText(readField(req.body, "Title") ?? null, "Lesson title", { max: 150, required: true });
    const fields = readLessonFields(req.body);

    const lessonId = await withTransaction(async (connection) => {
      if (!fields.PositionOrder) {
        const [rows] = await connection.query(
          "SELECT COALESCE(MAX(PositionOrder), 0) + 1 AS NextPosition FROM Lesson WHERE SectionID = ?",
          [SectionID]
        );
        fields.PositionOrder = rows[0].NextPosition;
      }
      const [result] = await connection.query("INSERT INTO Lesson SET ?", [
        {
          ContentType: fields.ContentURL ? "Video" : "Text",
          LessonType: "Mixed",
          ...fields,
          Title: title,
          SectionID,
          AddedByAdminID: req.user.adminId ?? null
        }
      ]);
      await recalculateProgress(connection, CourseID);
      return result.insertId;
    });

    res.status(201).json({ lessonId, LessonID: lessonId, message: "Lesson created successfully" });
  } catch (e) {
    next(e);
  }
}

export async function updateLesson(req, res, next) {
  try {
    const { lesson } = req;
    const title = parseText(readField(req.body, "Title"), "Lesson title", { max: 150, required: true });
    const fields = { ...readLessonFields(req.body), ...(title !== undefined && { Title: title }) };
    if (!Object.keys(fields).length) throw badRequest("No lesson fields to update");

    // When both columns hold the same link, replacing one must not leave the old video in the other.
    if (fields.ContentURL !== undefined && fields.VideoURL === undefined && lesson.VideoURL === lesson.ContentURL) {
      fields.VideoURL = fields.ContentURL;
    }

    await pool.query("UPDATE Lesson SET ? WHERE LessonID = ?", [fields, lesson.LessonID]);

    const current = { ...lesson, ...fields };
    const inUse = [current.ContentURL, current.VideoURL];
    new Set([lesson.ContentURL, lesson.VideoURL]).forEach((url) => {
      if (url && !inUse.includes(url)) deleteLessonVideoFile(lesson, url);
    });
    res.json({ ok: true, message: "Lesson updated successfully" });
  } catch (e) {
    next(e);
  }
}

export async function setLessonVisibility(req, res, next) {
  try {
    const { LessonID, CourseID } = req.lesson;
    const hidden = req.body?.hidden;
    if (typeof hidden !== "boolean") throw badRequest("hidden must be true or false");
    const role = req.user.adminId ? "Admin" : "Teacher";

    const hiddenBy = await withTransaction(async (connection) => {
      const [rows] = await connection.query("SELECT HiddenBy FROM Lesson WHERE LessonID = ? FOR UPDATE", [LessonID]);
      if (!rows.length) throw Object.assign(new Error("Lesson not found"), { status: 404 });
      const current = rows[0].HiddenBy;
      if (!hidden && current === "Admin" && role !== "Admin") {
        throw Object.assign(new Error("An admin hid this lesson, so only an admin can show it again"), { status: 403 });
      }

      // A teacher hiding a lesson again must not lift the admin's lock.
      const next = hidden ? (current === "Admin" ? current : role) : null;
      if (next === current) return current;
      await connection.query("UPDATE Lesson SET HiddenBy = ? WHERE LessonID = ?", [next, LessonID]);
      await recalculateProgress(connection, CourseID);
      return next;
    });

    res.json({
      ok: true,
      LessonID,
      HiddenBy: hiddenBy,
      message: hidden ? "Lesson hidden from students" : "Lesson is visible to students"
    });
  } catch (e) {
    next(e);
  }
}

export async function deleteLesson(req, res, next) {
  try {
    const { lesson } = req;
    await withTransaction(async (connection) => {
      await connection.query("UPDATE ActivityLog SET LessonID = NULL WHERE LessonID = ?", [lesson.LessonID]);
      await connection.query("DELETE FROM Lesson WHERE LessonID = ?", [lesson.LessonID]);
      await recalculateProgress(connection, lesson.CourseID);
    });
    await deleteLessonFiles(lesson);
    res.json({ ok: true, message: "Lesson deleted successfully" });
  } catch (e) {
    next(e);
  }
}

export async function getLessonViews(req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT COUNT(*) AS ViewCount FROM ActivityLog WHERE ActivityType = 'LessonView' AND LessonID = ?",
      [req.lesson.LessonID]
    );
    res.json(rows[0]);
  } catch (e) {
    next(e);
  }
}

// ==================== PROGRESS ====================

export async function updateLessonProgress(req, res, next) {
  try {
    const { LessonID, CourseID } = req.lesson;
    const { studentId } = req.user;
    const completed = readField(req.body, "Completed") ?? null;
    if (completed !== null && ![true, false, 0, 1].includes(completed)) throw badRequest("Completed must be true or false");
    const lastPosition = parseInteger(readField(req.body, "LastPosition"), "Last position") ?? null;
    const timeSpent = parseInteger(readField(req.body, "TimeSpent"), "Time spent") ?? 0;

    const progress = await withTransaction(async (connection) => {
      await lockEnrollment(connection, studentId, CourseID);
      await connection.query("INSERT IGNORE INTO LessonProgress (StudentID, LessonID) VALUES (?, ?)", [studentId, LessonID]);
      // MySQL assigns left to right, so CompletedAt sees the new value of Completed. TimeSpent is an increment.
      await connection.query(
        `UPDATE LessonProgress
         SET Completed = COALESCE(?, Completed),
             LastPosition = COALESCE(?, LastPosition),
             TimeSpent = COALESCE(TimeSpent, 0) + ?,
             CompletedAt = IF(Completed, COALESCE(CompletedAt, NOW()), NULL)
         WHERE StudentID = ? AND LessonID = ?`,
        [completed, lastPosition, timeSpent, studentId, LessonID]
      );
      await recalculateProgress(connection, CourseID, { studentId, reopen: completed === false || completed === 0 });
      await recordLessonViews(connection, studentId, CourseID, [LessonID]);
      return getProgressPercentage(connection, studentId, CourseID);
    });

    res.json({ ok: true, ProgressPercentage: progress, message: "Progress updated successfully" });
  } catch (e) {
    next(e);
  }
}

// ==================== STUDENT NOTES ====================

export async function getStudentNotes(req, res, next) {
  try {
    res.json(await loadNotes(req.user.studentId, req.lesson.LessonID));
  } catch (e) {
    next(e);
  }
}

export async function saveStudentNote(req, res, next) {
  try {
    const content = parseText(readField(req.body, "Content") ?? null, "Note content", { required: true });
    const timestamp = parseInteger(readField(req.body, "VideoTimestamp"), "Video timestamp") ?? null;
    const [result] = await pool.query(
      "INSERT INTO StudentNotes (StudentID, LessonID, Content, VideoTimestamp) VALUES (?, ?, ?, ?)",
      [req.user.studentId, req.lesson.LessonID, content, timestamp]
    );
    res.status(201).json({ NoteID: result.insertId, message: "Note saved successfully" });
  } catch (e) {
    next(e);
  }
}

export async function updateStudentNote(req, res, next) {
  try {
    const content = parseText(readField(req.body, "Content") ?? null, "Note content", { required: true });
    const [result] = await pool.query(
      "UPDATE StudentNotes SET Content = ? WHERE NoteID = ? AND LessonID = ? AND StudentID = ?",
      [content, req.params.noteId, req.lesson.LessonID, req.user.studentId]
    );
    if (!result.affectedRows) return res.status(404).json({ message: "Note not found" });
    res.json({ ok: true, message: "Note updated successfully" });
  } catch (e) {
    next(e);
  }
}

export async function deleteStudentNote(req, res, next) {
  try {
    const [result] = await pool.query("DELETE FROM StudentNotes WHERE NoteID = ? AND LessonID = ? AND StudentID = ?", [
      req.params.noteId,
      req.lesson.LessonID,
      req.user.studentId
    ]);
    if (!result.affectedRows) return res.status(404).json({ message: "Note not found" });
    res.json({ ok: true, message: "Note deleted successfully" });
  } catch (e) {
    next(e);
  }
}

// ==================== VIDEOS ====================

const videoUrls = (lesson) => [...new Set([lesson.ContentURL, lesson.VideoURL])].filter((url) => url?.includes("/uploads/videos/"));

const presentVideo = (url) => {
  const name = path.posix.basename(url);
  return { videoId: name, fileName: name, fileURL: url };
};

export function getLessonVideos(req, res) {
  res.json(videoUrls(req.lesson).map(presentVideo));
}

export async function uploadLessonVideo(req, res, next) {
  try {
    if (!req.file) throw badRequest("No video file uploaded");
    const { lesson } = req;
    const fileURL = `/uploads/videos/${lesson.CourseID}/${lesson.LessonID}/${req.file.filename}`;

    await pool.query("UPDATE Lesson SET ContentURL = ?, VideoURL = ?, ContentType = 'Video' WHERE LessonID = ?", [
      fileURL,
      fileURL,
      lesson.LessonID
    ]);
    videoUrls(lesson).forEach((url) => deleteLessonVideoFile(lesson, url));

    res.status(201).json({
      message: "Video uploaded successfully",
      ...presentVideo(fileURL),
      fileName: req.file.originalname,
      fileSize: req.file.size,
      ContentURL: fileURL,
      VideoURL: fileURL,
      uploadedAt: new Date().toISOString()
    });
  } catch (e) {
    deleteFile(req.file?.path);
    next(e);
  }
}

export async function deleteVideo(req, res, next) {
  try {
    const { lesson } = req;
    const removed = videoUrls(lesson).filter((url) => path.posix.basename(url) === req.params.videoId);
    if (!removed.length) return res.status(404).json({ message: "Video not found" });

    await pool.query(
      `UPDATE Lesson SET ContentURL = IF(ContentURL IN (?), NULL, ContentURL), VideoURL = IF(VideoURL IN (?), NULL, VideoURL)
       WHERE LessonID = ?`,
      [removed, removed, lesson.LessonID]
    );
    removed.forEach((url) => deleteLessonVideoFile(lesson, url));
    res.json({ ok: true, message: "Video deleted successfully" });
  } catch (e) {
    next(e);
  }
}

// ==================== DOCUMENTS ====================

// Applies change(documents) under a row lock, so simultaneous uploads do not overwrite each other's entry.
const changeDocuments = (lessonId, change) =>
  withTransaction(async (connection) => {
    const [rows] = await connection.query("SELECT ResourceFiles FROM Lesson WHERE LessonID = ? FOR UPDATE", [lessonId]);
    const documents = change(parseDocuments(rows[0]?.ResourceFiles));
    await connection.query("UPDATE Lesson SET ResourceFiles = ? WHERE LessonID = ?", [JSON.stringify(documents), lessonId]);
  });

export function getLessonDocuments(req, res) {
  res.json(presentDocuments(req.lesson.ResourceFiles));
}

export async function uploadLessonDocument(req, res, next) {
  try {
    if (!req.file) throw badRequest("No document file uploaded");
    const { LessonID, CourseID } = req.lesson;
    const document = {
      docId: req.file.filename,
      fileName: req.file.originalname,
      fileURL: `/uploads/documents/${CourseID}/${req.file.filename}`
    };
    const uploadedAt = new Date().toISOString();
    const stored = { ...document, uploadedAt, addedByAdminID: req.user.adminId };
    await changeDocuments(LessonID, (documents) => [...documents, stored]);
    res.status(201).json({
      message: "Document uploaded successfully",
      ...document,
      fileSize: req.file.size,
      uploadedAt
    });
  } catch (e) {
    deleteFile(req.file?.path);
    next(e);
  }
}

const findDocument = (documents, docId) => {
  const document = documents.find((item) => item.docId === docId);
  if (!document) throw Object.assign(new Error("Document not found"), { status: 404 });
  return document;
};

// Slashes, control characters and text-direction marks would make the shown name misleading.
const UNSAFE_NAME = /[\\/\p{Cc}\u202a-\u202e\u2066-\u2069]/u;

const withExtensionOf = (name, { fileName, fileURL }) => {
  const extension = path.posix.extname(fileName) || path.posix.extname(fileURL);
  const typed = extension && name.toLowerCase().endsWith(extension.toLowerCase());
  const base = (typed ? name.slice(0, -extension.length) : name).trim();
  if (!base) throw badRequest("File name is required");
  return base + extension;
};

export async function renameDocument(req, res, next) {
  try {
    const name = parseText(readField(req.body, "FileName") ?? null, "File name", { max: 200, required: true });
    if (UNSAFE_NAME.test(name)) throw badRequest("File name contains characters that are not allowed");

    let renamed;
    await changeDocuments(req.lesson.LessonID, (documents) => {
      const document = findDocument(documents, req.params.docId);
      renamed = { ...document, fileName: withExtensionOf(name, document) };
      return documents.map((item) => (item === document ? renamed : item));
    });
    const { docId, fileName, fileURL } = renamed;
    res.json({ ok: true, docId, fileName, fileURL, message: "Document renamed successfully" });
  } catch (e) {
    next(e);
  }
}

export async function deleteDocument(req, res, next) {
  try {
    const { lesson } = req;
    let removed;
    await changeDocuments(lesson.LessonID, (documents) => {
      removed = findDocument(documents, req.params.docId);
      return documents.filter((document) => document !== removed);
    });
    deleteDocumentFile(lesson, removed.fileURL);
    res.json({ ok: true, message: "Document deleted successfully" });
  } catch (e) {
    next(e);
  }
}

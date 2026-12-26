import path from "path";
import { pool } from "../config/db.js";

export const LESSON_COLUMNS = `l.LessonID, l.SectionID, s.Title AS SectionTitle, l.Title, l.ContentType, l.ContentURL,
  l.Notes AS Content, l.VideoURL, l.VideoDuration, l.LessonType, l.PositionOrder, l.CreatedAt, l.HiddenBy, l.ResourceFiles`;

const OUTLINE_FIELDS = ["LessonID", "SectionID", "Title", "ContentType", "LessonType", "VideoDuration", "PositionOrder", "HiddenBy"];

export const parseJsonList = (value) => {
  if (Array.isArray(value)) return value;
  if (typeof value !== "string") return [];
  try {
    const parsed = JSON.parse(value);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
};

export const parseDocuments = (resourceFiles) =>
  parseJsonList(resourceFiles)
    .map((item) => {
      const fileURL = typeof item === "string" ? item : item?.fileURL;
      if (!fileURL) return null;
      const name = path.posix.basename(fileURL);
      const { uploadedAt, addedByAdminID } = item;
      return { docId: item.docId || name, fileName: item.fileName || name, fileURL, uploadedAt, addedByAdminID };
    })
    .filter(Boolean);

// The documents of a lesson as sent to clients.
export const presentDocuments = (resourceFiles) =>
  parseDocuments(resourceFiles).map(({ docId, fileName, fileURL }) => ({ docId, fileName, fileURL }));

const attachProgress = async (lessons, studentId) => {
  if (!studentId || !lessons.length) return lessons;
  const [rows] = await pool.query(
    "SELECT LessonID, Completed, LastPosition, TimeSpent FROM LessonProgress WHERE StudentID = ? AND LessonID IN (?)",
    [studentId, lessons.map((lesson) => lesson.LessonID)]
  );
  const byLesson = new Map(rows.map(({ LessonID, Completed, ...rest }) => [LessonID, { Completed: !!Completed, ...rest }]));
  return lessons.map((lesson) => ({
    ...lesson,
    progress: byLesson.get(lesson.LessonID) || { Completed: false, LastPosition: 0, TimeSpent: 0 }
  }));
};

export const presentLessons = (rows, studentId) =>
  attachProgress(
    rows.map(({ ResourceFiles, ...lesson }) => ({ ...lesson, documents: presentDocuments(ResourceFiles) })),
    studentId
  );

// Hidden lessons are left out unless includeHidden is set, which is only for those who manage the course.
export async function loadCourseLessons(courseId, { sectionId = null, studentId = null, includeHidden = false } = {}) {
  const [rows] = await pool.query(
    `SELECT ${LESSON_COLUMNS}
     FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
     WHERE s.CourseID = ? AND (? IS NULL OR s.SectionID = ?) ${includeHidden ? "" : "AND l.HiddenBy IS NULL"}
     ORDER BY s.PositionOrder, s.SectionID, l.PositionOrder, l.LessonID`,
    [courseId, sectionId, sectionId]
  );
  return presentLessons(rows, studentId);
}

// Sections with nested lessons. Without fullAccess lessons carry only their outline.
export async function loadSections(courseId, { fullAccess, includeHidden = false, studentId = null }) {
  const [[sections], lessons] = await Promise.all([
    pool.query("SELECT * FROM Section WHERE CourseID = ? ORDER BY PositionOrder, SectionID", [courseId]),
    loadCourseLessons(courseId, { studentId: fullAccess ? studentId : null, includeHidden })
  ]);

  const bySection = new Map(sections.map((section) => [section.SectionID, []]));
  for (const lesson of lessons) {
    bySection.get(lesson.SectionID)?.push(
      fullAccess ? lesson : Object.fromEntries(OUTLINE_FIELDS.map((field) => [field, lesson[field]]))
    );
  }

  return sections.map((section) => {
    const own = bySection.get(section.SectionID);
    return {
      ...section,
      LessonCount: own.length,
      VideoCount: own.filter((lesson) => lesson.ContentType === "Video").length,
      PDFCount: own.filter((lesson) => lesson.ContentType === "PDF").length,
      CompletedLessons: own.filter((lesson) => lesson.progress?.Completed).length,
      lessons: own
    };
  });
}

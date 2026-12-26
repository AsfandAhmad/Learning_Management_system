import { pool } from "../config/db.js";
import { badRequest, likePattern, parseChoice, parseInteger, queryText } from "./validate.js";

const SOURCES = ["Reading", "YouTube link", "Uploaded video", "Document", "Other link"];
const MEDIA_SOURCES = SOURCES.filter((source) => source !== "Reading");
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 100;

// Written without "?", which the driver would take for a placeholder.
const UPLOAD = "^(|https{0,1}://[^/]+)/uploads";
const YOUTUBE = "^https{0,1}://((|www[.]|m[.]|music[.])youtube[.]com|(|www[.])youtube-nocookie[.]com|youtu[.]be)/";

const LESSON_URL = "COALESCE(NULLIF(l.ContentURL, ''), NULLIF(l.VideoURL, ''))";
const DOCUMENT_URL = "COALESCE(item.fileURL, item.link)";
const DOCUMENT_NAME = `COALESCE(item.fileName, SUBSTRING_INDEX(${DOCUMENT_URL}, '/', -1))`;
const DOCUMENT_DATE = "STR_TO_DATE(LEFT(item.uploadedAt, 19), '%Y-%m-%dT%H:%i:%s')";

const SOURCE = `CASE
  WHEN item.position > 1 THEN 'Document'
  WHEN ${LESSON_URL} IS NULL THEN 'Reading'
  WHEN REGEXP_LIKE(${LESSON_URL}, '${UPLOAD}/videos/', 'i') THEN 'Uploaded video'
  WHEN REGEXP_LIKE(${LESSON_URL}, '${UPLOAD}/documents/', 'i') THEN 'Document'
  WHEN REGEXP_LIKE(${LESSON_URL}, '${YOUTUBE}', 'i') THEN 'YouTube link'
  ELSE 'Other link' END`;

// One row for the lesson itself (the leading null, position 1) and one for each attached document.
// Older documents are stored as a plain link instead of an object.
const ITEMS = `Lesson l
  JOIN Section s ON l.SectionID = s.SectionID
  JOIN Course c ON s.CourseID = c.CourseID
  JOIN Teacher t ON c.TeacherID = t.TeacherID
  JOIN JSON_TABLE(
    IF(JSON_TYPE(l.ResourceFiles) = 'ARRAY', JSON_MERGE_PRESERVE('[null]', l.ResourceFiles), '[null]'),
    '$[*]' COLUMNS (
      position FOR ORDINALITY,
      link VARCHAR(500) PATH '$',
      docId VARCHAR(255) PATH '$.docId',
      fileName VARCHAR(255) PATH '$.fileName',
      fileURL VARCHAR(500) PATH '$.fileURL',
      uploadedAt VARCHAR(30) PATH '$.uploadedAt',
      addedByAdminID INT PATH '$.addedByAdminID'
    )
  ) item ON item.position = 1 OR ${DOCUMENT_URL} IS NOT NULL
  LEFT JOIN Admin a ON a.AdminID = IF(item.position = 1, l.AddedByAdminID, item.addedByAdminID)`;

const presentItem = ({ LessonURL, DocumentURL, DocumentName, IsDocument, StoredDocID, ...row }) => {
  const docId = IsDocument ? StoredDocID || DocumentURL.split("/").pop() : null;
  return {
    Key: IsDocument ? `document-${row.LessonID}-${docId}` : `lesson-${row.LessonID}`,
    Kind: IsDocument ? "document" : "lesson",
    ...row,
    AddedBy: row.AddedBy || row.TeacherName,
    URL: IsDocument ? DocumentURL : LessonURL,
    DocID: docId,
    FileName: IsDocument ? DocumentName : null
  };
};

const readPaging = (query) => {
  const page = parseInteger(query.page, "Page", { min: 1 }) || 1;
  const limit = parseInteger(query.limit, "Limit", { min: 1 }) || DEFAULT_LIMIT;
  return { page, limit: Math.min(limit, MAX_LIMIT) };
};

// Lists lessons and their documents, newest first. With a teacherId: the videos, links and documents of that teacher.
export async function listContent(query, { teacherId = null } = {}) {
  const { page, limit } = readPaging(query);
  if (query.source && typeof query.source !== "string") throw badRequest("Source must be text");
  const source = parseChoice(query.source, "Source", teacherId ? MEDIA_SOURCES : SOURCES);
  const search = queryText(query.search);

  const conditions = [];
  const values = [];
  if (teacherId) {
    conditions.push("c.TeacherID = ?", `${SOURCE} <> 'Reading'`);
    values.push(teacherId);
  }
  if (source) {
    conditions.push(`${SOURCE} = ?`);
    values.push(source);
  }
  if (search) {
    const columns = ["l.Title", "s.Title", "c.Title", DOCUMENT_NAME];
    // In a teacher's own list their name would match everything.
    if (!teacherId) columns.push("t.FullName", "a.FullName");
    conditions.push(`(${columns.map((column) => `${column} LIKE ?`).join(" OR ")})`);
    values.push(...columns.map(() => likePattern(search)));
  }
  const where = conditions.length ? `WHERE ${conditions.join(" AND ")}` : "";

  const [[[{ total }]], [rows]] = await Promise.all([
    pool.query(`SELECT COUNT(*) AS total FROM ${ITEMS} ${where}`, values),
    pool.query(
      `SELECT l.LessonID, l.Title AS LessonTitle, s.SectionID, s.Title AS SectionTitle, c.CourseID, c.Title AS CourseTitle,
              t.FullName AS TeacherName, a.FullName AS AddedBy, ${SOURCE} AS Source, l.HiddenBy,
              COALESCE(${DOCUMENT_DATE}, l.CreatedAt) AS CreatedAt,
              ${LESSON_URL} AS LessonURL, item.position > 1 AS IsDocument, item.docId AS StoredDocID,
              ${DOCUMENT_URL} AS DocumentURL, ${DOCUMENT_NAME} AS DocumentName
       FROM ${ITEMS} ${where}
       ORDER BY CreatedAt DESC, l.LessonID DESC, item.position
       LIMIT ? OFFSET ?`,
      [...values, limit, (page - 1) * limit]
    )
  ]);
  return { items: rows.map(presentItem), total, page, limit };
}

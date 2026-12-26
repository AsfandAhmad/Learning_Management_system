import path from "path";
import { pool } from "../config/db.js";
import { canAccessContent, canManageContent, isEnrolled, ownsCourse } from "../utils/access.js";
import { loadSections, parseJsonList } from "../utils/curriculum.js";
import { deleteFile, removeUploadFolder, resolveUpload, uploadsDir } from "../utils/fileUpload.js";
import { withTransaction } from "../utils/transaction.js";
import {
  badRequest,
  likePattern,
  parseChoice,
  parseInteger,
  parseText,
  parseUrl,
  queryText,
  readField
} from "../utils/validate.js";

const LEVELS = ["Beginner", "Intermediate", "Advanced"];
const TEACHER_STATUSES = ["Draft", "Published"];

const countLessons = (condition = "TRUE") =>
  `(SELECT COUNT(*) FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
    WHERE s.CourseID = c.CourseID AND ${condition}) AS LessonCount`;
const LESSON_COUNT = countLessons("l.HiddenBy IS NULL");
const LESSON_COUNT_WITH_HIDDEN = countLessons();
const SECTION_COUNT = `(SELECT COUNT(*) FROM Section WHERE CourseID = c.CourseID) AS SectionCount`;
const STUDENT_COUNT = `(SELECT COUNT(*) FROM Enrollment WHERE CourseID = c.CourseID) AS StudentCount`;

// Students keep a course they joined when its teacher unpublishes it.
const canSeeCourse = async (user, course) =>
  course.Status === "Published" || canAccessContent(user, course.CourseID);

export async function loadVisibleCourse(req, res, next) {
  try {
    const [rows] = await pool.query(
      "SELECT CourseID, TeacherID, Title, Description, Status FROM Course WHERE CourseID = ?",
      [req.params.courseId]
    );
    if (!rows.length || !(await canSeeCourse(req.user, rows[0]))) {
      return res.status(404).json({ message: "Course not found" });
    }
    req.course = rows[0];
    next();
  } catch (e) {
    next(e);
  }
}

const requireCourse = (isAllowed) => async (req, res, next) => {
  try {
    const { courseId } = req.params;
    const [rows] = await pool.query("SELECT 1 FROM Course WHERE CourseID = ?", [courseId]);
    if (!rows.length) return res.status(404).json({ message: "Course not found" });
    if (await isAllowed(req.user, courseId)) return next();
    res.status(403).json({ message: "You do not own this course" });
  } catch (e) {
    next(e);
  }
};

export const requireCourseOwner = requireCourse((user, courseId) => ownsCourse(user.teacherId, courseId));
export const requireCourseEditor = requireCourse(canManageContent);

export async function listCourses(req, res, next) {
  try {
    const search = queryText(req.query.search);
    const category = queryText(req.query.category);
    const level = parseChoice(queryText(req.query.level), "Level", LEVELS);
    const studentId = req.user?.studentId;

    const conditions = ["c.Status = 'Published'"];
    const filters = [];
    if (search) {
      const pattern = likePattern(search);
      conditions.push("(c.Title LIKE ? OR c.Description LIKE ? OR t.FullName LIKE ?)");
      filters.push(pattern, pattern, pattern);
    }
    if (category) {
      conditions.push("c.Category = ?");
      filters.push(category);
    }
    if (level) {
      conditions.push("c.Level = ?");
      filters.push(level);
    }

    const [courses] = await pool.query(
      `SELECT c.CourseID, c.Title, c.Description, c.Category, c.Level, c.ThumbnailURL, c.CreatedAt, c.Status,
              c.EstimatedHours, t.FullName AS TeacherName, t.TeacherID,
              ${STUDENT_COUNT}, ${SECTION_COUNT}, ${LESSON_COUNT}
              ${studentId ? ", EXISTS(SELECT 1 FROM Enrollment e WHERE e.CourseID = c.CourseID AND e.StudentID = ?) AS IsEnrolled" : ""}
       FROM Course c
       JOIN Teacher t ON c.TeacherID = t.TeacherID
       WHERE ${conditions.join(" AND ")}
       ORDER BY c.CreatedAt DESC, c.CourseID DESC`,
      studentId ? [studentId, ...filters] : filters
    );
    res.json(courses);
  } catch (e) {
    next(e);
  }
}

// These tables come from an optional migration that some databases do not have.
const queryOptionalTable = async (sql, params) => {
  try {
    const [rows] = await pool.query(sql, params);
    return rows;
  } catch (e) {
    if (e.code === "ER_NO_SUCH_TABLE") return [];
    throw e;
  }
};

export async function getCourseById(req, res, next) {
  try {
    const { courseId } = req.params;
    const { studentId, teacherId } = req.user || {};
    const includeHidden = await canManageContent(req.user, courseId);
    const fullAccess = includeHidden || (await isEnrolled(studentId, courseId));

    const [[rows], sections, prerequisites, outcomes, resources] = await Promise.all([
      pool.query(
        `SELECT c.*, t.FullName AS TeacherName, t.Email AS TeacherEmail, t.Qualification, t.Bio AS TeacherBio,
                ${STUDENT_COUNT}, ${includeHidden ? LESSON_COUNT_WITH_HIDDEN : LESSON_COUNT},
                (e.EnrollmentID IS NOT NULL) AS IsEnrolled,
                e.EnrollmentID, e.ProgressPercentage, e.Status AS EnrollmentStatus
         FROM Course c
         JOIN Teacher t ON c.TeacherID = t.TeacherID
         LEFT JOIN Enrollment e ON e.CourseID = c.CourseID AND e.StudentID = ?
         WHERE c.CourseID = ?`,
        [studentId ?? null, courseId]
      ),
      loadSections(courseId, { fullAccess, includeHidden, studentId }),
      queryOptionalTable(
        `SELECT c.CourseID, c.Title, c.ThumbnailURL
         FROM CoursePrerequisite cp JOIN Course c ON cp.PrerequisiteCourseID = c.CourseID
         WHERE cp.CourseID = ?`,
        [courseId]
      ),
      queryOptionalTable(
        "SELECT Description FROM CourseLearningOutcome WHERE CourseID = ? ORDER BY SortOrder, OutcomeID",
        [courseId]
      ),
      fullAccess
        ? queryOptionalTable(
            `SELECT ResourceID, Title, Description, FileURL, FileType, SortOrder
             FROM CourseResource WHERE CourseID = ? ORDER BY SortOrder, Title`,
            [courseId]
          )
        : []
    ]);
    if (!rows.length) return res.status(404).json({ message: "Course not found" });

    const { Prerequisites, LearningOutcomes, ...course } = rows[0];
    if (!fullAccess) delete course.TeacherEmail;
    const learningOutcomesList = parseJsonList(LearningOutcomes);
    res.json({
      ...course,
      IsInstructor: teacherId === course.TeacherID ? 1 : 0,
      prerequisites,
      learningOutcomes: LearningOutcomes ? learningOutcomesList : outcomes.map((outcome) => outcome.Description),
      resources,
      sections,
      prerequisitesList: parseJsonList(Prerequisites),
      learningOutcomesList
    });
  } catch (e) {
    next(e);
  }
}

const parseTextList = (value, label) => {
  if (value === undefined) return undefined;
  if (value === null) return JSON.stringify([]);
  if (!Array.isArray(value)) throw badRequest(`${label} must be a list`);
  return JSON.stringify(value.map((item) => String(item ?? "").trim()).filter(Boolean));
};

// Returns only the columns present in the body, so updates leave everything else untouched.
const readCourseFields = (body, { titleRequired }) => {
  const thumbnailURL = parseUrl(readField(body, "ThumbnailURL"), "Thumbnail URL");
  // Uploaded images are set by the upload endpoint, so a course can never claim another course's file.
  if (/\/uploads\//i.test(thumbnailURL || "")) throw badRequest("Upload the thumbnail instead of linking to it");
  const title = readField(body, "Title");
  const fields = {
    Title: parseText(titleRequired ? title ?? null : title, "Course title", { max: 150, required: true }),
    Description: parseText(readField(body, "Description"), "Description", { max: 10000 }),
    Category: parseText(readField(body, "Category"), "Category", { max: 50 }),
    Level: parseChoice(readField(body, "Level"), "Level", LEVELS),
    ThumbnailURL: thumbnailURL,
    Prerequisites: parseTextList(readField(body, "Prerequisites"), "Prerequisites"),
    LearningOutcomes: parseTextList(readField(body, "LearningOutcomes"), "Learning outcomes"),
    EstimatedHours: parseInteger(readField(body, "EstimatedHours"), "Estimated hours"),
    DifficultyLevel: parseChoice(readField(body, "DifficultyLevel"), "Difficulty level", LEVELS)
  };
  return Object.fromEntries(Object.entries(fields).filter(([, value]) => value !== undefined));
};

export async function createCourse(req, res, next) {
  try {
    const fields = readCourseFields(req.body, { titleRequired: true });
    const [result] = await pool.query("INSERT INTO Course SET ?", [
      { ...fields, TeacherID: req.user.teacherId, Status: "Draft" }
    ]);
    res.status(201).json({
      courseId: result.insertId,
      CourseID: result.insertId,
      message: "Course created successfully in Draft status"
    });
  } catch (e) {
    next(e);
  }
}

export async function updateCourse(req, res, next) {
  try {
    const { courseId } = req.params;
    const fields = readCourseFields(req.body, { titleRequired: false });
    const status = parseChoice(readField(req.body, "Status"), "Status", TEACHER_STATUSES);
    if (status) fields.Status = status;
    if (!Object.keys(fields).length) throw badRequest("No course fields to update");

    if (status === "Published") {
      const [lessons] = await pool.query(
        `SELECT 1 FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
         WHERE s.CourseID = ? AND l.HiddenBy IS NULL LIMIT 1`,
        [courseId]
      );
      if (!lessons.length) throw badRequest("Add at least one visible lesson before publishing this course");
    }

    await pool.query("UPDATE Course SET ? WHERE CourseID = ?", [fields, courseId]);
    res.json({ ok: true, message: "Course updated successfully" });
  } catch (e) {
    next(e);
  }
}

const deleteThumbnail = async (url) => {
  const filePath = resolveUpload(url);
  if (!filePath || path.dirname(filePath) !== path.join(uploadsDir, "thumbnails")) return;
  const [inUse] = await pool.query("SELECT 1 FROM Course WHERE ThumbnailURL LIKE ? LIMIT 1", [
    `%/${path.basename(filePath)}`
  ]);
  if (!inUse.length) deleteFile(filePath);
};

export async function uploadCourseThumbnail(req, res, next) {
  try {
    if (!req.file) throw badRequest("No thumbnail uploaded");
    const { courseId } = req.params;
    const thumbnailURL = `/uploads/thumbnails/${req.file.filename}`;

    const [rows] = await pool.query("SELECT ThumbnailURL FROM Course WHERE CourseID = ?", [courseId]);
    await pool.query("UPDATE Course SET ThumbnailURL = ? WHERE CourseID = ?", [thumbnailURL, courseId]);
    await deleteThumbnail(rows[0]?.ThumbnailURL);

    res.json({ ThumbnailURL: thumbnailURL, message: "Thumbnail updated successfully" });
  } catch (e) {
    deleteFile(req.file?.path);
    next(e);
  }
}

export async function deleteCourse(req, res, next) {
  try {
    const { courseId } = req.params;

    const removed = await withTransaction(async (connection) => {
      // Enrolling needs a shared lock on this row, so nobody can enroll between the check and the delete.
      const [courses] = await connection.query(
        "SELECT ThumbnailURL FROM Course WHERE CourseID = ? FOR UPDATE",
        [courseId]
      );
      if (!courses.length) throw Object.assign(new Error("Course not found"), { status: 404 });

      const [enrolled] = await connection.query("SELECT 1 FROM Enrollment WHERE CourseID = ? LIMIT 1", [courseId]);
      if (enrolled.length) {
        throw Object.assign(new Error("Students are enrolled in this course, so it cannot be deleted"), { status: 409 });
      }

      const [assignments] = await connection.query("SELECT AssignmentID FROM Assignment WHERE CourseID = ?", [courseId]);
      const [questions] = await connection.query(
        `SELECT qq.QuestionID FROM QuizQuestions qq JOIN Quiz q ON qq.QuizID = q.QuizID
         GROUP BY qq.QuestionID HAVING MIN(q.CourseID) = ? AND MAX(q.CourseID) = ?`,
        [courseId, courseId]
      );

      await connection.query("DELETE FROM ActivityLog WHERE CourseID = ?", [courseId]);
      await connection.query(
        `UPDATE ActivityLog SET LessonID = NULL
         WHERE LessonID IN (SELECT l.LessonID FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID WHERE s.CourseID = ?)`,
        [courseId]
      );
      await connection.query(
        "DELETE sub FROM AssignmentSubmission sub JOIN Assignment a ON sub.AssignmentID = a.AssignmentID WHERE a.CourseID = ?",
        [courseId]
      );
      await connection.query("DELETE FROM Assignment WHERE CourseID = ?", [courseId]);
      await connection.query(
        "DELETE qa FROM QuizAttempt qa JOIN Quiz q ON qa.QuizID = q.QuizID WHERE q.CourseID = ?",
        [courseId]
      );
      await connection.query("DELETE FROM Quiz WHERE CourseID = ?", [courseId]);
      if (questions.length) {
        await connection.query("DELETE FROM Question WHERE QuestionID IN (?)", [questions.map((q) => q.QuestionID)]);
      }
      // Sections, lessons, their progress and notes, and reviews cascade.
      await connection.query("DELETE FROM Course WHERE CourseID = ?", [courseId]);

      return { thumbnail: courses[0].ThumbnailURL, assignmentIds: assignments.map((a) => a.AssignmentID) };
    });

    await deleteThumbnail(removed.thumbnail);
    await Promise.all([
      removeUploadFolder("videos", courseId),
      removeUploadFolder("documents", courseId),
      ...removed.assignmentIds.map((id) => removeUploadFolder("assignments", id))
    ]);
    res.json({ ok: true, message: "Course deleted successfully" });
  } catch (e) {
    next(e);
  }
}

export async function getTeacherCourses(req, res, next) {
  try {
    const [courses] = await pool.query(
      `SELECT c.CourseID, c.Title, c.Description, c.Category, c.Level, c.Status, c.ThumbnailURL, c.CreatedAt,
              ${STUDENT_COUNT}, ${SECTION_COUNT}, ${LESSON_COUNT_WITH_HIDDEN}
       FROM Course c
       WHERE c.TeacherID = ?
       ORDER BY c.CreatedAt DESC, c.CourseID DESC`,
      [req.user.teacherId]
    );
    res.json(courses);
  } catch (e) {
    next(e);
  }
}

export async function getStudentCourses(req, res, next) {
  try {
    const [courses] = await pool.query(
      `SELECT c.CourseID, c.Title, c.Description, c.Category, c.Level, c.ThumbnailURL,
              e.EnrollmentID, e.ProgressPercentage, e.Status AS EnrollmentStatus, e.EnrollDate,
              t.FullName AS TeacherName, ${SECTION_COUNT}, ${LESSON_COUNT}
       FROM Course c
       JOIN Enrollment e ON c.CourseID = e.CourseID
       JOIN Teacher t ON c.TeacherID = t.TeacherID
       WHERE e.StudentID = ?
       ORDER BY e.EnrollDate DESC`,
      [req.user.studentId]
    );
    res.json(courses);
  } catch (e) {
    next(e);
  }
}

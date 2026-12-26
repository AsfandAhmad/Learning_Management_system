import { pool } from "../config/db.js";
import { canManageContent, isEnrolled } from "../utils/access.js";
import {
  getProgressPercentage,
  lockEnrollment,
  recalculateProgress,
  recordLessonViews
} from "../utils/courseProgress.js";
import { loadSections } from "../utils/curriculum.js";
import { deleteLessonFiles } from "../utils/lessonFiles.js";
import { withTransaction } from "../utils/transaction.js";
import { badRequest, parseInteger, parseText, readField } from "../utils/validate.js";

const LESSON_ICONS = { Video: "🎥", PDF: "📄" };

export async function requireSectionInCourse(req, res, next) {
  try {
    const [rows] = await pool.query("SELECT 1 FROM Section WHERE SectionID = ? AND CourseID = ?", [
      req.params.sectionId,
      req.params.courseId
    ]);
    if (!rows.length) return res.status(404).json({ message: "Section not found" });
    next();
  } catch (e) {
    next(e);
  }
}

const loadVisibleSections = async (req) => {
  const { courseId } = req.params;
  const studentId = req.user?.studentId;
  const includeHidden = await canManageContent(req.user, courseId);
  const fullAccess = includeHidden || (await isEnrolled(studentId, courseId));
  return loadSections(courseId, { fullAccess, includeHidden, studentId });
};

export async function getSections(req, res, next) {
  try {
    res.json(await loadVisibleSections(req));
  } catch (e) {
    next(e);
  }
}

export async function getSectionById(req, res, next) {
  try {
    const sections = await loadVisibleSections(req);
    res.json(sections.find((section) => section.SectionID === Number(req.params.sectionId)));
  } catch (e) {
    next(e);
  }
}

export async function getCourseCurriculum(req, res, next) {
  try {
    const { CourseID, Title, Description } = req.course;
    const includeHidden = await canManageContent(req.user, CourseID);
    const sections = (await loadSections(CourseID, { fullAccess: false, includeHidden })).map((section) => ({
      SectionID: section.SectionID,
      Title: section.Title,
      PositionOrder: section.PositionOrder,
      LessonCount: section.LessonCount,
      lessons: section.lessons.map((lesson) => ({ ...lesson, icon: LESSON_ICONS[lesson.ContentType] || "📝" }))
    }));
    res.json({
      CourseID,
      Title,
      Description,
      sections,
      totalSections: sections.length,
      totalLessons: sections.reduce((total, section) => total + section.LessonCount, 0)
    });
  } catch (e) {
    next(e);
  }
}

export async function createSection(req, res, next) {
  try {
    const { courseId } = req.params;
    const title = parseText(readField(req.body, "Title") ?? null, "Section title", { max: 150, required: true });
    const description = parseText(readField(req.body, "Description"), "Description", { max: 10000 }) ?? null;
    let position = parseInteger(readField(req.body, "PositionOrder"), "Position", { min: 1 });

    if (!position) {
      const [rows] = await pool.query(
        "SELECT COALESCE(MAX(PositionOrder), 0) + 1 AS NextPosition FROM Section WHERE CourseID = ?",
        [courseId]
      );
      position = rows[0].NextPosition;
    }

    const [result] = await pool.query(
      "INSERT INTO Section (CourseID, Title, Description, PositionOrder) VALUES (?, ?, ?, ?)",
      [courseId, title, description, position]
    );
    res.status(201).json({
      sectionId: result.insertId,
      SectionID: result.insertId,
      CourseID: Number(courseId),
      Title: title,
      Description: description,
      PositionOrder: position,
      message: "Section created successfully"
    });
  } catch (e) {
    next(e);
  }
}

export async function updateSection(req, res, next) {
  try {
    const title = parseText(readField(req.body, "Title"), "Section title", { max: 150, required: true });
    const description = parseText(readField(req.body, "Description"), "Description", { max: 10000 });
    const position = parseInteger(readField(req.body, "PositionOrder"), "Position", { min: 1 });

    const fields = {
      ...(title !== undefined && { Title: title }),
      ...(description !== undefined && { Description: description }),
      ...(position && { PositionOrder: position })
    };
    if (!Object.keys(fields).length) throw badRequest("No section fields to update");

    await pool.query("UPDATE Section SET ? WHERE SectionID = ?", [fields, req.params.sectionId]);
    res.json({ ok: true, message: "Section updated successfully" });
  } catch (e) {
    next(e);
  }
}

export async function deleteSection(req, res, next) {
  try {
    const { courseId, sectionId } = req.params;

    const lessons = await withTransaction(async (connection) => {
      const [rows] = await connection.query("SELECT LessonID, ResourceFiles FROM Lesson WHERE SectionID = ?", [sectionId]);
      if (rows.length) {
        await connection.query("UPDATE ActivityLog SET LessonID = NULL WHERE LessonID IN (?)", [
          rows.map((lesson) => lesson.LessonID)
        ]);
      }
      // Assignments belong to the course and outlive the section.
      await connection.query("UPDATE Assignment SET SectionID = NULL WHERE SectionID = ?", [sectionId]);
      await connection.query("DELETE FROM Section WHERE SectionID = ?", [sectionId]);
      await recalculateProgress(connection, courseId);
      return rows;
    });

    await Promise.all(lessons.map((lesson) => deleteLessonFiles({ ...lesson, CourseID: courseId })));
    res.json({ ok: true, message: "Section and its lessons deleted successfully" });
  } catch (e) {
    next(e);
  }
}

export async function getStudentProgress(req, res, next) {
  try {
    const { courseId } = req.params;
    const { studentId } = req.user;

    const [enrollment] = await pool.query(
      "SELECT EnrollmentID, ProgressPercentage FROM Enrollment WHERE StudentID = ? AND CourseID = ?",
      [studentId, courseId]
    );
    if (!enrollment.length) return res.status(403).json({ message: "Not enrolled in this course" });

    const sections = await loadSections(courseId, { fullAccess: true, studentId });
    res.json({
      EnrollmentID: enrollment[0].EnrollmentID,
      CourseProgress: enrollment[0].ProgressPercentage,
      SectionProgress: sections.map(({ SectionID, Title, PositionOrder, LessonCount, CompletedLessons }) => ({
        SectionID,
        Title,
        PositionOrder,
        TotalLessons: LessonCount,
        CompletedLessons,
        Progress: LessonCount ? Math.round((CompletedLessons / LessonCount) * 100) : 0
      }))
    });
  } catch (e) {
    next(e);
  }
}

export async function markSectionComplete(req, res, next) {
  try {
    const { courseId, sectionId } = req.params;
    const { studentId } = req.user;
    if (!(await isEnrolled(studentId, courseId))) {
      return res.status(403).json({ message: "Not enrolled in this course" });
    }

    const progress = await withTransaction(async (connection) => {
      await lockEnrollment(connection, studentId, courseId);
      const [lessons] = await connection.query("SELECT LessonID FROM Lesson WHERE SectionID = ? AND HiddenBy IS NULL", [
        sectionId
      ]);
      if (lessons.length) {
        await connection.query(
          `INSERT INTO LessonProgress (StudentID, LessonID, Completed, CompletedAt) VALUES ?
           ON DUPLICATE KEY UPDATE Completed = TRUE, CompletedAt = COALESCE(CompletedAt, VALUES(CompletedAt))`,
          [lessons.map((lesson) => [studentId, lesson.LessonID, true, new Date()])]
        );
      }
      await recalculateProgress(connection, courseId, { studentId });
      await recordLessonViews(connection, studentId, courseId, lessons.map((lesson) => lesson.LessonID));
      return getProgressPercentage(connection, studentId, courseId);
    });

    res.json({ ok: true, ProgressPercentage: progress, message: "Section marked as completed" });
  } catch (e) {
    next(e);
  }
}

// Recalculates Enrollment progress from LessonProgress, ignoring hidden lessons, for one student or for everyone in the course.
//
// A completed enrollment stays completed when lessons are added later. Only a student un-completing
// a lesson (reopen) returns it to Active, and never once a certificate has been issued.
//
// Hiding lessons can also bring a student to 100%. That completion has no CompletionDate, which marks it as
// provisional: it ends as soon as the student is below 100% again, for example when the lesson is shown.
export async function recalculateProgress(connection, courseId, { studentId = null, reopen = false } = {}) {
  // CompletionDate comes before Status because it depends on the old Status.
  await connection.query(
    `UPDATE Enrollment e
     JOIN (SELECT COUNT(CASE WHEN l.HiddenBy IS NULL THEN 1 END) AS Total, COUNT(l.HiddenBy) AS Hidden
           FROM Lesson l JOIN Section s ON l.SectionID = s.SectionID
           WHERE s.CourseID = ?) t
     LEFT JOIN (SELECT lp.StudentID, COUNT(*) AS Done
                FROM LessonProgress lp
                JOIN Lesson l ON lp.LessonID = l.LessonID
                JOIN Section s ON l.SectionID = s.SectionID
                WHERE s.CourseID = ? AND l.HiddenBy IS NULL AND lp.Completed = TRUE
                GROUP BY lp.StudentID) d ON d.StudentID = e.StudentID
     SET e.ProgressPercentage = IF(t.Total = 0, 0, FLOOR(COALESCE(d.Done, 0) * 100 / t.Total)),
         e.CompletionDate = CASE
           WHEN t.Total > 0 AND COALESCE(d.Done, 0) >= t.Total THEN
             IF(t.Hidden = 0 OR (? AND NOT e.Status <=> 'Completed'), COALESCE(e.CompletionDate, CURDATE()), e.CompletionDate)
           WHEN ? AND NOT COALESCE(e.CertificateIssued, FALSE) THEN NULL
           ELSE e.CompletionDate END,
         e.Status = CASE
           WHEN t.Total > 0 AND COALESCE(d.Done, 0) >= t.Total THEN 'Completed'
           WHEN e.Status = 'Completed' AND (? OR e.CompletionDate IS NULL)
             AND NOT COALESCE(e.CertificateIssued, FALSE) THEN 'Active'
           ELSE e.Status END
     WHERE e.CourseID = ? AND (? IS NULL OR e.StudentID = ?)`,
    [courseId, courseId, studentId !== null, reopen, reopen, courseId, studentId, studentId]
  );
}

// Locks the enrollment so concurrent progress updates of one student run one after another.
export async function lockEnrollment(connection, studentId, courseId) {
  const [rows] = await connection.query(
    "SELECT EnrollmentID FROM Enrollment WHERE StudentID = ? AND CourseID = ? FOR UPDATE",
    [studentId, courseId]
  );
  return rows.length > 0;
}

export async function getProgressPercentage(connection, studentId, courseId) {
  const [rows] = await connection.query(
    "SELECT ProgressPercentage FROM Enrollment WHERE StudentID = ? AND CourseID = ?",
    [studentId, courseId]
  );
  return rows[0]?.ProgressPercentage ?? 0;
}

// Logs one LessonView per lesson per day and advances the daily streak.
export async function recordLessonViews(connection, studentId, courseId, lessonIds) {
  if (lessonIds.length) {
    await connection.query(
      `INSERT INTO ActivityLog (StudentID, CourseID, LessonID, ActivityDate, ActivityType)
       SELECT ?, ?, l.LessonID, CURDATE(), 'LessonView'
       FROM Lesson l
       WHERE l.LessonID IN (?) AND NOT EXISTS (
         SELECT 1 FROM ActivityLog a
         WHERE a.StudentID = ? AND a.LessonID = l.LessonID
           AND a.ActivityDate = CURDATE() AND a.ActivityType = 'LessonView')`,
      [studentId, courseId, lessonIds, studentId]
    );
  }
  await connection.query(
    `UPDATE Student
     SET StreakCount = CASE
           WHEN LastActiveDate = CURDATE() THEN GREATEST(COALESCE(StreakCount, 0), 1)
           WHEN LastActiveDate = CURDATE() - INTERVAL 1 DAY THEN COALESCE(StreakCount, 0) + 1
           ELSE 1 END,
         LastActiveDate = CURDATE()
     WHERE StudentID = ?`,
    [studentId]
  );
}

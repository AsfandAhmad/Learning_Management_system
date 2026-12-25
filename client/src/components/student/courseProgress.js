/** Lessons of every section, in the order they are taught. */
export const flattenLessons = (course) => course.sections.flatMap((section) => section.lessons);

export const isCompleted = (lesson) => Boolean(lesson.progress?.Completed);

/** The first unfinished lesson, or the first lesson once all are finished. */
export function findNextLesson(course) {
  const lessons = flattenLessons(course);
  return lessons.find((lesson) => !isCompleted(lesson)) ?? lessons[0];
}

export const lessonPath = (courseId, lessonId) => `/student/course/${courseId}/lesson/${lessonId}`;

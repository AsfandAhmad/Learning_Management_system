export const LESSON_KINDS = {
  Video: { label: 'Video', icon: 'video', lessonType: 'Video' },
  Text: { label: 'Reading', icon: 'file', lessonType: 'Reading' },
  PDF: { label: 'Document', icon: 'download', lessonType: 'Mixed' },
};

/** Older lessons can have content types that are edited as readings. */
export const lessonKind = (lesson) => (lesson && lesson.ContentType in LESSON_KINDS ? lesson.ContentType : 'Text');

/** The video file stored on this server, as opposed to a link to another site. */
export const uploadedVideoUrl = (lesson) =>
  [lesson?.ContentURL, lesson?.VideoURL].find((url) => url?.includes('/uploads/videos/')) ?? null;

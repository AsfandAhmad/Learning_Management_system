import { collectErrors, numberOrNull, requiredText, wholeNumber } from '../../utils/validation';
import { parseYouTubeId } from '../../utils/youtube';
import { lessonsAPI } from '../../api/services';

export const NEW_SECTION = 'new';

export const VIDEO_SOURCES = [
  { value: 'youtube', label: 'YouTube link', icon: 'link' },
  { value: 'upload', label: 'Upload a video', icon: 'upload' },
  { value: 'none', label: 'No video', icon: 'file' },
];

export const emptyDraft = (courseId, videoSource) => ({
  courseId,
  sectionId: '',
  newSection: '',
  title: '',
  videoSource,
  youtube: '',
  videoFile: null,
  documents: [],
  content: '',
  duration: '',
  visibility: 'visible',
});

export function validateDraft(draft) {
  const { videoSource } = draft;
  return collectErrors({
    courseId: !draft.courseId && 'Choose a course',
    sectionId: !draft.sectionId && 'Choose a section',
    newSection: draft.sectionId === NEW_SECTION && requiredText(draft.newSection, 'Section name', 150),
    title: requiredText(draft.title, 'Lesson title', 150),
    youtube:
      videoSource === 'youtube' &&
      !parseYouTubeId(draft.youtube) &&
      (draft.youtube.trim() ? 'Enter a valid YouTube link' : 'Paste a YouTube link, or choose "No video"'),
    videoFile: videoSource === 'upload' && !draft.videoFile && 'Choose a video file, or choose "No video"',
    duration: videoSource !== 'none' && wholeNumber(draft.duration),
  });
}

function contentTypeOf({ videoSource, documents }) {
  if (videoSource !== 'none') return { ContentType: 'Video', LessonType: 'Video' };
  return documents.length > 0
    ? { ContentType: 'PDF', LessonType: 'Mixed' }
    : { ContentType: 'Text', LessonType: 'Reading' };
}

export function toLessonPayload(draft) {
  const payload = { Title: draft.title.trim(), Content: draft.content.trim() || null, ...contentTypeOf(draft) };
  if (draft.videoSource !== 'none') payload.VideoDuration = numberOrNull(draft.duration);
  if (draft.videoSource === 'youtube') payload.YouTubeURL = draft.youtube.trim();
  return payload;
}

/** What is left to do once the lesson exists, as tasks for useTaskQueue. */
export function followUpTasks(draft, { CourseID, SectionID, LessonID }) {
  const tasks = draft.documents.map((file, index) => ({
    id: `document-${index}`,
    label: file.name,
    run: (onProgress) => lessonsAPI.uploadDocument(SectionID, LessonID, file, onProgress),
  }));
  if (draft.videoSource === 'upload') {
    tasks.unshift({
      id: 'video',
      label: draft.videoFile.name,
      run: (onProgress) => lessonsAPI.uploadVideo(SectionID, LessonID, draft.videoFile, onProgress),
    });
  }
  // First, so that students do not see the lesson while its files are uploading.
  if (draft.visibility === 'hidden') {
    tasks.unshift({
      id: 'visibility',
      label: 'Hide the lesson from students',
      run: () => lessonsAPI.setVisibility(CourseID, LessonID, true),
    });
  }
  return tasks;
}

import { useEffect, useRef, useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { adminAPI, coursesAPI, lessonsAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import useForm from '../../hooks/useForm';
import { usePrefersReducedMotion } from '../../hooks/useMotion';
import useUnsavedPage from '../../hooks/useUnsavedPage';
import { parseYouTubeId } from '../../utils/youtube';
import Button from '../ui/Button';
import Card, { CardTitle } from '../ui/Card';
import ConfirmDialog from '../ui/ConfirmDialog';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import Input from '../ui/Input';
import Select from '../ui/Select';
import Spinner from '../ui/Spinner';
import Textarea from '../ui/Textarea';
import ChosenFiles from './ChosenFiles';
import FileDropzone from './FileDropzone';
import { DOCUMENT_FILES, VIDEO_FILES } from './fileRules';
import { NEW_SECTION, emptyDraft, followUpTasks, toLessonPayload, validateDraft } from './lessonDraft';
import LessonVideoPreview from './LessonVideoPreview';
import SavingPanel from './SavingPanel';
import useTaskQueue from './useTaskQueue';
import VideoSourcePicker from './VideoSourcePicker';
import YouTubeField from './YouTubeField';

const VISIBILITY_OPTIONS = [
  { value: 'visible', label: 'Published' },
  { value: 'hidden', label: 'Hidden from students' },
];

const loadCourses = {
  teacher: async () => (await coursesAPI.getTeacherCourses()).data,
  admin: async () => (await adminAPI.getAllCourses()).data.courses,
};

const courseLabel = ({ Title, TeacherName }, role) => (role === 'admin' ? `${Title} (${TeacherName})` : Title);

function LessonFields({ role, courses, initialCourseId, initialVideoSource, onSaved, onCancel }) {
  const [initial] = useState(() => emptyDraft(initialCourseId, initialVideoSource));
  const [lesson, setLesson] = useState(null);
  const [checkedVideoId, setCheckedVideoId] = useState(null);
  const reducedMotion = usePrefersReducedMotion();
  const queue = useTaskQueue();
  const preview = useRef(null);
  const isMounted = useRef(false);

  useEffect(() => {
    isMounted.current = true;
    return () => {
      isMounted.current = false;
    };
  }, []);

  // Uploads go on if the user leaves the page, but must not pull them back to it.
  const finish = (saved) => {
    if (!isMounted.current) return;
    unsaved.release();
    onSaved(saved);
  };

  const createLesson = async (draft) => {
    let SectionID = Number(draft.sectionId);
    if (draft.sectionId === NEW_SECTION) {
      const { data } = await coursesAPI.createSection(draft.courseId, { Title: draft.newSection.trim() });
      SectionID = data.SectionID;
      // If the lesson is refused, saving again must reuse this section.
      await sections.reload();
      setValue('sectionId', String(SectionID));
    }
    const { data } = await lessonsAPI.createLesson(SectionID, toLessonPayload(draft));
    return { LessonID: data.LessonID, Title: draft.title.trim(), CourseID: Number(draft.courseId), SectionID };
  };

  const { values, field, setValue, formError, saving, isDirty, handleSubmit } = useForm({
    initial,
    validate: validateDraft,
    onSubmit: async (draft) => {
      const saved = await createLesson(draft);
      const tasks = followUpTasks(draft, saved);
      if (tasks.length === 0) {
        finish(saved);
        return;
      }
      setLesson(saved);
      if (await queue.start(tasks)) finish(saved);
    },
  });
  const { courseId, videoSource, videoFile, documents } = values;
  const unsaved = useUnsavedPage(isDirty && !lesson);

  const sections = useAsync(
    async () => (courseId ? (await coursesAPI.getSections(courseId)).data : []),
    [courseId]
  );
  const sectionOptions = (sections.data ?? []).map(({ SectionID, Title }) => ({ value: SectionID, label: Title }));

  if (lesson) {
    const retry = async () => {
      if (await queue.retry()) finish(lesson);
    };
    return (
      <SavingPanel
        title={lesson.Title}
        tasks={queue.tasks}
        running={queue.running}
        onRetry={retry}
        onFinish={() => onSaved(lesson)}
      />
    );
  }

  const changeCourse = (event) => {
    setValue('courseId', event.target.value);
    setValue('sectionId', '');
  };

  const showPreview = (videoId) => {
    setCheckedVideoId(videoId);
    // On a phone the preview is further down the page.
    requestAnimationFrame(() =>
      preview.current?.scrollIntoView({ block: 'nearest', behavior: reducedMotion ? 'auto' : 'smooth' })
    );
  };

  const suggestDuration = (seconds) => {
    if (!values.duration && Number.isFinite(seconds)) setValue('duration', String(Math.max(1, Math.round(seconds / 60))));
  };

  const { value: videoFileValue, error: videoFileError } = field('videoFile');

  return (
    <form onSubmit={handleSubmit} noValidate>
      <div className="grid items-start gap-6 lg:grid-cols-2">
        <Card>
          <div data-tour="lesson-place">
            <Select
              label="Course"
              required
              placeholder="Choose a course"
              options={courses.map((course) => ({ value: course.CourseID, label: courseLabel(course, role) }))}
              {...field('courseId')}
              onChange={changeCourse}
            />
            <Select
              label="Section"
              required
              placeholder={sections.loading ? 'Loading sections...' : 'Choose a section'}
              disabled={!courseId || sections.loading}
              options={[...sectionOptions, { value: NEW_SECTION, label: '+ New section' }]}
              {...field('sectionId')}
            />
            {sections.error && (
              <div role="alert" className="mb-4 flex flex-wrap items-center gap-3 text-sm text-danger">
                {getErrorMessage(sections.error, 'Could not load the sections')}
                <Button variant="outline" size="sm" onClick={sections.reload}>
                  Try again
                </Button>
              </div>
            )}
            {values.sectionId === NEW_SECTION && (
              <Input label="New section name" required placeholder="Getting started" {...field('newSection')} />
            )}
          </div>
          <Input label="Lesson title" required placeholder="Your first page" {...field('title')} />

          <div data-tour="lesson-video">
            <VideoSourcePicker value={videoSource} onChange={(value) => setValue('videoSource', value)} />
            {videoSource === 'youtube' && <YouTubeField {...field('youtube')} onCheck={showPreview} />}
            {videoSource === 'upload' && (
              <div className="mb-4">
                <FileDropzone
                  label={videoFile ? 'Drop another video or choose one' : 'Drop a video here or choose one'}
                  hint={VIDEO_FILES.hint}
                  rules={VIDEO_FILES}
                  error={videoFileError}
                  onFiles={([file]) => setValue('videoFile', file)}
                />
                <ChosenFiles
                  files={videoFileValue ? [videoFileValue] : []}
                  icon="video"
                  onRemove={() => setValue('videoFile', null)}
                />
              </div>
            )}
          </div>

          <div data-tour="lesson-documents">
            <p className="mb-1.5 text-sm font-medium text-text-dark">Documents</p>
            <FileDropzone
              label="Drop documents here or choose them"
              hint={DOCUMENT_FILES.hint}
              rules={DOCUMENT_FILES}
              multiple
              onFiles={(files) => setValue('documents', [...documents, ...files])}
            />
            <ChosenFiles
              files={documents}
              icon="file"
              onRemove={(index) => setValue('documents', documents.filter((_, position) => position !== index))}
            />
          </div>
        </Card>

        <Card>
          <div ref={preview} data-tour="lesson-preview" className="mb-6 scroll-mt-20">
            <CardTitle className="mb-3">Preview</CardTitle>
            <LessonVideoPreview
              source={videoSource}
              videoId={checkedVideoId === parseYouTubeId(values.youtube) ? checkedVideoId : null}
              file={videoFile}
              onDuration={suggestDuration}
            />
          </div>
          <Textarea label="Lesson text" rows={6} hint="Shown to students with the lesson" {...field('content')} />
          <div className="grid gap-x-4 sm:grid-cols-2">
            {videoSource !== 'none' && (
              <Input label="Duration (minutes)" type="number" min="0" placeholder="5" {...field('duration')} />
            )}
            {role === 'admin' && (
              <Select label="Visibility" placeholder={null} options={VISIBILITY_OPTIONS} {...field('visibility')} />
            )}
          </div>
          {/* Beside the button, because the top of this long form is usually off screen when saving. */}
          <FormError message={formError} />
          <div data-tour="lesson-save">
            <FormActions submitLabel="Save lesson" saving={saving} onCancel={onCancel} />
          </div>
        </Card>
      </div>
      <ConfirmDialog
        isOpen={unsaved.isLeaving}
        title="Discard this lesson?"
        message="The lesson is not saved yet. If you leave now, what you entered is lost."
        confirmLabel="Discard lesson"
        onConfirm={unsaved.leave}
        onClose={unsaved.stay}
      />
    </form>
  );
}

/**
 * Creates a lesson from a YouTube link or files, in a course the user may edit.
 * `role` is 'teacher' (own courses) or 'admin' (any course, plus visibility).
 * `initialVideoSource` is 'youtube', 'upload' or 'none'.
 * `onSaved({ LessonID, Title, CourseID, SectionID })` runs once the lesson and its files are saved.
 * `onCancel()` navigates away; like every other way out, it asks first when there is unsaved input.
 */
export default function AddLessonForm({
  role,
  initialCourseId,
  initialVideoSource = 'youtube',
  onSaved,
  onCancel,
}) {
  const { data: courses, loading, error, reload } = useAsync(loadCourses[role], [role]);

  if (loading) return <Spinner size="lg" centered />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;
  if (courses.length === 0) {
    return (
      <EmptyState
        icon="book"
        title="There is no course to add a lesson to"
        description={
          role === 'admin'
            ? 'Lessons belong to a course. Instructors create the courses.'
            : 'Lessons belong to a course. Create a course first, then come back here.'
        }
        action={role === 'teacher' && <Button to="/teacher/courses">Go to my courses</Button>}
      />
    );
  }

  const knownCourse = courses.find(({ CourseID }) => String(CourseID) === String(initialCourseId));
  const startCourse = knownCourse ?? (courses.length === 1 ? courses[0] : null);
  return (
    <LessonFields
      role={role}
      courses={courses}
      initialCourseId={startCourse ? String(startCourse.CourseID) : ''}
      initialVideoSource={initialVideoSource}
      onSaved={onSaved}
      onCancel={onCancel}
    />
  );
}

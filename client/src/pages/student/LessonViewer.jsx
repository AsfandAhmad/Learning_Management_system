import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { coursesAPI, lessonsAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import DragonCelebration from '../../components/art/DragonCelebration';
import CourseOutline from '../../components/student/CourseOutline';
import LessonDocuments from '../../components/student/LessonDocuments';
import LessonMedia from '../../components/student/LessonMedia';
import LessonNotes from '../../components/student/LessonNotes';
import useTour from '../../components/tour/useTour';
import LoadError from '../../components/student/LoadError';
import { flattenLessons, isCompleted, lessonPath } from '../../components/student/courseProgress';
import { getLessonMedia } from '../../components/student/mediaSources';
import useLessonTracking from '../../components/student/useLessonTracking';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';
import ProgressBar from '../../components/ui/ProgressBar';
import Spinner from '../../components/ui/Spinner';
import { useToast } from '../../context/ToastContext';
import useAsync from '../../hooks/useAsync';

const TOUR = [
  {
    target: '[data-tour="mark-complete"]',
    title: 'Finished the lesson?',
    text: 'Press this to count the lesson towards your course progress.',
  },
  {
    target: '[data-tour="lesson-content"]',
    title: 'Watch or read',
    text: 'The video, text and files of the lesson are here.',
  },
  {
    target: '[data-tour="lesson-nav"]',
    title: 'Next lesson',
    text: 'Go on to the next lesson, or back to the one before.',
  },
  {
    target: '[data-tour="lesson-notes"]',
    title: 'Your own notes',
    text: 'Write down what you want to remember. Only you can see it.',
  },
  {
    target: '[data-tour="lesson-outline"]',
    title: 'All lessons',
    text: 'See what is done and jump to any lesson of the course.',
  },
];

async function loadLesson(courseId, lessonId) {
  const [course, lesson] = await Promise.all([
    coursesAPI.getCourseById(courseId),
    lessonsAPI.getLessonById(courseId, lessonId),
  ]);
  return { course: course.data, lesson: lesson.data };
}

function LessonNavigation({ course, lessonId }) {
  const lessons = flattenLessons(course);
  const index = lessons.findIndex((lesson) => lesson.LessonID === lessonId);
  const previous = lessons[index - 1];
  const next = lessons[index + 1];

  return (
    <nav aria-label="Lessons" data-tour="lesson-nav" className="flex flex-wrap justify-between gap-3">
      {previous && (
        <Button
          to={lessonPath(course.CourseID, previous.LessonID)}
          variant="outline"
          icon="chevron-left"
          aria-label={`Previous lesson: ${previous.Title}`}
        >
          Previous
        </Button>
      )}
      <Button
        to={next ? lessonPath(course.CourseID, next.LessonID) : `/student/course/${course.CourseID}`}
        aria-label={next ? `Next lesson: ${next.Title}` : undefined}
        className="ml-auto"
      >
        {next ? 'Next lesson' : 'Back to course'}
      </Button>
    </nav>
  );
}

function Lesson({ course, lesson, onChange }) {
  const toast = useToast();
  const player = useLessonTracking(course.CourseID, lesson.LessonID);
  const [isSaving, setIsSaving] = useState(false);
  const [hasJustFinished, setHasJustFinished] = useState(false);

  const media = getLessonMedia(lesson);
  const hasPlayer = media.some(({ kind }) => kind === 'video');
  const isEmpty = media.length === 0 && !lesson.Content && lesson.documents.length === 0;
  const completed = isCompleted(lesson);

  const toggleCompleted = async () => {
    setIsSaving(true);
    try {
      const { data } = await lessonsAPI.updateProgress(course.CourseID, lesson.LessonID, { Completed: !completed });
      await onChange();
      const isCourseFinished = !completed && data.ProgressPercentage === 100;
      setHasJustFinished(isCourseFinished);
      if (!completed && !isCourseFinished) toast.success('Lesson completed.');
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not save your progress.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <>
      <PageHeader
        title={lesson.Title}
        subtitle={lesson.SectionTitle}
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: course.Title, to: `/student/course/${course.CourseID}` },
          { label: lesson.Title },
        ]}
        actions={
          <Button
            data-tour="mark-complete"
            variant={completed ? 'outline' : 'primary'}
            icon={completed ? 'check-circle' : 'check'}
            onClick={toggleCompleted}
            loading={isSaving}
          >
            {completed ? 'Completed (undo)' : 'Mark as complete'}
          </Button>
        }
      />
      {hasJustFinished && (
        <DragonCelebration message={`Well done! You have completed ${course.Title}.`} className="mb-6" />
      )}
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <div data-tour="lesson-content" className="space-y-6">
            {media.map((item) => (
              <LessonMedia
                key={item.url}
                media={item}
                title={lesson.Title}
                player={player}
                resumeAt={lesson.progress.LastPosition}
              />
            ))}
            {lesson.Content && (
              <Card className="lg:p-8">
                <div className="max-w-prose whitespace-pre-wrap break-words text-lg leading-relaxed text-text-dark">
                  {lesson.Content}
                </div>
              </Card>
            )}
            {isEmpty && (
              <EmptyState icon="book" title="Nothing here yet" description="The instructor has not added content to this lesson." />
            )}
            {lesson.documents.length > 0 && <LessonDocuments documents={lesson.documents} />}
          </div>
          <LessonNavigation course={course} lessonId={lesson.LessonID} />
          <div data-tour="lesson-notes">
            <LessonNotes
              courseId={course.CourseID}
              lessonId={lesson.LessonID}
              notes={lesson.studentNotes}
              videoRef={hasPlayer ? player.videoRef : null}
              onChange={onChange}
            />
          </div>
        </div>
        <aside aria-label="Course contents" data-tour="lesson-outline" className="min-w-0 space-y-4">
          <Card>
            <ProgressBar value={course.ProgressPercentage} label="Course progress" />
          </Card>
          <CourseOutline course={course} currentLessonId={lesson.LessonID} />
        </aside>
      </div>
    </>
  );
}

export default function LessonViewer() {
  useTour('student-lesson', TOUR);
  const { courseId, lessonId } = useParams();
  const { data, loading, error, reload } = useAsync(() => loadLesson(courseId, lessonId), [courseId, lessonId]);

  if (loading) return <Spinner centered />;
  if (error) {
    return <LoadError error={error} onRetry={reload} backTo={`/student/course/${courseId}`} backLabel="Back to course" />;
  }
  return <Lesson course={data.course} lesson={data.lesson} onChange={reload} />;
}

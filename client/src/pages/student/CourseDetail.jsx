import { Navigate, useParams, useSearchParams } from 'react-router-dom';
import { assignmentsAPI, coursesAPI, quizzesAPI } from '../../api/services';
import AssignmentCard from '../../components/student/AssignmentCard';
import CourseAbout from '../../components/student/CourseAbout';
import CourseOutline from '../../components/student/CourseOutline';
import LoadError from '../../components/student/LoadError';
import QuizCard from '../../components/student/QuizCard';
import { findNextLesson, flattenLessons, isCompleted, lessonPath } from '../../components/student/courseProgress';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import PageHeader from '../../components/ui/PageHeader';
import ProgressBar from '../../components/ui/ProgressBar';
import Spinner from '../../components/ui/Spinner';
import Tabs from '../../components/ui/Tabs';
import useAsync from '../../hooks/useAsync';

async function loadCourse(courseId) {
  const { data: course } = await coursesAPI.getCourseById(courseId);
  if (!course.IsEnrolled) return { course };

  const [quizzes, assignments] = await Promise.all([
    quizzesAPI.getCourseQuizzes(courseId),
    assignmentsAPI.getCourseAssignments(courseId),
  ]);
  return { course, quizzes: quizzes.data, assignments: assignments.data };
}

function CardGrid({ children }) {
  return <ul className="grid gap-6 md:grid-cols-2">{children}</ul>;
}

function ProgressCard({ course }) {
  const lessons = flattenLessons(course);
  const completed = lessons.filter(isCompleted).length;
  const next = findNextLesson(course);
  const isFinished = completed === lessons.length;

  let label = 'Continue learning';
  if (isFinished) label = 'Review lessons';
  else if (completed === 0) label = 'Start learning';

  return (
    <Card className="mb-6 flex flex-col gap-5 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1">
        <ProgressBar value={course.ProgressPercentage} label={`${completed} of ${lessons.length} lessons completed`} />
        {next && (
          <p className="mt-3 break-words text-sm text-text-muted">
            {isFinished ? 'You have completed every lesson.' : `Next: ${next.Title}`}
          </p>
        )}
      </div>
      {next && (
        <Button to={lessonPath(course.CourseID, next.LessonID)} icon="play">
          {label}
        </Button>
      )}
    </Card>
  );
}

export default function CourseDetail() {
  const { courseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data, loading, error, reload } = useAsync(() => loadCourse(courseId), [courseId]);

  if (loading) return <Spinner centered />;
  if (error) return <LoadError error={error} onRetry={reload} backTo="/student/dashboard" backLabel="Back to dashboard" />;

  const { course, quizzes, assignments } = data;
  // The preview page is where students enroll.
  if (!course.IsEnrolled) return <Navigate to={`/courses/${courseId}`} replace />;

  const tabs = [
    {
      id: 'lessons',
      label: 'Lessons',
      content:
        course.sections.length > 0 ? (
          <CourseOutline course={course} />
        ) : (
          <EmptyState icon="book" title="No lessons yet" description="The instructor has not added any lessons." />
        ),
    },
    {
      id: 'quizzes',
      label: `Quizzes (${quizzes.length})`,
      content:
        quizzes.length > 0 ? (
          <CardGrid>
            {quizzes.map((quiz) => (
              <li key={quiz.QuizID}>
                <QuizCard quiz={quiz} courseId={courseId} />
              </li>
            ))}
          </CardGrid>
        ) : (
          <EmptyState icon="question" title="No quizzes" description="This course has no quizzes yet." />
        ),
    },
    {
      id: 'assignments',
      label: `Assignments (${assignments.length})`,
      content:
        assignments.length > 0 ? (
          <CardGrid>
            {assignments.map((assignment) => (
              <li key={assignment.AssignmentID}>
                <AssignmentCard assignment={assignment} courseId={courseId} />
              </li>
            ))}
          </CardGrid>
        ) : (
          <EmptyState icon="clipboard" title="No assignments" description="This course has no assignments yet." />
        ),
    },
    { id: 'about', label: 'About', content: <CourseAbout course={course} /> },
  ];

  return (
    <>
      <PageHeader
        title={course.Title}
        subtitle={[course.TeacherName, course.Level].filter(Boolean).join(' · ')}
        breadcrumbs={[{ label: 'Dashboard', to: '/student/dashboard' }, { label: course.Title }]}
      />
      <ProgressCard course={course} />
      <Tabs
        tabs={tabs}
        activeTab={searchParams.get('tab') ?? 'lessons'}
        onChange={(tab) => setSearchParams({ tab }, { replace: true })}
      />
    </>
  );
}

import { coursesAPI, progressAPI, studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import ContinueLearning from '../../components/student/ContinueLearning';
import DeadlineList from '../../components/student/DeadlineList';
import EnrolledCourseCard from '../../components/student/EnrolledCourseCard';
import { findNextLesson } from '../../components/student/courseProgress';
import { countOf } from '../../utils/format';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import StatCard from '../../components/ui/StatCard';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

async function loadDashboard() {
  const [courses, analytics, activity] = await Promise.all([
    studentAPI.getCourses(),
    progressAPI.getStudentAnalytics(),
    studentAPI.getActivity(),
  ]);

  const activeCourses = courses.data.filter((course) => course.Status !== 'Completed');
  const lastOpened = activity.data
    .filter(({ ActivityType }) => ActivityType === 'LessonView')
    .map(({ CourseID }) => activeCourses.find((course) => course.CourseID === CourseID))
    .find(Boolean);
  const current = lastOpened ?? activeCourses[0] ?? null;
  // The next lesson is a shortcut; without it the card still opens the course.
  const outline = current && (await coursesAPI.getCourseById(current.CourseID).catch(() => null));

  return {
    courses: courses.data,
    activeCourses,
    analytics: analytics.data,
    current,
    nextLesson: outline && findNextLesson(outline.data),
  };
}

function Section({ title, className, children }) {
  return (
    <section className={className}>
      <h2 className="mb-4 text-xl font-bold text-text-dark">{title}</h2>
      {children}
    </section>
  );
}

function DashboardContent({ courses, activeCourses, analytics, current, nextLesson }) {
  if (courses.length === 0) {
    return (
      <EmptyState
        icon="book"
        title="You are not enrolled in any course"
        description="Pick a course to start learning. Your progress will appear here."
        action={<Button to="/student/courses">Browse courses</Button>}
      />
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Courses in progress" value={activeCourses.length} icon="book" />
        <StatCard label="Courses completed" value={courses.length - activeCourses.length} icon="award" />
        <StatCard label="Lessons completed" value={analytics.timeStats.LessonsCompleted} icon="check-circle" />
        <StatCard label="Current streak" value={countOf(analytics.learningStreak.currentStreak, 'day')} icon="flame" />
      </div>

      <div className="grid items-start gap-8 lg:grid-cols-3">
        <Section title="Continue learning" className="min-w-0 lg:col-span-2">
          {current ? (
            <ContinueLearning course={current} lesson={nextLesson} />
          ) : (
            <EmptyState
              icon="award"
              title="All courses completed"
              description="Find something new to learn."
              action={<Button to="/student/courses">Browse courses</Button>}
            />
          )}
        </Section>
        <Section title="Deadlines" className="min-w-0">
          <DeadlineList courses={courses} />
        </Section>
      </div>

      <Section title="My courses">
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {courses.map((course) => (
            <li key={course.CourseID}>
              <EnrolledCourseCard course={course} />
            </li>
          ))}
        </ul>
      </Section>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(loadDashboard);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Welcome back, ${user.fullName}.`} />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && <DashboardContent {...data} />}
    </>
  );
}

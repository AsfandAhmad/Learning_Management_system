import { coursesAPI, progressAPI, studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import ContinueLearning from '../../components/student/ContinueLearning';
import DeadlineList from '../../components/student/DeadlineList';
import EnrolledCourseCard from '../../components/student/EnrolledCourseCard';
import SectionHeading from '../../components/student/SectionHeading';
import StatStrip from '../../components/student/StatStrip';
import { findNextLesson } from '../../components/student/courseProgress';
import Reveal from '../../components/effects/Reveal';
import useTour from '../../components/tour/useTour';
import { countOf } from '../../utils/format';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

const TOUR = [
  {
    target: '[data-tour="main-nav"]',
    title: 'Find your way',
    text: 'Your courses, progress, certificates and profile are all in this menu.',
  },
  {
    target: '[data-tour="continue"]',
    title: 'Pick up where you left off',
    text: 'This button opens your next lesson.',
  },
  {
    target: '[data-tour="deadlines"]',
    title: 'Deadlines',
    text: 'Assignments you still have to hand in, soonest first.',
  },
  {
    target: '[data-tour="my-courses"]',
    title: 'My courses',
    text: 'Open any course to see its lessons, quizzes and assignments.',
  },
];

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
    <div className="space-y-10">
      <div data-tour="continue">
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
      </div>

      <StatStrip
        items={[
          { label: 'Courses in progress', value: activeCourses.length, icon: 'book' },
          { label: 'Courses completed', value: courses.length - activeCourses.length, icon: 'award' },
          { label: 'Lessons completed', value: analytics.timeStats.LessonsCompleted, icon: 'check-circle' },
          { label: 'Current streak', value: countOf(analytics.learningStreak.currentStreak, 'day'), icon: 'flame' },
        ]}
      />

      {/* Deadlines come first on a phone and sit beside the courses on a wide screen. */}
      <div className="grid items-start gap-x-8 gap-y-10 lg:grid-cols-3">
        <section data-tour="deadlines" className="min-w-0 lg:col-start-3">
          <SectionHeading title="Deadlines" icon="calendar" />
          <DeadlineList courses={courses} />
        </section>
        <section data-tour="my-courses" className="min-w-0 lg:col-span-2 lg:col-start-1 lg:row-start-1">
          <SectionHeading title="My courses" icon="book">
            <Button to="/student/courses" variant="ghost" size="sm" icon="plus">
              Find more courses
            </Button>
          </SectionHeading>
          <ul className="grid gap-6 sm:grid-cols-2">
            {courses.map((course) => (
              <Reveal as="li" key={course.CourseID}>
                <EnrolledCourseCard course={course} />
              </Reveal>
            ))}
          </ul>
        </section>
      </div>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  useTour('student-dashboard', TOUR);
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

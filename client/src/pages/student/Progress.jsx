import { Suspense, lazy } from 'react';
import { Link } from 'react-router-dom';
import { progressAPI, studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import ActivityList from '../../components/student/ActivityList';
import SectionHeading from '../../components/student/SectionHeading';
import StatStrip from '../../components/student/StatStrip';
import useTour from '../../components/tour/useTour';
import { countOf, formatDuration, formatPercent } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import ProgressBar from '../../components/ui/ProgressBar';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

// The chart library is large, and only this page needs it.
const CompletionChart = lazy(() => import('../../components/student/charts/CompletionChart'));
const ResultCharts = lazy(() => import('../../components/student/charts/ResultCharts'));

const RECENT_ACTIVITIES = 10;

const TOUR = [
  {
    target: '[data-tour="progress-stats"]',
    title: 'Your numbers',
    text: 'What you have done so far across all your courses.',
  },
  {
    target: '[data-tour="course-completion"]',
    title: 'Course by course',
    text: 'How much of each course is done. Choose a course to open it.',
  },
  {
    target: '[data-tour="chart-range"]',
    title: 'Change the period',
    text: 'Show the last 30 or the last 90 days in the charts below.',
  },
  {
    target: '[data-tour="result-charts"]',
    title: 'Your charts',
    text: 'Point at a bar for details, or open "Show the numbers" for a table.',
  },
];

async function loadProgress() {
  const [analytics, courses, activity] = await Promise.all([
    progressAPI.getStudentAnalytics(),
    studentAPI.getProgress(),
    studentAPI.getActivity(),
  ]);
  return { analytics: analytics.data, courses: courses.data, activities: activity.data.slice(0, RECENT_ACTIVITIES) };
}

function CourseProgress({ courses }) {
  return (
    <Card>
      <ul className="-my-5 divide-y divide-border">
        {courses.map((course) => (
          <li key={course.CourseID} className="py-5">
            <div className="mb-2 flex items-start justify-between gap-3">
              <Link
                to={`/student/course/${course.CourseID}`}
                className="min-w-0 break-words rounded font-semibold text-text-dark hover:text-primary"
              >
                {course.Title}
              </Link>
              {course.Status === 'Completed' && (
                <Badge variant="success" size="sm" className="shrink-0">
                  Completed
                </Badge>
              )}
            </div>
            <ProgressBar
              value={course.ProgressPercentage}
              label={`${course.LessonsCompleted} of ${countOf(course.TotalLessons, 'lesson')}`}
            />
          </li>
        ))}
      </ul>
    </Card>
  );
}

function ProgressContent({ analytics, courses, activities }) {
  const { timeStats, quizStats, assignmentStats, learningStreak } = analytics;

  return (
    <div className="space-y-10">
      <div data-tour="progress-stats">
        <StatStrip
          items={[
            { label: 'Lessons completed', value: timeStats.LessonsCompleted, icon: 'check-circle' },
            { label: 'Time in lessons', value: formatDuration(timeStats.TotalTimeSpent), icon: 'clock' },
            { label: 'Current streak', value: countOf(learningStreak.currentStreak, 'day'), icon: 'flame' },
            { label: 'Longest streak', value: countOf(learningStreak.longestStreak, 'day'), icon: 'award' },
            {
              label: `Average quiz score (${countOf(quizStats.QuizzesTaken, 'attempt')})`,
              value: formatPercent(quizStats.AveragePercentage),
              icon: 'question',
            },
            {
              label: `Average assignment grade (${assignmentStats.SubmissionsGraded} graded)`,
              value: formatPercent(assignmentStats.AveragePercentage),
              icon: 'clipboard',
            },
          ]}
        />
      </div>

      <section data-tour="course-completion">
        <SectionHeading title="Courses" icon="book" />
        {courses.length > 0 ? (
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <Suspense fallback={<Spinner centered />}>
              <CompletionChart courses={courses} />
            </Suspense>
            <CourseProgress courses={courses} />
          </div>
        ) : (
          <EmptyState
            icon="book"
            title="No courses yet"
            description="Enroll in a course to track your progress."
            action={<Button to="/student/courses">Browse courses</Button>}
          />
        )}
      </section>

      <Suspense fallback={<Spinner centered />}>
        <ResultCharts />
      </Suspense>

      <section>
        <SectionHeading title="Recent activity" icon="clock" />
        {activities.length > 0 ? (
          <ActivityList activities={activities} />
        ) : (
          <EmptyState icon="calendar" title="No activity yet" description="Lessons, quizzes and submissions appear here." />
        )}
      </section>
    </div>
  );
}

export default function Progress() {
  useTour('student-progress', TOUR);
  const { data, loading, error, reload } = useAsync(loadProgress);

  return (
    <>
      <PageHeader title="Progress" subtitle="How your learning is going across all courses." />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && <ProgressContent {...data} />}
    </>
  );
}

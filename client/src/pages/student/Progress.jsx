import { Link } from 'react-router-dom';
import { progressAPI, studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import ActivityList from '../../components/student/ActivityList';
import { countOf, formatDuration, formatPercent } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import ProgressBar from '../../components/ui/ProgressBar';
import Spinner from '../../components/ui/Spinner';
import StatCard from '../../components/ui/StatCard';
import useAsync from '../../hooks/useAsync';

const RECENT_ACTIVITIES = 10;

async function loadProgress() {
  const [analytics, courses, activity] = await Promise.all([
    progressAPI.getStudentAnalytics(),
    studentAPI.getProgress(),
    studentAPI.getActivity(),
  ]);
  return { analytics: analytics.data, courses: courses.data, activities: activity.data.slice(0, RECENT_ACTIVITIES) };
}

function CourseProgress({ courses }) {
  if (courses.length === 0) {
    return (
      <EmptyState
        icon="book"
        title="No courses yet"
        description="Enroll in a course to track your progress."
        action={<Button to="/student/courses">Browse courses</Button>}
      />
    );
  }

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
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        <StatCard label="Lessons completed" value={timeStats.LessonsCompleted} icon="check-circle" />
        <StatCard label="Time in lessons" value={formatDuration(timeStats.TotalTimeSpent)} icon="clock" />
        <StatCard label="Current streak" value={countOf(learningStreak.currentStreak, 'day')} icon="flame" />
        <StatCard label="Longest streak" value={countOf(learningStreak.longestStreak, 'day')} icon="award" />
        <StatCard
          label={`Average quiz score (${countOf(quizStats.QuizzesTaken, 'attempt')})`}
          value={formatPercent(quizStats.AveragePercentage)}
          icon="question"
        />
        <StatCard
          label={`Average assignment grade (${assignmentStats.SubmissionsGraded} graded)`}
          value={formatPercent(assignmentStats.AveragePercentage)}
          icon="clipboard"
        />
      </div>
      <div className="grid items-start gap-8 lg:grid-cols-2">
        <section className="min-w-0">
          <h2 className="mb-4 text-xl font-bold text-text-dark">Courses</h2>
          <CourseProgress courses={courses} />
        </section>
        <section className="min-w-0">
          <h2 className="mb-4 text-xl font-bold text-text-dark">Recent activity</h2>
          {activities.length > 0 ? (
            <ActivityList activities={activities} />
          ) : (
            <EmptyState icon="calendar" title="No activity yet" description="Lessons, quizzes and submissions appear here." />
          )}
        </section>
      </div>
    </div>
  );
}

export default function Progress() {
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

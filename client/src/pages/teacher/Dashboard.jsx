import { useState } from 'react';
import { Link } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { progressAPI, teacherAPI } from '../../api/services';
import CourseStatusBadge from '../../components/teacher/CourseStatusBadge';
import CreateCourseModal from '../../components/teacher/CreateCourseModal';
import { countOf, formatDate } from '../../utils/format';
import Reveal from '../../components/effects/Reveal';
import IconTile from '../../components/teacher/IconTile';
import Initials from '../../components/teacher/Initials';
import useTour from '../../components/tour/useTour';
import Button from '../../components/ui/Button';
import Card, { CardHeader, CardTitle } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Icon from '../../components/ui/Icon';
import PageHeader from '../../components/ui/PageHeader';
import ProgressBar from '../../components/ui/ProgressBar';
import Spinner from '../../components/ui/Spinner';
import StatCard from '../../components/ui/StatCard';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

const RECENT_COUNT = 5;

async function loadDashboard() {
  const [analytics, enrollments] = await Promise.all([
    progressAPI.getInstructorAnalytics(),
    teacherAPI.getEnrollments(),
  ]);
  return { ...analytics.data, recentEnrollments: enrollments.data.slice(0, RECENT_COUNT) };
}

const SHORTCUTS = [
  { to: '/teacher/courses', icon: 'book', title: 'My courses', text: 'Edit lessons, quizzes and settings' },
  { to: '/teacher/lessons/new', icon: 'video', title: 'Add a lesson', text: 'Use a YouTube link or your own files' },
  { to: '/teacher/media', icon: 'folder', title: 'Media library', text: 'Find your videos and documents' },
];

function Shortcuts() {
  return (
    <nav aria-label="Shortcuts" data-tour="dashboard-shortcuts" className="mb-6 grid gap-4 md:grid-cols-3">
      {SHORTCUTS.map(({ to, icon, title, text }) => (
        <Link key={to} to={to} className="glass hover-lift flex items-center gap-4 rounded-xl p-4">
          <IconTile name={icon} />
          <span className="min-w-0 flex-1">
            <span className="block font-semibold text-text-dark">{title}</span>
            <span className="block text-sm text-text-muted">{text}</span>
          </span>
          <Icon name="chevron-right" className="h-5 w-5 shrink-0 text-link" />
        </Link>
      ))}
    </nav>
  );
}

function CoursePerformance({ courses }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Course performance</CardTitle>
      </CardHeader>
      <ul className="divide-y divide-border">
        {courses.map((course) => (
          <li key={course.CourseID} className="grid items-center gap-x-6 gap-y-2 py-4 sm:grid-cols-2">
            <div className="min-w-0">
              <Link
                to={`/teacher/courses/${course.CourseID}`}
                className="break-words rounded font-medium text-text-dark hover:text-primary hover:underline"
              >
                {course.Title}
              </Link>
              <div className="mt-1 flex flex-wrap items-center gap-2 text-sm text-text-muted">
                <CourseStatusBadge status={course.Status} />
                {countOf(course.TotalEnrollments, 'student')}, {course.CompletedStudents} completed
              </div>
            </div>
            {course.TotalEnrollments > 0 && <ProgressBar label="Average progress" value={course.AverageProgress} />}
          </li>
        ))}
      </ul>
    </Card>
  );
}

function RecentEnrollments({ enrollments }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Recent enrollments</CardTitle>
      </CardHeader>
      {enrollments.length === 0 ? (
        <p className="text-sm text-text-muted">Nobody has enrolled in your courses yet.</p>
      ) : (
        <ul className="divide-y divide-border">
          {enrollments.map((enrollment) => (
            <li key={enrollment.EnrollmentID} className="flex items-start gap-3 py-3">
              <Initials name={enrollment.FullName} />
              <div className="min-w-0">
                <p className="break-words font-medium text-text-dark">{enrollment.FullName}</p>
                <Link
                  to={`/teacher/courses/${enrollment.CourseID}?tab=students`}
                  className="break-words rounded text-sm text-primary hover:underline"
                >
                  {enrollment.CourseName}
                </Link>
                <p className="text-sm text-text-muted">{formatDate(enrollment.EnrollDate)}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}

function DashboardContent({ data, onCreate }) {
  const { courses, overallStats, recentEnrollments } = data;
  if (courses.length === 0) {
    return (
      <EmptyState
        icon="book"
        title="Create your first course"
        description="Your students, progress and enrollments will appear here once you have a course."
        action={
          <Button icon="plus" onClick={onCreate}>
            Create course
          </Button>
        }
      />
    );
  }

  return (
    <>
      <div data-tour="dashboard-stats" className="mb-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard
          icon="book"
          label="Published courses"
          value={`${overallStats.PublishedCourses} of ${overallStats.TotalCourses}`}
        />
        <StatCard icon="users" label="Students" value={overallStats.TotalStudents} />
        <StatCard icon="play" label="Lessons" value={overallStats.TotalLessons} />
        <StatCard icon="question" label="Quizzes" value={overallStats.TotalQuizzes} />
      </div>
      <Shortcuts />
      <Reveal className="grid items-start gap-6 lg:grid-cols-3">
        <div data-tour="dashboard-courses" className="lg:col-span-2">
          <CoursePerformance courses={courses} />
        </div>
        <RecentEnrollments enrollments={recentEnrollments} />
      </Reveal>
    </>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const [creating, setCreating] = useState(false);
  const { data, loading, error, reload } = useAsync(loadDashboard);
  useTour('teacher-dashboard', [
    {
      target: '[data-tour="main-nav"]',
      title: 'Find your way',
      text: 'The menu takes you to your courses, your media library and your profile.',
    },
    {
      target: '[data-tour="dashboard-create"]',
      title: 'Start a course',
      text: 'Create a course here. It stays a draft until you publish it.',
    },
    {
      target: '[data-tour="dashboard-shortcuts"]',
      title: 'Common jobs',
      text: 'Jump straight to your courses, a new lesson or your files.',
    },
    {
      target: '[data-tour="dashboard-courses"]',
      title: 'How your courses do',
      text: 'See how many students joined each course and how far they are.',
    },
  ]);
  const openCreate = () => setCreating(true);

  return (
    <>
      <PageHeader
        title="Dashboard"
        subtitle={user?.fullName ? `Welcome back, ${user.fullName}` : undefined}
        actions={
          <span data-tour="dashboard-create">
            <Button icon="plus" onClick={openCreate}>
              Create course
            </Button>
          </span>
        }
      />
      {loading && <Spinner size="lg" centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && <DashboardContent data={data} onCreate={openCreate} />}
      {creating && <CreateCourseModal onClose={() => setCreating(false)} />}
    </>
  );
}

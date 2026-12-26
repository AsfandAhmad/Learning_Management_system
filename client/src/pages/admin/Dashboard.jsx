import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import LatestContent from '../../components/admin/LatestContent';
import OverviewCard from '../../components/admin/OverviewCard';
import PendingApplications from '../../components/admin/PendingApplications';
import QuickActions from '../../components/admin/QuickActions';
import useTour from '../../components/tour/useTour';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

const PENDING_PATH = '/admin/teachers?status=Pending';
const ADD_PATH = '/admin/content/new';

const TOUR = [
  {
    target: '[data-tour="main-nav"]',
    title: 'Find your way',
    text: 'Open teachers, students, courses and content from this menu.',
  },
  {
    target: '[data-tour="overview"]',
    title: 'The site at a glance',
    text: 'Select a status, such as Pending, to open the list with only those accounts or courses.',
  },
  {
    target: '[data-tour="quick-actions"]',
    title: 'Quick actions',
    text: 'Add a lesson to any course, or review people who want to teach.',
  },
  {
    target: '[data-tour="applications"]',
    title: 'New instructors',
    text: 'People who applied to teach wait here until you approve or reject them.',
  },
];

async function loadDashboard() {
  const [statistics, pending] = await Promise.all([adminAPI.getStatistics(), adminAPI.getPendingTeachers()]);
  return { statistics: statistics.data, applications: pending.data.teachers };
}

const quickActions = (pendingCount) => [
  { to: `${ADD_PATH}?video=none`, icon: 'plus', title: 'Add lesson', text: 'Text for any course' },
  { to: `${ADD_PATH}?video=youtube`, icon: 'play', title: 'YouTube link', text: 'Paste a video link' },
  { to: `${ADD_PATH}?video=upload`, icon: 'upload', title: 'Upload file', text: 'A video or documents' },
  {
    to: PENDING_PATH,
    icon: 'users',
    title: `Review applications (${pendingCount})`,
    text: 'People who want to teach',
  },
];

function Overview({ statistics: { teachers, students, courses, enrollments } }) {
  return (
    <div data-tour="overview" className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
      <OverviewCard
        label="Teachers"
        value={teachers.total}
        icon="users"
        path="/admin/teachers"
        counts={[
          ['Pending', teachers.pending],
          ['Approved', teachers.approved],
          ['Rejected', teachers.rejected],
        ]}
      />
      <OverviewCard
        label="Students"
        value={students.total}
        icon="user"
        path="/admin/students"
        counts={[
          ['Active', students.active],
          ['Blocked', students.blocked],
        ]}
      />
      <OverviewCard
        label="Courses"
        value={courses.total}
        icon="book"
        path="/admin/courses"
        counts={[
          ['Published', courses.published],
          ['Draft', courses.draft],
        ]}
      />
      <OverviewCard label="Enrollments" value={enrollments} icon="clipboard" note="Students joining a course, across the whole site" />
    </div>
  );
}

export default function Dashboard() {
  useTour('admin-dashboard', TOUR);
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(loadDashboard);

  return (
    <>
      <PageHeader
        title="Control panel"
        subtitle={`Welcome, ${user.fullName}. Manage people, courses and content here.`}
      />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && (
        <div className="space-y-6">
          <Overview statistics={data.statistics} />
          <QuickActions actions={quickActions(data.applications.length)} />
          <div className="grid items-start gap-6 xl:grid-cols-3">
            <div className="min-w-0 xl:col-span-2">
              <LatestContent />
            </div>
            <div data-tour="applications" className="grid min-w-0">
              <PendingApplications applications={data.applications} path={PENDING_PATH} />
            </div>
          </div>
        </div>
      )}
    </>
  );
}

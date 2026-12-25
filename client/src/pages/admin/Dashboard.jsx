import { Link } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import PersonCell from '../../components/admin/PersonCell';
import { formatDate } from '../../utils/format';
import Button from '../../components/ui/Button';
import Card, { CardTitle } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import StatCard from '../../components/ui/StatCard';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

const PENDING_PATH = '/admin/teachers?status=Pending';
const SHOWN_APPLICATIONS = 5;

async function loadDashboard() {
  const [statistics, pending] = await Promise.all([adminAPI.getStatistics(), adminAPI.getPendingTeachers()]);
  return { statistics: statistics.data, applications: pending.data.teachers };
}

function PendingApplications({ applications }) {
  if (!applications.length) {
    return (
      <EmptyState icon="check-circle" title="Nothing to review" description="New applications will appear here." />
    );
  }

  return (
    <Card>
      <ul className="divide-y divide-border">
        {applications.slice(0, SHOWN_APPLICATIONS).map((teacher) => (
          <li key={teacher.TeacherID} className="flex flex-wrap items-center justify-between gap-3 py-3 first:pt-0">
            <div className="min-w-0">
              <PersonCell name={teacher.FullName} email={teacher.Email} />
            </div>
            <span className="text-sm text-text-muted">Applied {formatDate(teacher.CreatedAt)}</span>
          </li>
        ))}
      </ul>
      <Button to={PENDING_PATH} size="sm" className="mt-3">
        Review applications ({applications.length})
      </Button>
    </Card>
  );
}

function Breakdown({ title, path, counts }) {
  return (
    <Card>
      <CardTitle as="h3" className="mb-3">
        {title}
      </CardTitle>
      <ul className="space-y-2 text-sm">
        {counts.map(([status, count]) => (
          <li key={status} className="flex justify-between gap-4">
            <Link to={`${path}?status=${status}`} className="text-primary hover:underline">
              {status}
            </Link>
            <span className="font-semibold text-text-dark">{count}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function DashboardContent({ statistics, applications }) {
  const { teachers, students, courses, enrollments } = statistics;

  return (
    <div className="space-y-8">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard label="Teachers" value={teachers.total} icon="users" />
        <StatCard label="Students" value={students.total} icon="user" />
        <StatCard label="Courses" value={courses.total} icon="book" />
        <StatCard label="Enrollments" value={enrollments} icon="clipboard" />
      </div>
      <section>
        <h2 className="mb-3 text-lg font-semibold text-text-dark">Applications waiting for review</h2>
        <PendingApplications applications={applications} />
      </section>
      <section>
        <h2 className="mb-3 text-lg font-semibold text-text-dark">By status</h2>
        <div className="grid gap-4 md:grid-cols-3">
          <Breakdown
            title="Teachers"
            path="/admin/teachers"
            counts={[
              ['Pending', teachers.pending],
              ['Approved', teachers.approved],
              ['Rejected', teachers.rejected],
            ]}
          />
          <Breakdown
            title="Students"
            path="/admin/students"
            counts={[
              ['Active', students.active],
              ['Blocked', students.blocked],
            ]}
          />
          <Breakdown
            title="Courses"
            path="/admin/courses"
            counts={[
              ['Published', courses.published],
              ['Draft', courses.draft],
            ]}
          />
        </div>
      </section>
    </div>
  );
}

export default function Dashboard() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useAsync(loadDashboard);

  return (
    <>
      <PageHeader title="Dashboard" subtitle={`Welcome, ${user.fullName}`} />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && <DashboardContent {...data} />}
    </>
  );
}

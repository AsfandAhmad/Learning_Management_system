import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { enrollmentsAPI, progressAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import ProgressBar from '../ui/ProgressBar';
import Spinner from '../ui/Spinner';
import StatCard from '../ui/StatCard';
import ActionDialog from './ActionDialog';
import { formatDate } from '../../utils/format';
import Initials from './Initials';

function StudentRow({ enrollment, totalLessons, onIssue }) {
  const { FullName, Email, Status, CertificateIssued } = enrollment;
  const isCompleted = Status === 'Completed';

  return (
    <li className="grid items-center gap-x-6 gap-y-3 py-4 md:grid-cols-[2fr_2fr_1fr]">
      <div className="flex min-w-0 items-start gap-3">
        <Initials name={FullName} />
        <div className="min-w-0">
          <p className="break-words font-medium text-text-dark">{FullName}</p>
          <p className="break-words text-sm text-text-muted">{Email}</p>
          <p className="text-sm text-text-muted">Enrolled {formatDate(enrollment.EnrollDate)}</p>
        </div>
      </div>
      <ProgressBar
        value={enrollment.ProgressPercentage}
        label={`${enrollment.LessonsCompleted} of ${totalLessons} lessons`}
      />
      <div className="flex flex-wrap items-center gap-2 md:justify-end">
        {CertificateIssued ? (
          <Badge variant="success" size="sm">
            Certificate issued
          </Badge>
        ) : (
          <Badge variant={isCompleted ? 'success' : 'info'} size="sm">
            {Status}
          </Badge>
        )}
        {isCompleted && !CertificateIssued && (
          <Button variant="outline" size="sm" icon="award" onClick={onIssue}>
            Issue certificate
          </Button>
        )}
      </div>
    </li>
  );
}

export default function StudentsTab({ course }) {
  const { CourseID: courseId } = course;
  const [certifying, setCertifying] = useState(null);
  const { data, loading, error, reload } = useAsync(
    async () => (await progressAPI.getCourseEnrollmentProgress(courseId)).data,
    [courseId]
  );

  if (loading) return <Spinner centered />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;

  const { courseStats, enrollments } = data;
  if (enrollments.length === 0) {
    return (
      <EmptyState
        icon="users"
        title="No students yet"
        description={
          course.Status === 'Published'
            ? 'Students appear here as soon as they enroll.'
            : 'Publish the course so that students can find it and enroll.'
        }
      />
    );
  }

  return (
    <>
      <div className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon="users" label="Students" value={courseStats.TotalStudents} />
        <StatCard icon="chart" label="Average progress" value={`${Math.round(courseStats.AverageProgress)}%`} />
        <StatCard icon="check-circle" label="Completed" value={courseStats.CompletedStudents} />
      </div>
      <Card>
        <h2 className="mb-2 text-lg font-semibold text-text-dark">Enrolled students</h2>
        <ul className="divide-y divide-border">
          {enrollments.map((enrollment) => (
            <StudentRow
              key={enrollment.EnrollmentID}
              enrollment={enrollment}
              totalLessons={courseStats.TotalLessons}
              onIssue={() => setCertifying(enrollment)}
            />
          ))}
        </ul>
      </Card>

      {certifying && (
        <ActionDialog
          title="Issue certificate?"
          message={`${certifying.FullName} will receive a certificate for "${course.Title}". This cannot be undone.`}
          confirmLabel="Issue certificate"
          variant="primary"
          successMessage={`Certificate issued to ${certifying.FullName}`}
          action={async () => {
            await enrollmentsAPI.issueCertificate(certifying.EnrollmentID);
            await reload();
          }}
          onClose={() => setCertifying(null)}
        />
      )}
    </>
  );
}

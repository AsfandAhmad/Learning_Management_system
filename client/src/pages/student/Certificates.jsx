import { useState } from 'react';
import { studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import CertificateDialog from '../../components/student/CertificateDialog';
import { formatDate } from '../../utils/format';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Icon from '../../components/ui/Icon';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

async function loadCertificates() {
  const [certificates, courses] = await Promise.all([studentAPI.getCertificates(), studentAPI.getCourses()]);
  return {
    certificates: certificates.data,
    awaiting: courses.data.filter((course) => course.Status === 'Completed' && !course.CertificateIssued),
  };
}

function CertificateCard({ certificate, onView }) {
  return (
    <Card className="flex h-full flex-col">
      <Icon name="award" className="h-10 w-10 text-primary" />
      <h2 className="mt-4 break-words text-lg font-semibold text-text-dark">{certificate.CourseTitle}</h2>
      <p className="text-sm text-text-muted">{certificate.TeacherName}</p>
      <p className="mt-2 text-sm text-text-muted">Issued {formatDate(certificate.IssueDate)}</p>
      <div className="mt-auto pt-4">
        <Button variant="outline" fullWidth onClick={onView} aria-label={`View certificate for ${certificate.CourseTitle}`}>
          View certificate
        </Button>
      </div>
    </Card>
  );
}

function CertificatesContent({ certificates, awaiting }) {
  const [opened, setOpened] = useState(null);

  return (
    <div className="space-y-8">
      {certificates.length > 0 ? (
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {certificates.map((certificate) => (
            <li key={certificate.CertificateID}>
              <CertificateCard certificate={certificate} onView={() => setOpened(certificate)} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon="award"
          title="No certificates yet"
          description="Complete every lesson of a course, and its instructor can issue your certificate."
          action={<Button to="/student/dashboard">Go to my courses</Button>}
        />
      )}

      {awaiting.length > 0 && (
        <section>
          <h2 className="mb-4 text-xl font-bold text-text-dark">Waiting for the instructor</h2>
          <Card>
            <ul className="-my-3 divide-y divide-border">
              {awaiting.map((course) => (
                <li key={course.CourseID} className="py-3">
                  <p className="break-words font-semibold text-text-dark">{course.Title}</p>
                  <p className="text-sm text-text-muted">
                    Completed {formatDate(course.CompletionDate)}. {course.TeacherName} has not issued the certificate yet.
                  </p>
                </li>
              ))}
            </ul>
          </Card>
        </section>
      )}

      {opened && <CertificateDialog certificate={opened} onClose={() => setOpened(null)} />}
    </div>
  );
}

export default function Certificates() {
  const { data, loading, error, reload } = useAsync(loadCertificates);

  return (
    <>
      <PageHeader title="Certificates" subtitle="Certificates for the courses you have completed." />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && <CertificatesContent {...data} />}
    </>
  );
}

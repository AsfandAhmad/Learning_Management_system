import { useState } from 'react';
import { studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import CertificateCard from '../../components/student/CertificateCard';
import CertificateDialog from '../../components/student/CertificateDialog';
import SectionHeading from '../../components/student/SectionHeading';
import useTour from '../../components/tour/useTour';
import { formatDate } from '../../utils/format';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

const TOUR = [
  {
    target: '[data-tour="main-nav"]',
    title: 'Find your way',
    text: 'Your dashboard shows the courses you still have to finish.',
  },
  {
    target: '[data-tour="certificates"]',
    title: 'Your certificates',
    text: 'Open a certificate to print it or save it as a PDF.',
  },
  {
    target: '[data-tour="awaiting"]',
    title: 'Still on the way',
    text: 'Courses you have finished whose instructor has not issued the certificate yet.',
  },
];

async function loadCertificates() {
  const [certificates, courses] = await Promise.all([studentAPI.getCertificates(), studentAPI.getCourses()]);
  return {
    certificates: certificates.data,
    awaiting: courses.data.filter((course) => course.Status === 'Completed' && !course.CertificateIssued),
  };
}

function CertificatesContent({ certificates, awaiting }) {
  const [opened, setOpened] = useState(null);

  return (
    <div className="space-y-10">
      <div data-tour="certificates">
        {certificates.length > 0 ? (
          <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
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
      </div>

      {awaiting.length > 0 && (
        <section data-tour="awaiting">
          <SectionHeading title="Waiting for the instructor" icon="clock" />
          <Card>
            <ul className="-my-3 divide-y divide-border">
              {awaiting.map((course) => (
                <li key={course.CourseID} className="py-3">
                  <p className="break-words font-semibold text-text-dark">{course.Title}</p>
                  <p className="text-sm text-text-muted">
                    {course.CompletionDate && `Completed ${formatDate(course.CompletionDate)}. `}
                    {course.TeacherName} has not issued the certificate yet.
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
  useTour('student-certificates', TOUR);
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

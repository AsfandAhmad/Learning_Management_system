import Icon from '../ui/Icon';
import { formatDate } from '../../utils/format';

function Detail({ label, value }) {
  return (
    <div className="min-w-0 border-t border-border-strong px-4 pt-3">
      <dt className="text-text-muted">{label}</dt>
      <dd className="break-words font-semibold">{value}</dd>
    </div>
  );
}

/** Also printed, where the light colours apply; it relies on lines rather than fills, which printers leave out. */
export default function CertificateSheet({ certificate }) {
  return (
    <div className="rounded-lg border-2 border-primary p-2 text-center text-text-dark">
      <div className="rounded border border-border-strong px-5 py-10 sm:px-10 sm:py-14">
        <p className="text-lg font-bold text-primary">NexLern</p>
        <p className="mt-6 text-2xl font-bold sm:text-4xl">Certificate of completion</p>
        <p className="mt-8 text-text-muted">This certifies that</p>
        <p className="mt-2 break-words text-2xl font-bold text-primary sm:text-3xl">{certificate.StudentName}</p>
        <p className="mt-6 text-text-muted">has completed the course</p>
        <p className="mt-2 break-words text-xl font-bold sm:text-2xl">{certificate.CourseTitle}</p>
        <Icon name="award" className="mx-auto mt-8 h-14 w-14 text-primary" />
        <dl className="mt-8 grid gap-6 text-sm sm:grid-cols-3 print:grid-cols-3">
          <Detail label="Instructor" value={certificate.TeacherName} />
          <Detail label="Issued" value={formatDate(certificate.IssueDate)} />
          <Detail label="Certificate number" value={certificate.CertificateID} />
        </dl>
      </div>
    </div>
  );
}

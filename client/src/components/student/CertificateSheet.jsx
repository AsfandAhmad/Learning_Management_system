import { formatDate } from '../../utils/format';

export default function CertificateSheet({ certificate }) {
  return (
    <div className="border-4 border-double border-primary px-6 py-10 text-center text-text-dark">
      <p className="font-bold text-primary">NexLern</p>
      <p className="mt-6 text-2xl font-bold sm:text-3xl">Certificate of completion</p>
      <p className="mt-6 text-text-muted">This certifies that</p>
      <p className="mt-1 break-words text-xl font-bold">{certificate.StudentName}</p>
      <p className="mt-4 text-text-muted">has completed the course</p>
      <p className="mt-1 break-words text-xl font-bold">{certificate.CourseTitle}</p>
      <dl className="mt-8 flex flex-wrap justify-center gap-x-10 gap-y-4 text-sm">
        <div>
          <dt className="text-text-muted">Instructor</dt>
          <dd className="font-semibold">{certificate.TeacherName}</dd>
        </div>
        <div>
          <dt className="text-text-muted">Issued</dt>
          <dd className="font-semibold">{formatDate(certificate.IssueDate)}</dd>
        </div>
        <div>
          <dt className="text-text-muted">Certificate number</dt>
          <dd className="font-semibold">{certificate.CertificateID}</dd>
        </div>
      </dl>
    </div>
  );
}

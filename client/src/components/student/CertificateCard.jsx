import Button from '../ui/Button';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import { formatDate } from '../../utils/format';

export default function CertificateCard({ certificate, onView }) {
  const { CourseTitle, TeacherName, IssueDate } = certificate;

  return (
    <Card hover className="flex h-full flex-col">
      <div className="flex flex-1 flex-col items-center rounded-lg border-2 border-double border-primary bg-surface-raised px-5 py-8 text-center">
        <span className="rounded-full bg-primary p-3 text-white shadow-[0_0_24px_var(--glow)]">
          <Icon name="award" className="h-9 w-9" />
        </span>
        <p className="mt-5 text-sm text-text-muted">Certificate of completion</p>
        <h2 className="mt-1 break-words text-xl font-bold text-text-dark">{CourseTitle}</h2>
        <p className="mt-3 text-sm text-text-muted">{TeacherName}</p>
        <p className="text-sm text-text-muted">Issued {formatDate(IssueDate)}</p>
      </div>
      <Button variant="outline" fullWidth onClick={onView} aria-label={`View certificate for ${CourseTitle}`} className="mt-5">
        View certificate
      </Button>
    </Card>
  );
}

import Badge from '../ui/Badge';

const VARIANTS = { Published: 'success', Draft: 'warning', Rejected: 'danger' };

export default function CourseStatusBadge({ status }) {
  return (
    <Badge size="sm" variant={VARIANTS[status]}>
      {status}
    </Badge>
  );
}

import Badge from '../ui/Badge';

const VARIANTS = {
  Pending: 'warning',
  Draft: 'warning',
  Approved: 'success',
  Active: 'success',
  Published: 'success',
  Completed: 'success',
  Rejected: 'danger',
  Blocked: 'danger',
};

export default function StatusBadge({ status }) {
  return (
    <Badge size="sm" variant={VARIANTS[status]}>
      {status}
    </Badge>
  );
}

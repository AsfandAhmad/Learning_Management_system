import Badge from '../ui/Badge';

const HIDDEN_LABELS = { Admin: 'Hidden by admin', Teacher: 'Hidden by teacher' };

export default function VisibilityBadge({ hiddenBy }) {
  return (
    <Badge size="sm" variant={hiddenBy ? 'warning' : 'success'} className="whitespace-nowrap">
      {hiddenBy ? HIDDEN_LABELS[hiddenBy] : 'Visible'}
    </Badge>
  );
}

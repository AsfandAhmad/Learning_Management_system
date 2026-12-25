import Card from './Card';
import Icon from './Icon';

/** `icon` is an Icon name. */
export default function StatCard({ label, value, icon }) {
  return (
    <Card className="flex items-center gap-4">
      {icon && (
        <span className="shrink-0 rounded-lg bg-primary-light p-3 text-primary">
          <Icon name={icon} className="h-6 w-6" />
        </span>
      )}
      <div className="min-w-0">
        <p className="text-sm text-text-muted">{label}</p>
        <p className="break-words text-2xl font-bold text-text-dark">{value}</p>
      </div>
    </Card>
  );
}

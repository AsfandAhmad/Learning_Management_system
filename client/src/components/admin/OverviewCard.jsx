import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import Icon from '../ui/Icon';

/** One total with its breakdown. `counts`: [[status, count]], each a link to that filter of the list at `path`. */
export default function OverviewCard({ label, value, icon, path, counts, note }) {
  return (
    <Card className="flex flex-col">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h2 className="text-sm font-medium text-text-muted">
            {path ? (
              <Link to={path} className="rounded hover:text-link hover:underline">
                {label}
              </Link>
            ) : (
              label
            )}
          </h2>
          <p className="mt-1 text-4xl font-bold text-text-dark">{value}</p>
        </div>
        <span className="rounded-lg bg-primary-light p-3 text-link">
          <Icon name={icon} className="h-6 w-6" />
        </span>
      </div>
      {counts && (
        <ul className="mt-5 space-y-1 border-t border-border pt-3 text-sm">
          {counts.map(([status, count]) => (
            <li key={status}>
              <Link
                to={`${path}?status=${status}`}
                className="-mx-2 flex justify-between gap-4 rounded-md px-2 py-1 text-text-muted hover:bg-primary-light hover:text-link"
              >
                {status}
                <span className="font-semibold text-text-dark">{count}</span>
              </Link>
            </li>
          ))}
        </ul>
      )}
      {note && <p className="mt-5 border-t border-border pt-4 text-sm text-text-muted">{note}</p>}
    </Card>
  );
}

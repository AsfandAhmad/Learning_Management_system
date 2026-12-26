import { Link } from 'react-router-dom';
import Card, { CardTitle } from '../ui/Card';
import Icon from '../ui/Icon';

/** `actions`: [{ to, icon, title, text }]. */
export default function QuickActions({ actions }) {
  return (
    <Card>
      <CardTitle className="mb-5">Quick actions</CardTitle>
      <ul data-tour="quick-actions" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map(({ to, icon, title, text }) => (
          <li key={title}>
            <Link
              to={to}
              className="hover-lift flex h-full items-center gap-4 rounded-lg border border-border-strong bg-surface-raised p-4"
            >
              <span className="shrink-0 rounded-lg bg-primary p-2.5 text-white">
                <Icon name={icon} />
              </span>
              <span className="min-w-0">
                <span className="block font-semibold text-text-dark">{title}</span>
                <span className="block text-sm text-text-muted">{text}</span>
              </span>
            </Link>
          </li>
        ))}
      </ul>
    </Card>
  );
}

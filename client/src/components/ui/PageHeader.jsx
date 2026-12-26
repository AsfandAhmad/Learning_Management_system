import { Link } from 'react-router-dom';
import useDocumentTitle from '../../hooks/useDocumentTitle';
import Icon from './Icon';

/** Also sets the browser tab title. A breadcrumb without `to` is the current page. */
export default function PageHeader({ title, subtitle, actions, breadcrumbs = [] }) {
  useDocumentTitle(title);

  return (
    <div className="mb-6">
      {breadcrumbs.length > 0 && (
        <nav aria-label="Breadcrumb" className="mb-3">
          <ol className="flex flex-wrap items-center gap-1 text-sm text-text-muted">
            {breadcrumbs.map(({ label, to }, index) => (
              <li key={`${index}-${label}`} className="flex min-w-0 items-center gap-1">
                {index > 0 && <Icon name="chevron-right" className="h-4 w-4 shrink-0" />}
                {to ? (
                  <Link to={to} className="rounded hover:text-primary hover:underline">
                    {label}
                  </Link>
                ) : (
                  <span aria-current="page" className="break-words text-text-dark">
                    {label}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
      )}
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h1 className="break-words text-glow text-2xl font-bold text-text-dark sm:text-3xl">{title}</h1>
          {subtitle && <p className="mt-1 text-text-muted">{subtitle}</p>}
        </div>
        {actions && <div className="flex flex-wrap gap-3">{actions}</div>}
      </div>
    </div>
  );
}

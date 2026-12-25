import Icon from './Icon';

/** `action` is a node, usually a Button. */
export default function EmptyState({ title, description, action, icon = 'inbox' }) {
  return (
    <div className="flex flex-col items-center rounded-xl border border-dashed border-border-strong bg-surface-card px-6 py-12 text-center">
      <span className="mb-4 rounded-full bg-primary-light p-3 text-primary">
        <Icon name={icon} className="h-7 w-7" />
      </span>
      <p className="text-lg font-semibold text-text-dark">{title}</p>
      {description && <p className="mt-1 max-w-md text-sm text-text-muted">{description}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

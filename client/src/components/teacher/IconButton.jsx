import Icon from '../ui/Icon';

export default function IconButton({ icon, label, danger = false, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`rounded-lg p-2.5 text-text-muted transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        danger
          ? 'enabled:hover:bg-danger-light enabled:hover:text-danger'
          : 'enabled:hover:bg-primary-light enabled:hover:text-link'
      }`}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}

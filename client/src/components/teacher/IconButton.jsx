import Icon from '../ui/Icon';

export default function IconButton({ icon, label, danger = false, ...props }) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`rounded-lg p-2 text-text-muted transition-colors disabled:cursor-not-allowed disabled:opacity-40 ${
        danger ? 'hover:bg-danger-light hover:text-danger' : 'hover:bg-primary-light hover:text-primary'
      }`}
      {...props}
    >
      <Icon name={icon} />
    </button>
  );
}

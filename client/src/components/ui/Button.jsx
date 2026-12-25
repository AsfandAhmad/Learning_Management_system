import { Link } from 'react-router-dom';
import Icon from './Icon';
import Spinner from './Spinner';

const VARIANTS = {
  primary: 'border-primary bg-primary text-white hover:border-primary-dark hover:bg-primary-dark',
  outline: 'border-primary bg-transparent text-primary hover:bg-primary-light',
  secondary: 'border-gray-200 bg-gray-200 text-text-dark hover:border-gray-300 hover:bg-gray-300',
  danger: 'border-danger bg-danger text-white hover:border-danger-dark hover:bg-danger-dark',
  ghost: 'border-transparent bg-transparent text-primary hover:bg-primary-light',
};

const SIZES = {
  sm: 'px-3 py-1.5 text-sm',
  md: 'px-5 py-2.5',
  lg: 'px-7 py-3.5 text-lg',
};

/** Renders a router link styled as a button when `to` is given. */
export default function Button({
  children,
  to,
  type = 'button',
  variant = 'primary',
  size = 'md',
  icon,
  fullWidth = false,
  loading = false,
  disabled = false,
  className = '',
  ...props
}) {
  const classes = [
    'inline-flex items-center justify-center gap-2 rounded-lg border-2 font-semibold transition-colors',
    'disabled:cursor-not-allowed disabled:opacity-50',
    VARIANTS[variant],
    SIZES[size],
    fullWidth ? 'w-full' : '',
    className,
  ].join(' ');

  const content = (
    <>
      {loading && <Spinner size="sm" label={null} className="text-current" />}
      {icon && !loading && <Icon name={icon} className="h-5 w-5 shrink-0" />}
      {children}
    </>
  );

  if (to) {
    return (
      <Link to={to} className={classes} {...props}>
        {content}
      </Link>
    );
  }

  return (
    <button type={type} disabled={disabled || loading} aria-busy={loading || undefined} className={classes} {...props}>
      {content}
    </button>
  );
}

const VARIANTS = {
  default: 'bg-surface-raised text-text-dark',
  primary: 'bg-primary-light text-primary',
  success: 'bg-success-light text-success',
  warning: 'bg-warning-light text-warning',
  danger: 'bg-danger-light text-danger',
  info: 'bg-info-light text-info',
  blue: 'bg-badge-blue text-white',
  orange: 'bg-badge-orange text-white',
  coral: 'bg-badge-coral text-white',
  teal: 'bg-badge-teal text-white',
  purple: 'bg-badge-purple text-white',
  green: 'bg-badge-green text-white',
};

const SIZES = {
  sm: 'px-2 py-0.5 text-xs',
  md: 'px-3 py-1 text-sm',
  lg: 'px-4 py-1.5 text-base',
};

export default function Badge({ children, variant = 'default', size = 'md', className = '' }) {
  return (
    <span className={`inline-flex items-center rounded-md font-semibold ${VARIANTS[variant]} ${SIZES[size]} ${className}`}>
      {children}
    </span>
  );
}

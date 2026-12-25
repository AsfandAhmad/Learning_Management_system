export default function Card({ children, className = '', hover = false, onClick }) {
  const handleKeyDown = (event) => {
    // Keys pressed on a control inside the card belong to that control.
    if (event.target !== event.currentTarget) return;
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault();
      onClick(event);
    }
  };
  const interactiveProps = onClick ? { role: 'button', tabIndex: 0, onClick, onKeyDown: handleKeyDown } : {};
  const classes = [
    'rounded-xl border border-border bg-surface-card p-4 shadow-sm sm:p-6',
    hover ? 'transition-shadow hover:border-primary hover:shadow-md' : '',
    onClick ? 'cursor-pointer' : '',
    className,
  ].join(' ');

  return (
    <div className={classes} {...interactiveProps}>
      {children}
    </div>
  );
}

export function CardHeader({ children, className = '' }) {
  return <div className={`mb-4 ${className}`}>{children}</div>;
}

export function CardTitle({ children, as = 'h2', className = '' }) {
  const Heading = as;
  return <Heading className={`text-lg font-semibold text-text-dark ${className}`}>{children}</Heading>;
}

export function CardContent({ children, className = '' }) {
  return <div className={className}>{children}</div>;
}

const SIZES = {
  sm: 'h-4 w-4 border-2',
  md: 'h-8 w-8 border-[3px]',
  lg: 'h-12 w-12 border-4',
};

/** `centered` fills a content area; `label={null}` makes it purely decorative. */
export default function Spinner({ size = 'md', label = 'Loading', centered = false, className = 'text-primary' }) {
  const spinner = (
    <span role={label ? 'status' : undefined} className={`inline-flex ${className}`}>
      <span
        aria-hidden="true"
        className={`animate-spin rounded-full border-current border-t-transparent ${SIZES[size]}`}
      />
      {label && <span className="sr-only">{label}</span>}
    </span>
  );

  if (!centered) return spinner;
  return <div className="flex min-h-64 items-center justify-center">{spinner}</div>;
}

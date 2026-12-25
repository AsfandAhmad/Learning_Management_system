export default function ProgressBar({ value, label }) {
  const percent = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));

  return (
    <div>
      <div className="mb-1 flex justify-between gap-3 text-sm text-text-muted">
        <span>{label}</span>
        <span className="font-semibold text-text-dark">{percent}%</span>
      </div>
      <div
        role="progressbar"
        aria-label={label || 'Progress'}
        aria-valuenow={percent}
        aria-valuemin={0}
        aria-valuemax={100}
        className="h-2 overflow-hidden rounded-full bg-primary-light"
      >
        <div className="h-full rounded-full bg-primary transition-[width]" style={{ width: `${percent}%` }} />
      </div>
    </div>
  );
}

const RADIUS = 42;
const LENGTH = 2 * Math.PI * RADIUS;

/** A percentage as a glowing ring. `label` says what it measures. */
export default function ProgressRing({ value, label, className = 'h-32 w-32' }) {
  const percent = Math.min(100, Math.max(0, Math.round(Number(value) || 0)));

  return (
    <div role="img" aria-label={`${label}: ${percent}%`} className={`relative shrink-0 ${className}`}>
      <svg viewBox="0 0 100 100" className="h-full w-full -rotate-90 overflow-visible">
        <circle cx="50" cy="50" r={RADIUS} fill="none" stroke="var(--primary-light)" strokeWidth="8" />
        {percent > 0 && (
          <circle
            cx="50"
            cy="50"
            r={RADIUS}
            fill="none"
            stroke="var(--neon)"
            strokeWidth="8"
            strokeLinecap="round"
            strokeDasharray={`${(percent / 100) * LENGTH} ${LENGTH}`}
            className="drop-shadow-[0_0_6px_var(--glow)]"
          />
        )}
      </svg>
      <span aria-hidden="true" className="absolute inset-0 flex items-center justify-center text-2xl font-bold text-text-dark">
        {percent}%
      </span>
    </div>
  );
}

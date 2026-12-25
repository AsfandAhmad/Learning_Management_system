const DATE_OPTIONS = { year: 'numeric', month: 'short', day: 'numeric' };
const TIME_OPTIONS = { hour: 'numeric', minute: '2-digit' };

// A bare calendar day would be read as midnight UTC, which is the previous day west of Greenwich.
const toDate = (value) => new Date(/^\d{4}-\d{2}-\d{2}$/.test(value) ? `${value}T00:00:00` : value);

/** Accepts a timestamp or a plain `YYYY-MM-DD` day. */
export const formatDate = (value) => (value ? toDate(value).toLocaleDateString(undefined, DATE_OPTIONS) : '');

export const formatDateTime = (value) =>
  value ? toDate(value).toLocaleString(undefined, { ...DATE_OPTIONS, ...TIME_OPTIONS }) : '';

/** Seconds as a clock: 4:05 or 1:04:05. */
export function formatClock(totalSeconds) {
  const seconds = Math.max(0, Math.floor(totalSeconds));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const rest = String(seconds % 60).padStart(2, '0');
  return hours ? `${hours}:${String(minutes).padStart(2, '0')}:${rest}` : `${minutes}:${rest}`;
}

/** Seconds as a rounded amount of time: 45 min or 2 h 10 min. */
export function formatDuration(totalSeconds) {
  const minutes = Math.round((Number(totalSeconds) || 0) / 60);
  if (minutes < 60) return `${minutes} min`;
  const rest = minutes % 60;
  return rest ? `${Math.floor(minutes / 60)} h ${rest} min` : `${Math.floor(minutes / 60)} h`;
}

export const formatPercent = (value) => (value === null || value === undefined ? '-' : `${Math.round(value)}%`);

/** countOf(2, 'lesson') is "2 lessons". */
export const countOf = (count, singular, plural = `${singular}s`) =>
  `${count ?? 0} ${Number(count) === 1 ? singular : plural}`;

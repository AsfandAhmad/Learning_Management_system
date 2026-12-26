/** Presentation shared by every chart. The colours are variables, so they follow the theme. */
export const AXIS_TEXT = { fill: 'var(--text-muted)', fontSize: 12 };
export const AXIS_LINE = { stroke: 'var(--border-strong)' };
export const GRID_LINE = 'var(--border)';
export const HOVER_FILL = { fill: 'var(--glow-soft)', stroke: 'none' };
export const PERCENT_TICKS = [0, 25, 50, 75, 100];
export const BAR_RADIUS = [4, 4, 0, 0];

/** The same thing keeps its colour in every chart. */
export const SERIES = {
  lessons: 'var(--chart-1)',
  quizzes: 'var(--chart-2)',
  assignments: 'var(--chart-3)',
};

/** A calendar day or a timestamp as "Dec 5". A bare day is read as local time, not as midnight UTC. */
export const formatShortDate = (value) =>
  new Date(value.length === 10 ? `${value}T00:00:00` : value).toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
  });

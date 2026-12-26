import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePrefersReducedMotion } from '../../../hooks/useMotion';
import { countOf, formatDate, formatPercent } from '../../../utils/format';
import ChartCard from './ChartCard';
import ChartTooltip from './ChartTooltip';
import {
  AXIS_LINE,
  AXIS_TEXT,
  BAR_RADIUS,
  GRID_LINE,
  HOVER_FILL,
  PERCENT_TICKS,
  formatShortDate,
} from './chartStyle';

const describe = ({ title, course, date, percentage }) => ({
  title,
  lines: [course, `${percentage}% on ${formatDate(date)}`],
});

/** Results in the order they came in. `results`: [{ title, course, date, percentage }], `noun`: what one is called. */
export default function ScoreChart({ title, results, noun, nameColumn, color, emptyText }) {
  const reducedMotion = usePrefersReducedMotion();
  const scores = results.map(({ percentage }) => percentage);
  const average = scores.reduce((sum, score) => sum + score, 0) / scores.length;
  // Several results can share a date, so the axis goes by position.
  const data = results.map((result, position) => ({ ...result, position }));

  return (
    <ChartCard
      title={title}
      summary={`${countOf(results.length, noun)}. Average ${formatPercent(average)}, best ${formatPercent(Math.max(...scores))}.`}
      emptyText={results.length === 0 && emptyText}
      columns={[nameColumn, 'Course', 'Date', 'Score']}
      rows={results.map((result) => [result.title, result.course, formatDate(result.date), `${result.percentage}%`])}
    >
      <ResponsiveContainer width="100%" height={240}>
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID_LINE} />
          <XAxis
            dataKey="position"
            tickFormatter={(position) => (data[position] ? formatShortDate(data[position].date) : '')}
            tick={AXIS_TEXT}
            axisLine={AXIS_LINE}
            tickLine={false}
            minTickGap={16}
          />
          <YAxis
            domain={[0, 100]}
            ticks={PERCENT_TICKS}
            tickFormatter={(value) => `${value}%`}
            width={44}
            tick={AXIS_TEXT}
            axisLine={false}
            tickLine={false}
          />
          <Tooltip cursor={HOVER_FILL} content={<ChartTooltip describe={describe} />} />
          <Bar
            dataKey="percentage"
            fill={color}
            radius={BAR_RADIUS}
            maxBarSize={24}
            minPointSize={2}
            isAnimationActive={!reducedMotion}
          />
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

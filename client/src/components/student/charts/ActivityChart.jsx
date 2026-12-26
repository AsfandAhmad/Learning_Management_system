import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import { usePrefersReducedMotion } from '../../../hooks/useMotion';
import { countOf } from '../../../utils/format';
import ChartCard from './ChartCard';
import ChartTooltip from './ChartTooltip';
import { AXIS_LINE, AXIS_TEXT, GRID_LINE, HOVER_FILL, SERIES, formatShortDate } from './chartStyle';

const KINDS = [
  { key: 'Lessons', color: SERIES.lessons, noun: 'lesson' },
  { key: 'Quizzes', color: SERIES.quizzes, noun: 'quiz', plural: 'quizzes' },
  { key: 'Submissions', color: SERIES.assignments, noun: 'submission' },
];
const DAYS_PER_WEEK = 7;

const totalOf = (days, key) => days.reduce((sum, day) => sum + day[key], 0);
const countKind = (row, { key, noun, plural }) => countOf(row[key], noun, plural);

/** Weeks end today, so the first one can be shorter than seven days. */
function groupByWeek(days) {
  const weeks = [];
  for (let end = days.length; end > 0; end -= DAYS_PER_WEEK) {
    const week = days.slice(Math.max(0, end - DAYS_PER_WEEK), end);
    weeks.unshift({
      Date: week[0].Date,
      LastDate: week.at(-1).Date,
      ...Object.fromEntries(KINDS.map(({ key }) => [key, totalOf(week, key)])),
    });
  }
  return weeks;
}

const periodOf = ({ Date: first, LastDate }) =>
  LastDate ? `${formatShortDate(first)} to ${formatShortDate(LastDate)}` : formatShortDate(first);

const describe = (row) => ({ title: periodOf(row), lines: KINDS.map((kind) => countKind(row, kind)) });

/** `activityByDay`: one row per day. Long ranges are drawn per week, since daily bars would be hair-thin. */
export default function ActivityChart({ activityByDay }) {
  const reducedMotion = usePrefersReducedMotion();
  const isWeekly = activityByDay.length > 31;
  const data = isWeekly ? groupByWeek(activityByDay) : activityByDay;
  const totals = Object.fromEntries(KINDS.map(({ key }) => [key, totalOf(activityByDay, key)]));
  const isEmpty = KINDS.every(({ key }) => totals[key] === 0);
  const [lessons, quizzes, submissions] = KINDS.map((kind) => countKind(totals, kind));

  return (
    <ChartCard
      title={isWeekly ? 'Activity per week' : 'Activity per day'}
      summary={`In the last ${activityByDay.length} days: ${lessons}, ${quizzes} and ${submissions}.`}
      emptyText={isEmpty && `Nothing in the last ${activityByDay.length} days. Open a lesson to get going.`}
      columns={[isWeekly ? 'Week' : 'Day', ...KINDS.map(({ key }) => key)]}
      rows={data.map((row) => [periodOf(row), ...KINDS.map(({ key }) => row[key])])}
      legend={KINDS.map(({ key, color }) => ({ label: key, color }))}
    >
      <ResponsiveContainer width="100%" height={260}>
        <BarChart data={data} margin={{ top: 8, right: 4, bottom: 0, left: 0 }}>
          <CartesianGrid vertical={false} stroke={GRID_LINE} />
          <XAxis
            dataKey="Date"
            tickFormatter={formatShortDate}
            tick={AXIS_TEXT}
            axisLine={AXIS_LINE}
            tickLine={false}
            minTickGap={24}
          />
          <YAxis allowDecimals={false} width={28} tick={AXIS_TEXT} axisLine={false} tickLine={false} />
          <Tooltip cursor={HOVER_FILL} content={<ChartTooltip describe={describe} />} />
          {KINDS.map(({ key, color }) => (
            <Bar
              key={key}
              dataKey={key}
              stackId="activity"
              fill={color}
              // The card colour separates the stacked parts.
              stroke="var(--surface-card)"
              strokeWidth={1}
              radius={2}
              maxBarSize={28}
              isAnimationActive={!reducedMotion}
            />
          ))}
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

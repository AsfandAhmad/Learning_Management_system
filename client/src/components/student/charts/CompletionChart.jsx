import { Bar, BarChart, LabelList, ResponsiveContainer, Text, Tooltip, XAxis, YAxis } from 'recharts';
import { usePrefersReducedMotion } from '../../../hooks/useMotion';
import { countOf } from '../../../utils/format';
import ChartCard from './ChartCard';
import ChartTooltip from './ChartTooltip';
import { AXIS_TEXT, HOVER_FILL, SERIES } from './chartStyle';

const ROW_HEIGHT = 52;
const TITLE_WIDTH = 116;

function CourseTick({ x, y, payload }) {
  return (
    <Text
      {...AXIS_TEXT}
      // Line breaks are measured with the style only, not with the fontSize attribute.
      style={{ fontSize: `${AXIS_TEXT.fontSize}px` }}
      x={x}
      y={y}
      width={TITLE_WIDTH - 8}
      maxLines={2}
      textAnchor="end"
      verticalAnchor="middle"
    >
      {payload.value}
    </Text>
  );
}

const describe = (course) => ({
  title: course.Title,
  lines: [`${course.ProgressPercentage}% complete`, `${course.LessonsCompleted} of ${countOf(course.TotalLessons, 'lesson')}`],
});

/** `courses`: rows of GET /student/progress */
export default function CompletionChart({ courses }) {
  const reducedMotion = usePrefersReducedMotion();
  const finished = courses.filter((course) => course.ProgressPercentage === 100).length;

  return (
    <ChartCard
      title="Course completion"
      summary={`You have finished ${finished} of ${countOf(courses.length, 'course')}.`}
      emptyText={courses.length === 0 && 'Enroll in a course to see how much of it you have completed.'}
      columns={['Course', 'Lessons', 'Complete']}
      rows={courses.map((course) => [
        course.Title,
        `${course.LessonsCompleted} of ${course.TotalLessons}`,
        `${course.ProgressPercentage}%`,
      ])}
    >
      <ResponsiveContainer width="100%" height={courses.length * ROW_HEIGHT + 8}>
        <BarChart data={courses} layout="vertical" margin={{ top: 4, right: 44, bottom: 4, left: 0 }}>
          <XAxis type="number" domain={[0, 100]} hide />
          <YAxis
            type="category"
            // Two courses can have the same title, so rows are told apart by id.
            dataKey="CourseID"
            width={TITLE_WIDTH}
            interval={0}
            axisLine={false}
            tickLine={false}
            tick={({ payload, ...tick }) => {
              const course = courses.find(({ CourseID }) => CourseID === payload.value);
              return <CourseTick {...tick} payload={{ value: course?.Title }} />;
            }}
          />
          <Tooltip cursor={HOVER_FILL} content={<ChartTooltip describe={describe} />} />
          <Bar
            dataKey="ProgressPercentage"
            fill={SERIES.lessons}
            background={{ fill: 'var(--primary-light)', radius: 4 }}
            radius={4}
            barSize={16}
            isAnimationActive={!reducedMotion}
          >
            <LabelList
              dataKey="ProgressPercentage"
              content={({ y, height, value, viewBox }) => (
                <text
                  x="100%"
                  y={(viewBox?.y ?? y) + (viewBox?.height ?? height) / 2}
                  dy="0.35em"
                  textAnchor="end"
                  fill="var(--text)"
                  fontSize={14}
                  fontWeight={600}
                >
                  {value}%
                </text>
              )}
            />
          </Bar>
        </BarChart>
      </ResponsiveContainer>
    </ChartCard>
  );
}

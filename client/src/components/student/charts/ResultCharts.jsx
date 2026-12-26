import { useState } from 'react';
import { progressAPI } from '../../../api/services';
import { getErrorMessage } from '../../../api/http';
import useAsync from '../../../hooks/useAsync';
import ErrorState from '../../ui/ErrorState';
import Spinner from '../../ui/Spinner';
import SectionHeading from '../SectionHeading';
import ActivityChart from './ActivityChart';
import ScoreChart from './ScoreChart';
import { SERIES } from './chartStyle';

const RANGES = [30, 90];

function RangeSwitch({ days, onChange }) {
  return (
    <div role="group" aria-label="Time range" data-tour="chart-range" className="glass flex gap-1 rounded-lg p-1">
      {RANGES.map((range) => (
        <button
          key={range}
          type="button"
          aria-pressed={range === days}
          onClick={() => onChange(range)}
          className={`rounded-md px-3 py-1.5 text-sm font-semibold ${
            range === days ? 'bg-primary text-white' : 'text-text-muted hover:bg-primary-light hover:text-text-dark'
          }`}
        >
          {range} days
        </button>
      ))}
    </div>
  );
}

function Charts({ activityByDay, quizScores, assignmentGrades }) {
  const period = `the last ${activityByDay.length} days`;

  return (
    <div className="grid gap-6 lg:grid-cols-2">
      <div className="min-w-0 lg:col-span-2">
        <ActivityChart activityByDay={activityByDay} />
      </div>
      <ScoreChart
        title="Quiz scores"
        noun="attempt"
        nameColumn="Quiz"
        color={SERIES.quizzes}
        emptyText={`No quizzes taken in ${period}.`}
        results={quizScores.map(({ QuizTitle, CourseTitle, SubmittedAt, Percentage }) => ({
          title: QuizTitle,
          course: CourseTitle,
          date: SubmittedAt,
          percentage: Percentage,
        }))}
      />
      <ScoreChart
        title="Assignment grades"
        noun="graded assignment"
        nameColumn="Assignment"
        color={SERIES.assignments}
        emptyText={`No assignments graded in ${period}.`}
        results={assignmentGrades.map(({ AssignmentTitle, CourseTitle, GradedAt, Percentage }) => ({
          title: AssignmentTitle,
          course: CourseTitle,
          date: GradedAt,
          percentage: Percentage,
        }))}
      />
    </div>
  );
}

/** Activity, quiz scores and assignment grades over the last 30 or 90 days. */
export default function ResultCharts() {
  const [days, setDays] = useState(RANGES[0]);
  const { data, loading, error, reload } = useAsync(async () => (await progressAPI.getStudentCharts(days)).data, [days]);

  return (
    <section>
      <SectionHeading title="Activity and results" icon="chart">
        <RangeSwitch days={days} onChange={setDays} />
      </SectionHeading>
      {/* Holds the height while another range loads, so the page does not jump. */}
      <div data-tour="result-charts" className={loading ? 'min-h-[46rem]' : undefined}>
        {loading && <Spinner centered />}
        {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
        {data && !error && <Charts {...data} />}
      </div>
    </section>
  );
}

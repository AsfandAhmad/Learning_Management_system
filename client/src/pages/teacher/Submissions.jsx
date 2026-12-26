import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { assignmentsAPI, coursesAPI } from '../../api/services';
import { countOf, formatDate } from '../../utils/format';
import GradeModal from '../../components/teacher/GradeModal';
import SubmissionCard from '../../components/teacher/SubmissionCard';
import useTour from '../../components/tour/useTour';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import StatCard from '../../components/ui/StatCard';
import useAsync from '../../hooks/useAsync';

const isGraded = ({ MarksObtained }) => MarksObtained !== null;

const FILTERS = {
  all: { label: 'All submissions', matches: () => true },
  ungraded: { label: 'To grade', matches: (submission) => !isGraded(submission) },
  graded: { label: 'Graded', matches: isGraded },
};
const FILTER_OPTIONS = Object.entries(FILTERS).map(([value, { label }]) => ({ value, label }));

async function loadSubmissions(courseId, assignmentId) {
  const [course, assignment, submissions] = await Promise.all([
    coursesAPI.getCourseById(courseId),
    assignmentsAPI.getAssignmentById(assignmentId),
    assignmentsAPI.getSubmissions(assignmentId),
  ]);
  return { course: course.data, assignment: assignment.data, submissions: submissions.data };
}

function averageMarks(graded) {
  if (graded.length === 0) return 'None yet';
  const average = graded.reduce((sum, { MarksObtained }) => sum + MarksObtained, 0) / graded.length;
  return Number(average.toFixed(1));
}

function SubmissionList({ assignment, submissions, onSaved }) {
  const [filter, setFilter] = useState('all');
  const [grading, setGrading] = useState(null);
  const graded = submissions.filter(isGraded);
  const visible = submissions.filter(FILTERS[filter].matches);

  if (submissions.length === 0) {
    return (
      <EmptyState
        icon="clipboard"
        title="No submissions yet"
        description="Work appears here as soon as a student hands it in."
      />
    );
  }

  return (
    <>
      <div data-tour="submission-totals" className="mb-6 grid gap-4 sm:grid-cols-3">
        <StatCard icon="clipboard" label="Submissions" value={submissions.length} />
        <StatCard icon="clock" label="To grade" value={submissions.length - graded.length} />
        <StatCard icon="chart" label="Average marks" value={averageMarks(graded)} />
      </div>
      <div data-tour="submission-filter" className="mb-4 sm:max-w-60">
        <Select
          label="Show"
          className=""
          placeholder={null}
          options={FILTER_OPTIONS}
          value={filter}
          onChange={(event) => setFilter(event.target.value)}
        />
      </div>
      {visible.length === 0 ? (
        <EmptyState icon="check-circle" title={filter === 'graded' ? 'Nothing graded yet' : 'Everything is graded'} />
      ) : (
        <ul data-tour="submission-list" className="space-y-4">
          {visible.map((submission) => (
            <li key={submission.SubmissionID}>
              <SubmissionCard
                submission={submission}
                maxMarks={assignment.MaxMarks}
                onGrade={() => setGrading(submission)}
              />
            </li>
          ))}
        </ul>
      )}
      {grading && (
        <GradeModal
          submission={grading}
          maxMarks={assignment.MaxMarks}
          onSaved={onSaved}
          onClose={() => setGrading(null)}
        />
      )}
    </>
  );
}

export default function Submissions() {
  const { courseId, assignmentId } = useParams();
  const { data, loading, error, reload } = useAsync(
    () => loadSubmissions(courseId, assignmentId),
    [courseId, assignmentId]
  );
  useTour('teacher-submissions', [
    {
      target: '[data-tour="submission-totals"]',
      title: 'How far you are',
      text: 'See how many students handed in work and how much is left to grade.',
    },
    {
      target: '[data-tour="submission-filter"]',
      title: 'Show only what you need',
      text: 'Choose "To grade" to see only the work you have not marked yet.',
    },
    {
      target: '[data-tour="submission-list"]',
      title: 'Read and grade',
      text: 'Open the work, then press "Grade submission" to give marks and feedback.',
    },
  ]);
  const assignment = data?.assignment;
  const subtitle =
    assignment &&
    [
      assignment.Title,
      assignment.DueDate ? `due ${formatDate(assignment.DueDate)}` : 'no due date',
      assignment.MaxMarks !== null && countOf(assignment.MaxMarks, 'mark'),
    ]
      .filter(Boolean)
      .join(', ');

  return (
    <>
      <PageHeader
        title="Submissions"
        subtitle={subtitle}
        breadcrumbs={[
          { label: 'My courses', to: '/teacher/courses' },
          { label: data?.course.Title ?? 'Course', to: `/teacher/courses/${courseId}?tab=assessments` },
          { label: assignment?.Title ?? 'Submissions' },
        ]}
      />
      {loading && <Spinner size="lg" centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && (
        <SubmissionList assignment={assignment} submissions={data.submissions} onSaved={reload} />
      )}
    </>
  );
}

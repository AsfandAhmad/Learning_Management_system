import { useState } from 'react';
import { useParams } from 'react-router-dom';
import { assignmentsAPI, coursesAPI } from '../../api/services';
import AssignmentFacts from '../../components/student/AssignmentFacts';
import GradeCard from '../../components/student/GradeCard';
import LoadError from '../../components/student/LoadError';
import SubmissionDetails from '../../components/student/SubmissionDetails';
import SubmissionForm from '../../components/student/SubmissionForm';
import { assignmentStatus, isClosed, isGraded } from '../../components/student/assignmentStatus';
import useTour from '../../components/tour/useTour';
import { formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card, { CardTitle } from '../../components/ui/Card';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useToast } from '../../context/ToastContext';
import useAsync from '../../hooks/useAsync';

const TOUR = [
  {
    target: '[data-tour="instructions"]',
    title: 'What to do',
    text: 'Read what the instructor asks for before you start.',
  },
  {
    target: '[data-tour="your-work"]',
    title: 'Hand in your work',
    text: 'Add your work here and submit it. You can replace it until it is graded.',
  },
  {
    target: '[data-tour="assignment-facts"]',
    title: 'Dates and marks',
    text: 'The due date, the marks and, once your work is graded, your result.',
  },
];

async function loadAssignment(courseId, assignmentId) {
  const [assignment, course] = await Promise.all([
    assignmentsAPI.getAssignmentById(assignmentId),
    coursesAPI.getCourseById(courseId),
  ]);
  return { assignment: assignment.data, course: course.data };
}

function YourWork({ assignment, onChange }) {
  const toast = useToast();
  const [isReplacing, setIsReplacing] = useState(false);
  const { Submission } = assignment;
  const closed = isClosed(assignment);
  const canReplace = Submission && !isGraded(Submission) && !closed;

  const handleSubmitted = async () => {
    toast.success(Submission ? 'Submission replaced.' : 'Assignment submitted.');
    await onChange();
    setIsReplacing(false);
  };

  if (!Submission && closed) {
    return <p className="text-text-muted">The due date has passed and late submissions are not accepted.</p>;
  }
  if (!Submission || isReplacing) {
    return (
      <SubmissionForm
        assignment={assignment}
        onSubmitted={handleSubmitted}
        onCancel={isReplacing ? () => setIsReplacing(false) : undefined}
      />
    );
  }
  return (
    <>
      <SubmissionDetails submission={Submission} />
      {canReplace && (
        <div className="mt-6 border-t border-border pt-4">
          <p className="mb-3 text-sm text-text-muted">You can replace your submission until it is graded.</p>
          <Button variant="outline" size="sm" icon="edit" onClick={() => setIsReplacing(true)}>
            Replace submission
          </Button>
        </div>
      )}
    </>
  );
}

export default function AssignmentSubmission() {
  useTour('student-assignment', TOUR);
  const { courseId, assignmentId } = useParams();
  const { data, loading, error, reload } = useAsync(
    () => loadAssignment(courseId, assignmentId),
    [courseId, assignmentId]
  );
  const backTo = `/student/course/${courseId}?tab=assignments`;

  if (loading) return <Spinner centered />;
  if (error) return <LoadError error={error} onRetry={reload} backTo={backTo} backLabel="Back to course" />;

  const { assignment, course } = data;
  const { DueDate, MaxMarks, Submission, IsPastDue } = assignment;
  const title = assignment.Title || 'Assignment';
  const status = assignmentStatus(assignment);
  const acceptsLate = Boolean(IsPastDue) && !Submission && !isClosed(assignment);

  return (
    <>
      <PageHeader
        title={title}
        subtitle={[DueDate ? `Due ${formatDate(DueDate)}` : 'No due date', MaxMarks && `${MaxMarks} marks`]
          .filter(Boolean)
          .join(' · ')}
        breadcrumbs={[
          { label: 'Dashboard', to: '/student/dashboard' },
          { label: course.Title, to: backTo },
          { label: title },
        ]}
        actions={<Badge variant={status.variant}>{status.label}</Badge>}
      />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <div data-tour="instructions">
            <Card>
              <CardTitle>Instructions</CardTitle>
              <p className="mt-3 whitespace-pre-wrap break-words leading-relaxed text-text-dark">
                {assignment.Description || 'The instructor has not added instructions.'}
              </p>
            </Card>
          </div>
          <div data-tour="your-work">
            <Card>
              <CardTitle className="mb-3">Your work</CardTitle>
              {acceptsLate && (
                <p className="mb-4 rounded-lg bg-warning-light p-3 text-sm text-warning">
                  The due date has passed. You can still submit, and your work will be marked as late.
                </p>
              )}
              <YourWork assignment={assignment} onChange={reload} />
            </Card>
          </div>
        </div>
        <div data-tour="assignment-facts" className="min-w-0 space-y-6">
          {isGraded(Submission) && <GradeCard submission={Submission} maxMarks={MaxMarks} />}
          <AssignmentFacts assignment={assignment} />
        </div>
      </div>
    </>
  );
}

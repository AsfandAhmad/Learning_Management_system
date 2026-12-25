import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { assignmentStatus, isClosed, isGraded } from './assignmentStatus';
import { formatDate } from '../../utils/format';

function actionLabel(assignment) {
  if (isGraded(assignment.Submission)) return 'View grade';
  if (assignment.Submission) return 'View submission';
  return isClosed(assignment) ? 'View assignment' : 'Submit assignment';
}

export default function AssignmentCard({ assignment, courseId }) {
  const { AssignmentID, Title, Description, DueDate, MaxMarks, Submission } = assignment;
  const status = assignmentStatus(assignment);
  const label = actionLabel(assignment);

  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-lg font-semibold text-text-dark">{Title}</h2>
        <Badge variant={status.variant} size="sm" className="shrink-0">
          {status.label}
        </Badge>
      </div>
      <p className="mt-1 text-sm text-text-muted">
        {DueDate ? `Due ${formatDate(DueDate)}` : 'No due date'}
        {MaxMarks ? ` · ${MaxMarks} marks` : ''}
      </p>
      {Description && <p className="mt-3 line-clamp-3 text-sm text-text-muted">{Description}</p>}
      {isGraded(Submission) && (
        <p className="mt-3 text-sm font-semibold text-text-dark">
          Grade: {Submission.MarksObtained}
          {MaxMarks ? ` of ${MaxMarks}` : ''}
        </p>
      )}
      <div className="mt-auto pt-4">
        <Button
          to={`/student/course/${courseId}/assignment/${AssignmentID}`}
          variant={Submission ? 'outline' : 'primary'}
          fullWidth
          aria-label={`${label}: ${Title}`}
        >
          {label}
        </Button>
      </div>
    </Card>
  );
}

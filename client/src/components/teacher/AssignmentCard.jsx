import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { countOf, formatDate } from '../../utils/format';
import IconButton from './IconButton';
import IconTile from './IconTile';

export default function AssignmentCard({ assignment, onEdit, onDelete }) {
  const { Title, DueDate, MaxMarks, SubmissionCount, GradedCount } = assignment;
  const ungraded = SubmissionCount - GradedCount;
  const details = [
    DueDate ? `due ${formatDate(DueDate)}` : 'no due date',
    MaxMarks !== null && countOf(MaxMarks, 'mark'),
    countOf(SubmissionCount, 'submission'),
  ].filter(Boolean);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <IconTile name="clipboard" />
        <div className="min-w-0 flex-1">
          <h3 className="break-words font-semibold text-text-dark">{Title}</h3>
          <p className="text-sm text-text-muted">{details.join(', ')}</p>
        </div>
        <div className="flex shrink-0">
          <IconButton icon="edit" label={`Edit ${Title}`} onClick={onEdit} />
          <IconButton icon="trash" danger label={`Delete ${Title}`} onClick={onDelete} />
        </div>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <Button
          to={`/teacher/courses/${assignment.CourseID}/assignments/${assignment.AssignmentID}/submissions`}
          variant="outline"
          size="sm"
          icon="clipboard"
          aria-label={`View submissions for ${Title}`}
        >
          View submissions
        </Button>
        {ungraded > 0 && (
          <Badge variant="warning" size="sm">
            {ungraded} to grade
          </Badge>
        )}
      </div>
    </Card>
  );
}

import { Link } from 'react-router-dom';
import { assignmentsAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import useAsync from '../../hooks/useAsync';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import Spinner from '../ui/Spinner';
import { assignmentStatus, isClosed } from './assignmentStatus';
import { formatDate } from '../../utils/format';

const MAX_SHOWN = 6;

/** Assignments with a due date that can still be handed in, soonest first. */
async function loadDeadlines(courses) {
  const lists = await Promise.all(
    courses.map(async (course) => {
      const { data } = await assignmentsAPI.getCourseAssignments(course.CourseID);
      return data.map((assignment) => ({ ...assignment, CourseTitle: course.Title }));
    })
  );
  return lists
    .flat()
    .filter((assignment) => assignment.DueDate && !assignment.Submission && !isClosed(assignment))
    .sort((a, b) => a.DueDate.localeCompare(b.DueDate))
    .slice(0, MAX_SHOWN);
}

export default function DeadlineList({ courses }) {
  const { data: deadlines, loading, error, reload } = useAsync(() => loadDeadlines(courses), [courses]);

  if (loading) return <Spinner centered />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;
  if (deadlines.length === 0) {
    return <EmptyState icon="calendar" title="Nothing due" description="You have no assignments waiting." />;
  }

  return (
    <Card>
      <ul className="-my-4 divide-y divide-border">
        {deadlines.map((assignment) => {
          const status = assignmentStatus(assignment);
          return (
            <li key={assignment.AssignmentID} className="relative py-4">
              <Link
                to={`/student/course/${assignment.CourseID}/assignment/${assignment.AssignmentID}`}
                className="break-words font-semibold text-text-dark after:absolute after:inset-0 after:rounded-lg hover:text-primary"
              >
                {assignment.Title}
              </Link>
              <p className="break-words text-sm text-text-muted">{assignment.CourseTitle}</p>
              <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-text-muted">
                <Badge variant={status.variant} size="sm">
                  {status.label}
                </Badge>
                {formatDate(assignment.DueDate)}
              </div>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

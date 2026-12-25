const DAY = 24 * 60 * 60 * 1000;

export const isGraded = (submission) => submission !== null && submission.MarksObtained !== null;

export const isClosed = (assignment) => Boolean(assignment.IsPastDue) && !assignment.AllowLateSubmission;

function daysUntil(dueDate) {
  const due = new Date(`${dueDate}T00:00:00`);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((due - today) / DAY);
}

/** Label and Badge variant describing where the student stands with an assignment. */
export function assignmentStatus(assignment) {
  const { Submission, DueDate, IsPastDue } = assignment;
  if (Submission) {
    return isGraded(Submission) ? { label: 'Graded', variant: 'success' } : { label: 'Submitted', variant: 'info' };
  }
  if (isClosed(assignment)) return { label: 'Closed', variant: 'danger' };
  if (IsPastDue) return { label: 'Overdue', variant: 'danger' };
  if (!DueDate) return { label: 'Not submitted', variant: 'default' };

  const days = daysUntil(DueDate);
  if (days <= 0) return { label: 'Due today', variant: 'warning' };
  if (days === 1) return { label: 'Due tomorrow', variant: 'warning' };
  return { label: `Due in ${days} days`, variant: days <= 3 ? 'warning' : 'default' };
}

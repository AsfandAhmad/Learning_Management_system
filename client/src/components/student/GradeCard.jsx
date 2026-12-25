import Card, { CardTitle } from '../ui/Card';
import { formatDate } from '../../utils/format';

export default function GradeCard({ submission, maxMarks }) {
  return (
    <Card>
      <CardTitle>Your grade</CardTitle>
      <p className="mt-3 text-3xl font-bold text-text-dark">
        {submission.MarksObtained}
        {maxMarks && <span className="text-lg font-semibold text-text-muted"> of {maxMarks}</span>}
      </p>
      {submission.GradedAt && <p className="text-sm text-text-muted">Graded {formatDate(submission.GradedAt)}</p>}
      <h3 className="mt-5 font-semibold text-text-dark">Feedback</h3>
      <p className="mt-1 whitespace-pre-wrap break-words text-text-muted">
        {submission.Feedback || 'The instructor did not leave feedback.'}
      </p>
    </Card>
  );
}

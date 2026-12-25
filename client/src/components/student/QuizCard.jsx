import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { countOf, formatDate } from '../../utils/format';

export default function QuizCard({ quiz, courseId }) {
  const { QuizID, Title, Description, QuestionCount, TimeLimit, TotalMarks, LastAttempt } = quiz;
  const details = [
    countOf(QuestionCount, 'question'),
    TimeLimit ? `${TimeLimit} min` : 'No time limit',
    TotalMarks ? countOf(TotalMarks, 'mark') : null,
  ].filter(Boolean);

  return (
    <Card className="flex h-full flex-col">
      <div className="flex items-start justify-between gap-3">
        <h2 className="min-w-0 break-words text-lg font-semibold text-text-dark">{Title}</h2>
        {LastAttempt && (
          <Badge variant="info" size="sm" className="shrink-0">
            Attempted
          </Badge>
        )}
      </div>
      <p className="mt-1 text-sm text-text-muted">{details.join(' · ')}</p>
      {Description && <p className="mt-3 line-clamp-3 text-sm text-text-muted">{Description}</p>}
      {LastAttempt && (
        <p className="mt-3 text-sm text-text-dark">
          Last score: {LastAttempt.Score} of {TotalMarks} on {formatDate(LastAttempt.SubmittedAt)}
        </p>
      )}
      <div className="mt-auto pt-4">
        {QuestionCount > 0 ? (
          <Button
            to={`/student/course/${courseId}/quiz/${QuizID}`}
            variant={LastAttempt ? 'outline' : 'primary'}
            fullWidth
            aria-label={`${LastAttempt ? 'Retake' : 'Start'} ${Title}`}
          >
            {LastAttempt ? 'Retake quiz' : 'Start quiz'}
          </Button>
        ) : (
          <p className="text-sm text-text-muted">This quiz has no questions yet.</p>
        )}
      </div>
    </Card>
  );
}

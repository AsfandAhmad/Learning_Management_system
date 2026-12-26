import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import { countOf, formatDate } from '../../utils/format';

export default function QuizCard({ quiz, courseId }) {
  const { QuizID, Title, Description, QuestionCount, TimeLimit, TotalMarks, LastAttempt } = quiz;
  const details = [
    countOf(QuestionCount, 'question'),
    TimeLimit ? `${TimeLimit} min` : 'No time limit',
    TotalMarks ? countOf(TotalMarks, 'mark') : null,
  ].filter(Boolean);

  return (
    <Card hover className="flex h-full flex-col">
      <div className="flex items-start gap-3">
        <span className="shrink-0 rounded-lg bg-primary-light p-2 text-primary">
          <Icon name="question" className="h-6 w-6" />
        </span>
        <h2 className="mt-1 min-w-0 flex-1 break-words text-lg font-semibold text-text-dark">{Title}</h2>
        {LastAttempt && (
          <Badge variant="info" size="sm" className="mt-1.5 shrink-0">
            Attempted
          </Badge>
        )}
      </div>
      <p className="mt-3 text-sm text-text-muted">{details.join(' · ')}</p>
      {Description && <p className="mt-3 line-clamp-3 text-sm text-text-muted">{Description}</p>}
      {LastAttempt && (
        <p className="mt-3 font-semibold text-text-dark">
          Last score: {LastAttempt.Score} of {TotalMarks} on {formatDate(LastAttempt.SubmittedAt)}
        </p>
      )}
      <div className="mt-auto pt-5">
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

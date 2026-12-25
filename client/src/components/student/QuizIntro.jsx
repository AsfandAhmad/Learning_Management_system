import Button from '../ui/Button';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import { countOf, formatDate } from '../../utils/format';

function Fact({ label, value }) {
  return (
    <div>
      <dt className="text-sm text-text-muted">{label}</dt>
      <dd className="text-lg font-semibold text-text-dark">{value}</dd>
    </div>
  );
}

export default function QuizIntro({ quiz, onStart }) {
  const { QuestionCount, TimeLimit, TotalMarks, PassingMarks, PassMark, Description, LastAttempt } = quiz;

  if (quiz.questions.length === 0) {
    return (
      <EmptyState icon="question" title="Not ready yet" description="The instructor has not added questions to this quiz." />
    );
  }

  return (
    <Card className="max-w-3xl">
      {Description && <p className="mb-6 whitespace-pre-wrap break-words text-text-dark">{Description}</p>}
      <dl className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        <Fact label="Questions" value={QuestionCount} />
        <Fact label="Time limit" value={TimeLimit ? `${TimeLimit} min` : 'None'} />
        <Fact label="Total marks" value={TotalMarks} />
        <Fact label="To pass" value={PassingMarks === null ? '50%' : countOf(PassMark, 'mark')} />
      </dl>
      {LastAttempt && (
        <p className="mt-6 text-text-dark">
          Your last score was {LastAttempt.Score} of {TotalMarks} on {formatDate(LastAttempt.SubmittedAt)}.
        </p>
      )}
      <p className="mt-6 text-sm text-text-muted">
        {TimeLimit
          ? 'The timer starts now and keeps running if you leave the page. Your answers are submitted when it ends.'
          : 'Take as long as you need. Submit when you are ready.'}
      </p>
      <Button onClick={onStart} className="mt-4">
        {LastAttempt ? 'Retake quiz' : 'Start quiz'}
      </Button>
    </Card>
  );
}

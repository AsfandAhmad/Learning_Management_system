import Button from '../ui/Button';
import Card, { CardTitle } from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import Fact from './Fact';
import { countOf, formatDate } from '../../utils/format';

export default function QuizIntro({ quiz, onStart }) {
  const { QuestionCount, TimeLimit, TotalMarks, PassingMarks, PassMark, Description, LastAttempt } = quiz;

  if (quiz.questions.length === 0) {
    return (
      <EmptyState icon="question" title="Not ready yet" description="The instructor has not added questions to this quiz." />
    );
  }

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardTitle>About this quiz</CardTitle>
        {Description && <p className="mt-3 whitespace-pre-wrap break-words text-text-muted">{Description}</p>}
        <dl data-tour="quiz-facts" className="mt-5 grid grid-cols-2 gap-3 sm:grid-cols-4">
          <Fact label="Questions" value={QuestionCount} />
          <Fact label="Time limit" value={TimeLimit ? `${TimeLimit} min` : 'None'} />
          <Fact label="Total marks" value={TotalMarks} />
          <Fact label="To pass" value={PassingMarks === null ? '50%' : countOf(PassMark, 'mark')} />
        </dl>
        {LastAttempt && (
          <p className="mt-5 text-text-dark">
            Your last score was {LastAttempt.Score} of {TotalMarks} on {formatDate(LastAttempt.SubmittedAt)}.
          </p>
        )}
      </Card>
      <Card>
        <CardTitle>{LastAttempt ? 'Try again?' : 'Ready to start?'}</CardTitle>
        <p className="mb-5 mt-3 text-text-muted">
          {TimeLimit
            ? 'The timer starts when you press the button and keeps running if you leave. Keep this page open until you submit: your answers are sent by themselves only while it is open.'
            : 'Take as long as you need. Submit when you are ready.'}
        </p>
        <div data-tour="quiz-start">
          <Button onClick={onStart} icon="play" size="lg" fullWidth>
            {LastAttempt ? 'Retake quiz' : 'Start quiz'}
          </Button>
        </div>
      </Card>
    </div>
  );
}

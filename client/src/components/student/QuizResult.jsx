import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import ProgressRing from './ProgressRing';
import SectionHeading from './SectionHeading';
import { getOptions } from './quizOptions';

function optionTag(key, { Selected, Correct }) {
  if (key === Correct) {
    return {
      label: key === Selected ? 'Your answer, correct' : 'Correct answer',
      className: 'border-success bg-success-light',
      textClass: 'text-success',
    };
  }
  if (key === Selected) {
    return { label: 'Your answer', className: 'border-danger bg-danger-light', textClass: 'text-danger' };
  }
  return { className: 'border-border' };
}

function ReviewedQuestion({ question, number, outcome }) {
  let status = { label: 'Incorrect', variant: 'danger' };
  if (outcome.IsCorrect) status = { label: 'Correct', variant: 'success' };
  else if (outcome.Selected === null) status = { label: 'Not answered', variant: 'warning' };

  return (
    <Card>
      <div className="flex items-start justify-between gap-4">
        <h3 className="min-w-0 whitespace-pre-wrap break-words font-semibold text-text-dark">
          {number}. {question.QuestionText}
        </h3>
        <Badge variant={status.variant} size="sm" className="shrink-0">
          {status.label}
        </Badge>
      </div>
      <ul className="mt-4 space-y-2">
        {getOptions(question).map(({ key, text }) => {
          const tag = optionTag(key, outcome);
          return (
            <li
              key={key}
              className={`flex flex-wrap justify-between gap-x-4 gap-y-1 rounded-lg border px-4 py-2.5 text-text-dark ${tag.className}`}
            >
              <span className="min-w-0 break-words">{text}</span>
              {tag.label && <span className={`text-sm font-semibold ${tag.textClass}`}>{tag.label}</span>}
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

export default function QuizResult({ questions, result, backTo, onRetake }) {
  const outcomes = new Map(result.results.map((outcome) => [outcome.QuestionID, outcome]));

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <Card className="lg:sticky lg:top-24">
        <div role="status" className="flex flex-col items-center text-center">
          <ProgressRing value={result.Percentage} label="Your score" className="h-36 w-36" />
          <Badge variant={result.Passed ? 'success' : 'danger'} className="mt-5">
            {result.Passed ? 'Passed' : 'Not passed'}
          </Badge>
          <p className="mt-3 text-lg text-text-dark">
            You scored {result.Score} of {result.TotalMarks} marks.
          </p>
        </div>
        <div className="mt-6 grid gap-3">
          <Button to={backTo}>Back to course</Button>
          <Button variant="outline" onClick={onRetake}>
            Retake quiz
          </Button>
        </div>
      </Card>
      <section data-tour="quiz-review" className="min-w-0 space-y-4 lg:col-span-2">
        <SectionHeading title="Review your answers" icon="clipboard" />
        {questions
          .filter(({ QuestionID }) => outcomes.has(QuestionID))
          .map((question, index) => (
            <ReviewedQuestion
              key={question.QuestionID}
              question={question}
              number={index + 1}
              outcome={outcomes.get(question.QuestionID)}
            />
          ))}
      </section>
    </div>
  );
}

import { useState } from 'react';
import Button from '../ui/Button';
import Card from '../ui/Card';
import ConfirmDialog from '../ui/ConfirmDialog';
import Icon from '../ui/Icon';
import { countOf, formatClock } from '../../utils/format';
import { getOptions } from './quizOptions';

const LOW_TIME = 60;

function Timer({ secondsLeft }) {
  const isLow = secondsLeft <= LOW_TIME;
  return (
    <>
      <p
        role="timer"
        className={`flex items-center gap-2 text-3xl font-bold tabular-nums ${
          isLow ? 'text-danger' : 'text-text-dark'
        }`}
      >
        <Icon name="clock" className="h-7 w-7" />
        <span className="sr-only">Time left</span>
        {formatClock(secondsLeft)}
      </p>
      <span role="status" className="sr-only">
        {isLow ? 'Less than one minute left' : ''}
      </span>
    </>
  );
}

function QuestionPicker({ questions, answers, currentIndex, onSelect }) {
  return (
    <nav aria-label="Questions" data-tour="quiz-questions">
      <ol className="flex flex-wrap gap-2">
        {questions.map(({ QuestionID }, index) => {
          const isAnswered = Boolean(answers[QuestionID]);
          return (
            <li key={QuestionID}>
              <button
                type="button"
                onClick={() => onSelect(index)}
                aria-current={index === currentIndex ? 'step' : undefined}
                aria-label={`Question ${index + 1}, ${isAnswered ? 'answered' : 'not answered'}`}
                className={`h-10 w-10 rounded-lg border-2 text-sm font-semibold ${
                  isAnswered ? 'bg-primary text-white' : 'bg-surface-input text-text-dark hover:border-primary'
                } ${index === currentIndex ? 'border-neon ring-2 ring-accent' : 'border-border-strong'}`}
              >
                {index + 1}
              </button>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}

function Question({ question, number, total, selected, onSelect, disabled }) {
  return (
    <fieldset disabled={disabled}>
      <legend className="w-full">
        <span className="flex justify-between gap-4 text-sm text-text-muted">
          <span>
            Question {number} of {total}
          </span>
          <span>{countOf(question.Marks, 'mark')}</span>
        </span>
        <span className="mt-2 block whitespace-pre-wrap break-words text-xl font-semibold text-text-dark">
          {question.QuestionText}
        </span>
      </legend>
      <div className="mt-6 space-y-3">
        {getOptions(question).map(({ key, text }) => (
          <label
            key={key}
            className={`flex cursor-pointer items-start gap-3 rounded-lg border-2 p-4 has-focus-visible:ring-2 has-focus-visible:ring-neon ${
              selected === key ? 'border-primary bg-primary-light' : 'border-border-strong bg-surface-input hover:border-primary'
            }`}
          >
            <input
              type="radio"
              name={`question-${question.QuestionID}`}
              value={key}
              checked={selected === key}
              onChange={() => onSelect(key)}
              className="mt-1 h-4 w-4 shrink-0 accent-primary"
            />
            <span className="min-w-0 break-words text-text-dark">{text}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

/** `run` is the result of useQuizAttempt with an attempt in progress. */
export default function QuizRunner({ questions, run }) {
  const { attempt, secondsLeft, isTimeUp, isSubmitting, error, answer, submit } = run;
  const [index, setIndex] = useState(0);
  const [isConfirming, setIsConfirming] = useState(false);

  const question = questions[index];
  const unanswered = questions.filter(({ QuestionID }) => !attempt.answers[QuestionID]).length;

  const confirmSubmit = async () => {
    await submit();
    setIsConfirming(false);
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <Card className="space-y-5 lg:sticky lg:top-24 lg:order-last">
        {secondsLeft !== null && <Timer secondsLeft={secondsLeft} />}
        <p className="text-text-muted">
          {questions.length - unanswered} of {questions.length} answered
        </p>
        <QuestionPicker questions={questions} answers={attempt.answers} currentIndex={index} onSelect={setIndex} />
      </Card>

      <Card className="min-w-0 space-y-6 lg:col-span-2">
        <Question
          key={question.QuestionID}
          question={question}
          number={index + 1}
          total={questions.length}
          selected={attempt.answers[question.QuestionID]}
          onSelect={(option) => answer(question.QuestionID, option)}
          disabled={isTimeUp || isSubmitting}
        />

        {isTimeUp && !error && (
          <p role="status" className="text-text-dark">
            Time is up. Submitting your answers.
          </p>
        )}
        {error && (
          <p role="alert" className="rounded-lg bg-danger-light p-3 text-sm text-danger">
            {error}
            <span className="block">Your answers are still here, so you can submit again.</span>
          </p>
        )}

        <div data-tour="quiz-controls" className="flex flex-wrap gap-3 border-t border-border pt-5">
          <Button variant="outline" icon="chevron-left" onClick={() => setIndex(index - 1)} disabled={index === 0}>
            Previous
          </Button>
          <Button variant="outline" onClick={() => setIndex(index + 1)} disabled={index === questions.length - 1}>
            Next
          </Button>
          <Button
            onClick={isTimeUp ? submit : () => setIsConfirming(true)}
            loading={isSubmitting}
            className="w-full sm:ml-auto sm:w-auto"
          >
            Submit quiz
          </Button>
        </div>
      </Card>

      <ConfirmDialog
        isOpen={isConfirming}
        title="Submit quiz?"
        message={
          unanswered > 0
            ? `You have ${countOf(unanswered, 'unanswered question')}. Unanswered questions score no marks.`
            : 'You have answered every question. You cannot change your answers after submitting.'
        }
        confirmLabel={unanswered > 0 ? 'Submit anyway' : 'Submit quiz'}
        variant={unanswered > 0 ? 'danger' : 'primary'}
        onConfirm={confirmSubmit}
        onClose={() => setIsConfirming(false)}
        loading={isSubmitting}
      />
    </div>
  );
}

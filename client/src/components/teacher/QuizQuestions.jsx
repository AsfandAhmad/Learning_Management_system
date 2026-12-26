import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { questionsAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';
import Icon from '../ui/Icon';
import Spinner from '../ui/Spinner';
import ActionDialog from './ActionDialog';
import { countOf } from '../../utils/format';
import IconButton from './IconButton';
import QuestionModal from './QuestionModal';

const LETTERS = ['A', 'B', 'C', 'D'];

function Question({ question, number, onEdit, onDelete }) {
  return (
    <li className="rounded-lg border border-border bg-surface-input p-4">
      <div className="flex items-start justify-between gap-3">
        <p className="min-w-0 whitespace-pre-line break-words font-medium text-text-dark">
          {number}. {question.QuestionText}
        </p>
        <div className="flex shrink-0">
          <IconButton icon="edit" label={`Edit question ${number}`} onClick={onEdit} />
          <IconButton icon="trash" danger label={`Delete question ${number}`} onClick={onDelete} />
        </div>
      </div>
      <ul className="mt-2 grid gap-1 text-sm sm:grid-cols-2">
        {LETTERS.map((letter) => {
          const isCorrect = letter === question.CorrectOption;
          return (
            <li
              key={letter}
              className={`flex min-w-0 items-start gap-1.5 ${isCorrect ? 'font-semibold text-success' : 'text-text-muted'}`}
            >
              <span className="min-w-0 break-words">
                {letter}. {question[`Option${letter}`]}
              </span>
              {isCorrect && (
                <>
                  <Icon name="check" className="mt-0.5 h-4 w-4 shrink-0" />
                  <span className="sr-only">Correct answer</span>
                </>
              )}
            </li>
          );
        })}
      </ul>
      <p className="mt-2 text-sm text-text-muted">{countOf(question.Marks ?? 1, 'mark')}</p>
    </li>
  );
}

/** `onChanged` refreshes the question count and total marks shown by the parent. */
export default function QuizQuestions({ courseId, quizId, onChanged }) {
  const [dialog, setDialog] = useState(null);
  const { data: questions, loading, error, reload } = useAsync(
    async () => (await questionsAPI.getQuestionsWithAnswerKey(courseId, quizId)).data,
    [courseId, quizId]
  );
  const refresh = () => Promise.all([reload(), onChanged()]);
  const closeDialog = () => setDialog(null);

  if (loading) return <Spinner centered />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;

  return (
    <div className="space-y-3">
      {questions.length === 0 ? (
        <p className="text-sm text-text-muted">No questions yet. Students cannot take this quiz until it has one.</p>
      ) : (
        <ol className="space-y-3">
          {questions.map((question, index) => (
            <Question
              key={question.QuestionID}
              question={question}
              number={index + 1}
              onEdit={() => setDialog({ type: 'edit', question })}
              onDelete={() => setDialog({ type: 'delete', question })}
            />
          ))}
        </ol>
      )}
      <Button variant="ghost" size="sm" icon="plus" onClick={() => setDialog({ type: 'edit', question: null })}>
        Add question
      </Button>

      {dialog?.type === 'edit' && (
        <QuestionModal
          courseId={courseId}
          quizId={quizId}
          question={dialog.question}
          onSaved={refresh}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ActionDialog
          title="Delete question?"
          message="The question is removed from this quiz. Scores of past attempts stay as they are."
          confirmLabel="Delete"
          successMessage="Question deleted"
          action={async () => {
            await questionsAPI.deleteQuestion(courseId, dialog.question.QuestionID);
            await refresh();
          }}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}

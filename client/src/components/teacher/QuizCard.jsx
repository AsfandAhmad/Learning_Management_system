import { useId } from 'react';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { countOf } from '../../utils/format';
import IconButton from './IconButton';
import IconTile from './IconTile';
import QuizQuestions from './QuizQuestions';

export default function QuizCard({ quiz, expanded, onToggle, onEdit, onDelete, onChanged }) {
  const panelId = useId();
  const hasQuestions = quiz.QuestionCount > 0;
  const details = [
    countOf(quiz.QuestionCount, 'question'),
    hasQuestions && countOf(quiz.TotalMarks, 'mark'),
    quiz.PassingMarks === null ? 'pass at half marks' : `pass at ${countOf(quiz.PassMark ?? quiz.PassingMarks, 'mark')}`,
    quiz.TimeLimit ? `${quiz.TimeLimit} min` : 'no time limit',
    countOf(quiz.AttemptCount, 'attempt'),
  ].filter(Boolean);

  return (
    <Card>
      <div className="flex items-start justify-between gap-3">
        <IconTile name="question" />
        <div className="min-w-0 flex-1">
          <h3 className="break-words font-semibold text-text-dark">{quiz.Title}</h3>
          <p className="text-sm text-text-muted">{details.join(', ')}</p>
        </div>
        <div className="flex shrink-0">
          <IconButton icon="edit" label={`Edit ${quiz.Title}`} onClick={onEdit} />
          <IconButton icon="trash" danger label={`Delete ${quiz.Title}`} onClick={onDelete} />
        </div>
      </div>
      {hasQuestions && quiz.PassingMarks > quiz.TotalMarks && (
        <Badge variant="warning" size="sm" className="mt-2">
          The saved pass mark ({quiz.PassingMarks}) is above the total, so it is used as a percentage
        </Badge>
      )}
      <Button
        variant="outline"
        size="sm"
        icon={expanded ? 'chevron-up' : 'chevron-down'}
        className="mt-4"
        aria-expanded={expanded}
        aria-controls={panelId}
        onClick={onToggle}
      >
        {expanded ? 'Hide questions' : 'Manage questions'}
      </Button>
      <div id={panelId} className={expanded ? 'mt-4' : ''}>
        {expanded && <QuizQuestions courseId={quiz.CourseID} quizId={quiz.QuizID} onChanged={onChanged} />}
      </div>
    </Card>
  );
}

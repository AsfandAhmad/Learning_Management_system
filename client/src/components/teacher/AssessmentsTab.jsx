import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { assignmentsAPI, quizzesAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import Spinner from '../ui/Spinner';
import ActionDialog from './ActionDialog';
import AssignmentCard from './AssignmentCard';
import AssignmentModal from './AssignmentModal';
import { countOf } from '../../utils/format';
import QuizCard from './QuizCard';
import QuizModal from './QuizModal';

function AssessmentList({ title, addLabel, onAdd, emptyIcon, emptyText, children }) {
  return (
    <section>
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-xl font-semibold text-text-dark">{title}</h2>
        <Button variant="outline" size="sm" icon="plus" onClick={onAdd}>
          {addLabel}
        </Button>
      </div>
      {children.length > 0 ? (
        <div className="space-y-4">{children}</div>
      ) : (
        <EmptyState icon={emptyIcon} title={`No ${title.toLowerCase()} yet`} description={emptyText} />
      )}
    </section>
  );
}

/** `dialog` is { type: 'quiz' | 'assignment', item } to edit (item null to add), or { type: 'delete', ... }. */
export default function AssessmentsTab({ course }) {
  const { CourseID: courseId } = course;
  const [dialog, setDialog] = useState(null);
  const [openQuizId, setOpenQuizId] = useState(null);
  const { data, loading, error, reload } = useAsync(async () => {
    const [quizzes, assignments] = await Promise.all([
      quizzesAPI.getCourseQuizzes(courseId),
      assignmentsAPI.getCourseAssignments(courseId),
    ]);
    return { quizzes: quizzes.data, assignments: assignments.data };
  }, [courseId]);
  const closeDialog = () => setDialog(null);

  if (loading) return <Spinner centered />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;

  const askToDelete = (what, title, work, request) =>
    setDialog({
      type: 'delete',
      title: `Delete ${what}?`,
      message: `"${title}"${work ? ` and its ${work}` : ''} will be permanently deleted.`,
      successMessage: `${what === 'quiz' ? 'Quiz' : 'Assignment'} deleted`,
      action: async () => {
        await request();
        await reload();
      },
    });

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <AssessmentList
        title="Quizzes"
        addLabel="Add quiz"
        onAdd={() => setDialog({ type: 'quiz', item: null })}
        emptyIcon="question"
        emptyText="Quizzes are multiple choice and marked automatically."
      >
        {data.quizzes.map((quiz) => (
          <QuizCard
            key={quiz.QuizID}
            quiz={quiz}
            expanded={openQuizId === quiz.QuizID}
            onToggle={() => setOpenQuizId((current) => (current === quiz.QuizID ? null : quiz.QuizID))}
            onEdit={() => setDialog({ type: 'quiz', item: quiz })}
            onDelete={() =>
              askToDelete('quiz', quiz.Title, quiz.AttemptCount > 0 && countOf(quiz.AttemptCount, 'attempt'), () =>
                quizzesAPI.deleteQuiz(quiz.QuizID)
              )
            }
            onChanged={reload}
          />
        ))}
      </AssessmentList>

      <AssessmentList
        title="Assignments"
        addLabel="Add assignment"
        onAdd={() => setDialog({ type: 'assignment', item: null })}
        emptyIcon="clipboard"
        emptyText="Students hand in a file, text or a link, and you grade it."
      >
        {data.assignments.map((assignment) => (
          <AssignmentCard
            key={assignment.AssignmentID}
            assignment={assignment}
            onEdit={() => setDialog({ type: 'assignment', item: assignment })}
            onDelete={() =>
              askToDelete(
                'assignment',
                assignment.Title,
                assignment.SubmissionCount > 0 && countOf(assignment.SubmissionCount, 'submission'),
                () => assignmentsAPI.deleteAssignment(assignment.AssignmentID)
              )
            }
          />
        ))}
      </AssessmentList>

      {dialog?.type === 'quiz' && (
        <QuizModal
          courseId={courseId}
          quiz={dialog.item}
          onSaved={async (quizId) => {
            await reload();
            if (!dialog.item) setOpenQuizId(quizId);
          }}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'assignment' && (
        <AssignmentModal course={course} assignment={dialog.item} onSaved={reload} onClose={closeDialog} />
      )}
      {dialog?.type === 'delete' && (
        <ActionDialog
          title={dialog.title}
          message={dialog.message}
          confirmLabel="Delete"
          successMessage={dialog.successMessage}
          action={dialog.action}
          onClose={closeDialog}
        />
      )}
    </div>
  );
}

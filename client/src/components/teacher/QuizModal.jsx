import { quizzesAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Textarea from '../ui/Textarea';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import useForm from '../../hooks/useForm';
import { collectErrors, numberOrNull, requiredText, wholeNumber } from '../../utils/validation';

const validate = (values) =>
  collectErrors({
    title: requiredText(values.title, 'Title', 150),
    timeLimit: wholeNumber(values.timeLimit, { min: 1, max: 1440 }),
    passingMarks: wholeNumber(values.passingMarks),
  });

/** Edits `quiz`, or adds one to the course when it is null. `onSaved(quizId)` runs after a successful save. */
export default function QuizModal({ courseId, quiz, onSaved, onClose }) {
  const toast = useToast();
  const { field, formError, saving, isDirty, handleSubmit } = useForm({
    initial: {
      title: quiz?.Title ?? '',
      description: quiz?.Description ?? '',
      timeLimit: quiz ? quiz.TimeLimit ?? '' : 30,
      passingMarks: quiz?.PassingMarks ?? '',
    },
    validate,
    onSubmit: async (values) => {
      const payload = {
        Title: values.title.trim(),
        Description: values.description.trim() || null,
        TimeLimit: numberOrNull(values.timeLimit),
        PassingMarks: numberOrNull(values.passingMarks),
      };
      let quizId = quiz?.QuizID;
      if (quiz) await quizzesAPI.updateQuiz(quizId, payload);
      else quizId = (await quizzesAPI.createQuiz(courseId, payload)).data.QuizID;
      toast.success(quiz ? 'Quiz updated' : 'Quiz created. Now add its questions.');
      await onSaved(quizId);
      onClose();
    },
  });

  const passingHint = quiz?.QuestionCount
    ? `Out of ${quiz.TotalMarks}. Leave empty to pass at half marks.`
    : 'In marks, not percent. Leave empty to pass at half marks.';

  return (
    <Modal isOpen onClose={onClose} isDirty={isDirty} title={quiz ? 'Edit quiz' : 'Add a quiz'}>
      <form onSubmit={handleSubmit} noValidate>
        <FormError message={formError} />
        <Input label="Title" required placeholder="HTML basics" {...field('title')} />
        <Textarea label="Description" rows={3} {...field('description')} />
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Input
            label="Time limit (minutes)"
            type="number"
            min="1"
            hint="Leave empty for no limit."
            {...field('timeLimit')}
          />
          <Input label="Pass mark" type="number" min="0" hint={passingHint} {...field('passingMarks')} />
        </div>
        <FormActions submitLabel={quiz ? 'Save quiz' : 'Create quiz'} saving={saving} onCancel={onClose} />
      </form>
    </Modal>
  );
}

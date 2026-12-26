import { questionsAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import useForm from '../../hooks/useForm';
import { collectErrors, requiredNumber, requiredText } from '../../utils/validation';

const LETTERS = ['A', 'B', 'C', 'D'];
const CORRECT_OPTIONS = LETTERS.map((letter) => ({ value: letter, label: `Option ${letter}` }));

const validate = (values) =>
  collectErrors({
    QuestionText: requiredText(values.QuestionText, 'Question', 16000),
    ...Object.fromEntries(
      LETTERS.map((letter) => [`Option${letter}`, requiredText(values[`Option${letter}`], `Option ${letter}`, 255)])
    ),
    CorrectOption: !values.CorrectOption && 'Choose the correct answer',
    Marks: requiredNumber(values.Marks, 'Marks', { min: 1, max: 1000 }),
  });

/** Edits `question`, or adds one to the quiz when it is null. */
export default function QuestionModal({ courseId, quizId, question, onSaved, onClose }) {
  const toast = useToast();
  const { field, formError, saving, isDirty, handleSubmit } = useForm({
    initial: {
      QuestionText: question?.QuestionText ?? '',
      OptionA: question?.OptionA ?? '',
      OptionB: question?.OptionB ?? '',
      OptionC: question?.OptionC ?? '',
      OptionD: question?.OptionD ?? '',
      CorrectOption: question?.CorrectOption ?? '',
      Marks: question?.Marks ?? 1,
    },
    validate,
    onSubmit: async (values) => {
      const payload = { ...values, Marks: Number(values.Marks) };
      if (question) await questionsAPI.updateQuestion(courseId, question.QuestionID, payload);
      else await questionsAPI.createQuestion(courseId, quizId, payload);
      toast.success(question ? 'Question updated' : 'Question added');
      await onSaved();
      onClose();
    },
  });

  return (
    <Modal isOpen onClose={onClose} isDirty={isDirty} title={question ? 'Edit question' : 'Add a question'}>
      <form onSubmit={handleSubmit} noValidate>
        <FormError message={formError} />
        <Textarea label="Question" required rows={3} {...field('QuestionText')} />
        <div className="grid gap-x-4 sm:grid-cols-2">
          {LETTERS.map((letter) => (
            <Input key={letter} label={`Option ${letter}`} required {...field(`Option${letter}`)} />
          ))}
          <Select
            label="Correct answer"
            required
            options={CORRECT_OPTIONS}
            placeholder="Choose the answer"
            {...field('CorrectOption')}
          />
          <Input label="Marks" type="number" min="1" required {...field('Marks')} />
        </div>
        <FormActions submitLabel={question ? 'Save question' : 'Add question'} saving={saving} onCancel={onClose} />
      </form>
    </Modal>
  );
}

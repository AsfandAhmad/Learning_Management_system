import { assignmentsAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Textarea from '../ui/Textarea';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import useForm from '../../hooks/useForm';
import { collectErrors, requiredNumber } from '../../utils/validation';

export default function GradeModal({ submission, maxMarks, onSaved, onClose }) {
  const toast = useToast();
  const { field, formError, saving, isDirty, handleSubmit } = useForm({
    initial: { marks: submission.MarksObtained ?? '', feedback: submission.Feedback ?? '' },
    validate: (values) =>
      collectErrors({ marks: requiredNumber(values.marks, 'Marks', { min: 0, max: maxMarks ?? Infinity }) }),
    onSubmit: async (values) => {
      await assignmentsAPI.gradeSubmission(submission.SubmissionID, {
        MarksObtained: Number(values.marks),
        Feedback: values.feedback.trim() || null,
      });
      toast.success(`Grade saved for ${submission.FullName}`);
      await onSaved();
      onClose();
    },
  });

  return (
    <Modal isOpen onClose={onClose} isDirty={isDirty} title={`Grade ${submission.FullName}`}>
      <form onSubmit={handleSubmit} noValidate>
        <FormError message={formError} />
        <Input
          label={maxMarks === null ? 'Marks' : `Marks out of ${maxMarks}`}
          type="number"
          min="0"
          max={maxMarks ?? undefined}
          required
          autoFocus
          {...field('marks')}
        />
        <Textarea label="Feedback" hint="Shown to the student with their grade" {...field('feedback')} />
        <FormActions submitLabel="Save grade" saving={saving} onCancel={onClose} />
      </form>
    </Modal>
  );
}

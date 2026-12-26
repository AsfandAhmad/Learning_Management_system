import { assignmentsAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Select from '../ui/Select';
import Textarea from '../ui/Textarea';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import useForm from '../../hooks/useForm';
import { collectErrors, numberOrNull, requiredNumber, requiredText } from '../../utils/validation';

const SUBMISSION_TYPES = [
  { value: 'FileUpload', label: 'File upload' },
  { value: 'Text', label: 'Written text' },
  { value: 'Link', label: 'Link' },
];

const validate = (values) =>
  collectErrors({
    title: requiredText(values.title, 'Title', 150),
    maxMarks: requiredNumber(values.maxMarks, 'Maximum marks', { min: 1 }),
  });

/** Edits `assignment`, or adds one to the course when it is null. */
export default function AssignmentModal({ course, assignment, onSaved, onClose }) {
  const toast = useToast();
  const { values, field, setValue, formError, saving, isDirty, handleSubmit } = useForm({
    initial: {
      title: assignment?.Title ?? '',
      description: assignment?.Description ?? '',
      sectionId: assignment?.SectionID ?? '',
      submissionType: assignment?.SubmissionType ?? 'FileUpload',
      dueDate: assignment?.DueDate ?? '',
      maxMarks: assignment?.MaxMarks ?? 100,
      allowLate: assignment ? Boolean(assignment.AllowLateSubmission) : true,
    },
    validate,
    onSubmit: async (submitted) => {
      const payload = {
        Title: submitted.title.trim(),
        Description: submitted.description.trim() || null,
        SectionID: numberOrNull(submitted.sectionId),
        SubmissionType: submitted.submissionType,
        DueDate: submitted.dueDate || null,
        MaxMarks: Number(submitted.maxMarks),
        AllowLateSubmission: submitted.allowLate,
      };
      if (assignment) await assignmentsAPI.updateAssignment(assignment.AssignmentID, payload);
      else await assignmentsAPI.createAssignment(course.CourseID, payload);
      toast.success(assignment ? 'Assignment updated' : 'Assignment created');
      await onSaved();
      onClose();
    },
  });

  return (
    <Modal isOpen onClose={onClose} isDirty={isDirty} title={assignment ? 'Edit assignment' : 'Add an assignment'}>
      <form onSubmit={handleSubmit} noValidate>
        <FormError message={formError} />
        <Input label="Title" required placeholder="Build a landing page" {...field('title')} />
        <Textarea label="Instructions" {...field('description')} />
        <div className="grid gap-x-4 sm:grid-cols-2">
          <Select
            label="Section"
            placeholder="Whole course"
            options={course.sections.map(({ SectionID, Title }) => ({ value: SectionID, label: Title }))}
            {...field('sectionId')}
          />
          <Select label="Students hand in" placeholder={null} options={SUBMISSION_TYPES} {...field('submissionType')} />
          <Input label="Due date" type="date" {...field('dueDate')} />
          <Input label="Maximum marks" type="number" min="1" required {...field('maxMarks')} />
        </div>
        <label className="flex items-center gap-2 text-sm text-text-dark">
          <input
            type="checkbox"
            className="h-4 w-4 accent-primary"
            checked={values.allowLate}
            onChange={(event) => setValue('allowLate', event.target.checked)}
          />
          Accept submissions after the due date
        </label>
        <FormActions
          submitLabel={assignment ? 'Save assignment' : 'Create assignment'}
          saving={saving}
          onCancel={onClose}
        />
      </form>
    </Modal>
  );
}

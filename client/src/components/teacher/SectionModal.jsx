import { coursesAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Input from '../ui/Input';
import Modal from '../ui/Modal';
import Textarea from '../ui/Textarea';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import useForm from '../../hooks/useForm';
import { collectErrors, requiredText } from '../../utils/validation';

const validate = (values) => collectErrors({ title: requiredText(values.title, 'Title', 150) });

/** Edits `section`, or adds one to the course when it is null. */
export default function SectionModal({ courseId, section, onSaved, onClose }) {
  const toast = useToast();
  const { field, formError, saving, isDirty, handleSubmit } = useForm({
    initial: { title: section?.Title ?? '', description: section?.Description ?? '' },
    validate,
    onSubmit: async (values) => {
      const payload = { Title: values.title.trim(), Description: values.description.trim() || null };
      if (section) await coursesAPI.updateSection(courseId, section.SectionID, payload);
      else await coursesAPI.createSection(courseId, payload);
      toast.success(section ? 'Section updated' : 'Section added');
      await onSaved();
      onClose();
    },
  });

  return (
    <Modal isOpen onClose={onClose} isDirty={isDirty} title={section ? 'Edit section' : 'Add a section'}>
      <form onSubmit={handleSubmit} noValidate>
        <FormError message={formError} />
        <Input label="Title" required placeholder="Getting started" {...field('title')} />
        <Textarea label="Description" rows={3} {...field('description')} />
        <FormActions submitLabel={section ? 'Save section' : 'Add section'} saving={saving} onCancel={onClose} />
      </form>
    </Modal>
  );
}

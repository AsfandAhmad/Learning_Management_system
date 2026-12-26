import { lessonsAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import useForm from '../../hooks/useForm';
import { collectErrors, requiredText } from '../../utils/validation';
import FormActions from '../ui/FormActions';
import FormError from '../ui/FormError';
import Input from '../ui/Input';
import Modal from '../ui/Modal';

function splitName(fileName) {
  const dot = fileName.lastIndexOf('.');
  return dot > 0 ? [fileName.slice(0, dot), fileName.slice(dot)] : [fileName, ''];
}

/** `item` is a document from the media library. */
export default function RenameDocumentModal({ item, onSaved, onClose }) {
  const toast = useToast();
  const [name, extension] = splitName(item.FileName);
  const { field, formError, saving, isDirty, handleSubmit } = useForm({
    initial: { name },
    validate: (values) => collectErrors({ name: requiredText(values.name, 'File name', 200 - extension.length) }),
    onSubmit: async (values) => {
      await lessonsAPI.renameDocument(item.SectionID, item.LessonID, item.DocID, values.name.trim() + extension);
      toast.success('File renamed');
      await onSaved();
      onClose();
    },
  });

  return (
    <Modal isOpen onClose={onClose} isDirty={isDirty} title="Rename document">
      <form onSubmit={handleSubmit} noValidate>
        <FormError message={formError} />
        <Input
          label="File name"
          required
          autoFocus
          hint={`Students see this name.${extension && ` The file keeps its ${extension} ending.`}`}
          {...field('name')}
        />
        <FormActions submitLabel="Save name" saving={saving} onCancel={onClose} />
      </form>
    </Modal>
  );
}

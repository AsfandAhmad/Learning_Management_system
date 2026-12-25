import { useToast } from '../../context/ToastContext';
import Modal from '../ui/Modal';
import LessonFiles from './LessonFiles';
import LessonForm from './LessonForm';

/**
 * Files belong to a saved lesson, so a new lesson keeps the dialog open after it is created:
 * `onCreated(lessonId)` should pass the lesson back in as `lesson`.
 */
export default function LessonModal({ section, lesson, onCreated, onChanged, onClose }) {
  const toast = useToast();

  const handleSaved = async (lessonId) => {
    if (lesson) {
      toast.success('Lesson saved');
      await onChanged();
      onClose();
    } else {
      toast.success('Lesson created. You can now upload its files.');
      await onCreated(lessonId);
    }
  };

  return (
    <Modal isOpen onClose={onClose} title={lesson ? 'Edit lesson' : `Add a lesson to ${section.Title}`} size="lg">
      <LessonForm
        key={lesson?.LessonID ?? 'new'}
        sectionId={section.SectionID}
        lesson={lesson}
        onSaved={handleSaved}
        onCancel={onClose}
      />
      {lesson && <LessonFiles sectionId={section.SectionID} lesson={lesson} onChanged={onChanged} />}
    </Modal>
  );
}

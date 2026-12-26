import { getErrorMessage } from '../../api/http';
import { lessonsAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import LessonModal from '../teacher/LessonModal';
import ErrorState from '../ui/ErrorState';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';

/** The instructor's lesson editor for one row of the content manager, which does not carry the whole lesson. */
export default function EditLessonModal({ item, onChanged, onClose }) {
  const { data: lesson, error, reload } = useAsync(
    async () => (await lessonsAPI.getLessonById(item.CourseID, item.LessonID)).data,
    [item.CourseID, item.LessonID]
  );

  if (!lesson) {
    return (
      <Modal isOpen onClose={onClose} title="Edit lesson" centered>
        {error ? <ErrorState message={getErrorMessage(error)} onRetry={reload} /> : <Spinner centered />}
      </Modal>
    );
  }

  return (
    <LessonModal
      section={{ SectionID: item.SectionID, Title: item.SectionTitle }}
      lesson={lesson}
      onChanged={() => Promise.all([reload(), onChanged()])}
      onClose={onClose}
    />
  );
}

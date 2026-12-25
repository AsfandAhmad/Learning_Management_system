import { useNavigate } from 'react-router-dom';
import { coursesAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Modal from '../ui/Modal';
import CourseForm from './CourseForm';

/** Creates a draft and opens it in the course builder. */
export default function CreateCourseModal({ onClose }) {
  const navigate = useNavigate();
  const toast = useToast();

  const create = async (payload) => {
    const { data } = await coursesAPI.createCourse(payload);
    toast.success('Course created as a draft. Now add its lessons.');
    navigate(`/teacher/courses/${data.CourseID}`);
  };

  return (
    <Modal isOpen onClose={onClose} title="Create a course" size="lg">
      <CourseForm submitLabel="Create course" onSave={create} onCancel={onClose} />
    </Modal>
  );
}

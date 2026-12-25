import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import ActionDialog from './ActionDialog';

export default function PublishButton({ course, onChanged }) {
  const toast = useToast();
  const [publishing, setPublishing] = useState(false);
  const [confirming, setConfirming] = useState(false);

  const publish = async () => {
    setPublishing(true);
    try {
      await coursesAPI.publishCourse(course.CourseID);
      toast.success('Course published');
      await onChanged();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not publish the course'));
    } finally {
      setPublishing(false);
    }
  };

  if (course.Status !== 'Published') {
    return (
      <Button onClick={publish} loading={publishing}>
        Publish
      </Button>
    );
  }

  return (
    <>
      <Button variant="secondary" onClick={() => setConfirming(true)}>
        Unpublish
      </Button>
      {confirming && (
        <ActionDialog
          title="Unpublish this course?"
          message="It leaves the catalogue and nobody new can enroll. Students who are already enrolled keep their access."
          confirmLabel="Unpublish"
          successMessage="Course moved back to draft"
          action={async () => {
            await coursesAPI.unpublishCourse(course.CourseID);
            await onChanged();
          }}
          onClose={() => setConfirming(false)}
        />
      )}
    </>
  );
}

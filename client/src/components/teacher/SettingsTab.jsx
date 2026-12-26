import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { fileUrl } from '../../api/http';
import { coursesAPI } from '../../api/services';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import Card, { CardHeader, CardTitle } from '../ui/Card';
import Icon from '../ui/Icon';
import ActionDialog from './ActionDialog';
import CourseForm from './CourseForm';
import FileUpload from './FileUpload';
import { countOf } from '../../utils/format';
import PublishButton from './PublishButton';

const IMAGE_FILES = { extensions: ['.jpg', '.jpeg', '.png', '.webp'], maxSizeMb: 2 };

function ThumbnailCard({ course, onChanged }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Thumbnail</CardTitle>
      </CardHeader>
      <div className="mb-4 flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-primary-light text-primary">
        {course.ThumbnailURL ? (
          <img src={fileUrl(course.ThumbnailURL)} alt="Course thumbnail" className="h-full w-full object-cover" />
        ) : (
          <Icon name="book" className="h-10 w-10" />
        )}
      </div>
      <FileUpload
        buttonLabel={course.ThumbnailURL ? 'Replace image' : 'Upload image'}
        hint="JPG, PNG or WebP, up to 2 MB. Wide images fit best."
        rules={IMAGE_FILES}
        upload={(file, onProgress) => coursesAPI.uploadThumbnail(course.CourseID, file, onProgress)}
        onUploaded={onChanged}
      />
    </Card>
  );
}

function VisibilityCard({ course, onChanged }) {
  const isPublished = course.Status === 'Published';
  return (
    <Card>
      <CardHeader>
        <CardTitle>Visibility</CardTitle>
      </CardHeader>
      <p className="mb-4 text-sm text-text-muted">
        {isPublished
          ? 'This course is in the catalogue and open for enrollment.'
          : 'Only you can see this course. It needs at least one lesson before it can be published.'}
      </p>
      <PublishButton course={course} onChanged={onChanged} />
    </Card>
  );
}

function DeleteCard({ course }) {
  const navigate = useNavigate();
  const [confirming, setConfirming] = useState(false);
  const hasStudents = course.StudentCount > 0;

  return (
    <Card className="border-danger">
      <CardHeader>
        <CardTitle>Delete course</CardTitle>
      </CardHeader>
      <p className="mb-4 text-sm text-text-muted">
        {hasStudents
          ? `${countOf(course.StudentCount, 'student is', 'students are')} enrolled, so this course cannot be deleted. You can unpublish it instead.`
          : 'Permanently deletes the course with its lessons, files, quizzes and assignments.'}
      </p>
      <Button variant="danger" icon="trash" disabled={hasStudents} onClick={() => setConfirming(true)}>
        Delete course
      </Button>
      {confirming && (
        <ActionDialog
          title="Delete this course?"
          message={`"${course.Title}" and everything in it will be permanently deleted.`}
          confirmLabel="Delete course"
          successMessage="Course deleted"
          action={async () => {
            await coursesAPI.deleteCourse(course.CourseID);
            navigate('/teacher/courses', { replace: true });
          }}
          onClose={() => setConfirming(false)}
        />
      )}
    </Card>
  );
}

export default function SettingsTab({ course, reload }) {
  const toast = useToast();

  const save = async (payload) => {
    await coursesAPI.updateCourse(course.CourseID, payload);
    toast.success('Course details saved');
    await reload();
  };

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <Card className="lg:col-span-2">
        <CardHeader>
          <CardTitle>Course details</CardTitle>
          <p className="mt-1 text-sm text-text-muted">Students read this before they enroll.</p>
        </CardHeader>
        <CourseForm course={course} submitLabel="Save details" onSave={save} />
      </Card>
      <div className="space-y-6">
        <ThumbnailCard course={course} onChanged={reload} />
        <VisibilityCard course={course} onChanged={reload} />
        <DeleteCard course={course} />
      </div>
    </div>
  );
}

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { enrollmentsAPI } from '../../api/services';
import { fileUrl, getErrorMessage } from '../../api/http';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import Card, { CardTitle } from '../ui/Card';
import ConfirmDialog from '../ui/ConfirmDialog';
import Icon from '../ui/Icon';

function BulletCard({ title, icon, items }) {
  if (items.length === 0) return null;
  return (
    <Card>
      <CardTitle>{title}</CardTitle>
      <ul className="mt-4 space-y-2.5 text-text-muted">
        {items.map((item, index) => (
          <li key={index} className="flex gap-3">
            <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-accent" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function LeaveCourse({ course }) {
  const navigate = useNavigate();
  const toast = useToast();
  const [isConfirming, setIsConfirming] = useState(false);
  const [isLeaving, setIsLeaving] = useState(false);

  const leave = async () => {
    setIsLeaving(true);
    try {
      await enrollmentsAPI.unenroll(course.EnrollmentID);
      toast.success(`You left ${course.Title}.`);
      navigate('/student/dashboard', { replace: true });
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not leave the course.'));
      setIsLeaving(false);
      setIsConfirming(false);
    }
  };

  return (
    <Card>
      <CardTitle>Leave this course</CardTitle>
      <p className="mb-4 mt-2 text-text-muted">
        You lose access to the lessons. Your completed lessons are kept in case you enroll again.
      </p>
      <Button variant="danger" size="sm" onClick={() => setIsConfirming(true)}>
        Leave course
      </Button>
      <ConfirmDialog
        isOpen={isConfirming}
        title="Leave course?"
        message={`You will no longer be able to open the lessons of ${course.Title}.`}
        confirmLabel="Leave course"
        onConfirm={leave}
        onClose={() => setIsConfirming(false)}
        loading={isLeaving}
      />
    </Card>
  );
}

export default function CourseAbout({ course }) {
  return (
    <div className="grid items-start gap-6 lg:grid-cols-2">
      <Card>
        <CardTitle>About this course</CardTitle>
        <p className="mt-3 whitespace-pre-wrap break-words text-text-muted">
          {course.Description || 'The instructor has not added a description.'}
        </p>
      </Card>
      <Card>
        <CardTitle>Your instructor</CardTitle>
        <div className="mt-4 flex items-center gap-3">
          <span className="shrink-0 rounded-full bg-primary-light p-2.5 text-primary">
            <Icon name="user" className="h-6 w-6" />
          </span>
          <div className="min-w-0 break-words">
            <p className="font-medium text-text-dark">{course.TeacherName}</p>
            {course.Qualification && <p className="text-sm text-text-muted">{course.Qualification}</p>}
          </div>
        </div>
        {course.TeacherBio && <p className="mt-4 whitespace-pre-wrap break-words text-text-muted">{course.TeacherBio}</p>}
      </Card>
      <BulletCard title="What you will learn" icon="check" items={course.learningOutcomes} />
      <BulletCard title="Before you start" icon="info" items={course.prerequisitesList} />
      {course.resources.length > 0 && (
        <Card>
          <CardTitle>Course resources</CardTitle>
          <ul className="mt-3 space-y-3">
            {course.resources.map((resource) => (
              <li key={resource.ResourceID}>
                <a
                  href={fileUrl(resource.FileURL)}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-2 rounded font-medium text-primary hover:underline"
                >
                  <Icon name="file" className="h-5 w-5 shrink-0" />
                  {resource.Title}
                  <span className="sr-only">(opens in a new tab)</span>
                </a>
                {resource.Description && <p className="text-sm text-text-muted">{resource.Description}</p>}
              </li>
            ))}
          </ul>
        </Card>
      )}
      <LeaveCourse course={course} />
    </div>
  );
}

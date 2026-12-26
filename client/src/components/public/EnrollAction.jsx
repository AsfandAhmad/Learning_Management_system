import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { enrollmentsAPI } from '../../api/services';
import { useAuth } from '../../context/AuthContext';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import ProgressBar from '../ui/ProgressBar';

/** The next step on a course, which depends on who is looking at it. */
export default function EnrollAction({ course }) {
  const { isAuthenticated, isStudent } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const toast = useToast();
  const [enrolling, setEnrolling] = useState(false);
  const studentCoursePath = `/student/course/${course.CourseID}`;

  const enroll = async () => {
    setEnrolling(true);
    try {
      await enrollmentsAPI.enrollInCourse(course.CourseID);
      toast.success(`You are enrolled in ${course.Title}`);
      navigate(studentCoursePath);
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not enroll you. Please try again.'));
      setEnrolling(false);
    }
  };

  if (!isAuthenticated) {
    return (
      <>
        <Button to="/student/login" state={{ from: location }} size="lg" fullWidth>
          Log in to enroll
        </Button>
        <p className="mt-4 text-center text-sm text-text-muted">
          New here?{' '}
          <Link
            to="/student/register"
            state={{ from: location }}
            className="font-semibold text-link underline hover:no-underline"
          >
            Create a student account
          </Link>
        </p>
      </>
    );
  }

  if (course.IsInstructor) {
    return (
      <Button to={`/teacher/courses/${course.CourseID}`} icon="edit" size="lg" fullWidth>
        Manage course
      </Button>
    );
  }

  if (!isStudent) return <p className="text-sm text-text-muted">Only students can enroll in courses.</p>;

  if (course.IsEnrolled) {
    return (
      <>
        <ProgressBar value={course.ProgressPercentage ?? 0} label="Your progress" />
        <Button to={studentCoursePath} size="lg" fullWidth className="mt-4">
          Go to course
        </Button>
      </>
    );
  }

  return (
    <Button onClick={enroll} loading={enrolling} size="lg" fullWidth>
      Enroll in this course
    </Button>
  );
}

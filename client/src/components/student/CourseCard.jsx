import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import CourseThumbnail from '../CourseThumbnail';
import { countOf } from '../../utils/format';

/** A course in the catalogue, with enrollment for students who have not joined it yet. */
export default function CourseCard({ course, onEnroll, enrolling }) {
  const isEnrolled = Boolean(course.IsEnrolled);
  const path = isEnrolled ? `/student/course/${course.CourseID}` : `/courses/${course.CourseID}`;

  return (
    <Card hover className="flex h-full flex-col">
      <CourseThumbnail url={course.ThumbnailURL} />
      <div className="mt-4 flex flex-wrap gap-2">
        {course.Level && (
          <Badge variant="primary" size="sm">
            {course.Level}
          </Badge>
        )}
        {course.Category && <Badge size="sm">{course.Category}</Badge>}
        {isEnrolled && (
          <Badge variant="success" size="sm">
            Enrolled
          </Badge>
        )}
      </div>
      <h2 className="mt-3 break-words text-lg font-semibold text-text-dark">
        <Link to={path} className="rounded hover:text-primary">
          {course.Title}
        </Link>
      </h2>
      <p className="text-sm text-text-muted">{course.TeacherName}</p>
      {course.Description && <p className="mt-2 line-clamp-3 text-sm text-text-muted">{course.Description}</p>}
      <p className="mt-3 text-sm text-text-muted">
        {countOf(course.LessonCount, 'lesson')}
        {course.EstimatedHours ? ` · ${countOf(course.EstimatedHours, 'hour')}` : ''}
      </p>
      <div className="mt-auto pt-4">
        {isEnrolled ? (
          <Button to={path} fullWidth>
            Go to course
          </Button>
        ) : (
          <div className="flex flex-wrap gap-3">
            <Button
              onClick={() => onEnroll(course)}
              loading={enrolling}
              aria-label={`Enroll in ${course.Title}`}
              className="flex-1"
            >
              Enroll
            </Button>
            <Button to={path} variant="outline" aria-label={`View details of ${course.Title}`} className="flex-1">
              Details
            </Button>
          </div>
        )}
      </div>
    </Card>
  );
}

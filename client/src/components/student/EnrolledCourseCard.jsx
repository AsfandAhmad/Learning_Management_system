import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import CourseThumbnail from '../CourseThumbnail';
import { countOf } from '../../utils/format';

/** The whole card opens the course. */
export default function EnrolledCourseCard({ course }) {
  return (
    <Card hover className="relative flex h-full flex-col">
      <CourseThumbnail url={course.ThumbnailURL} />
      <div className="mt-4 flex items-start justify-between gap-3">
        <h3 className="min-w-0 break-words text-lg font-semibold text-text-dark">
          <Link to={`/student/course/${course.CourseID}`} className="after:absolute after:inset-0 after:rounded-xl hover:text-primary">
            {course.Title}
          </Link>
        </h3>
        {course.Status === 'Completed' && (
          <Badge variant="success" size="sm" className="mt-1 shrink-0">
            Completed
          </Badge>
        )}
      </div>
      <p className="mt-1 text-sm text-text-muted">
        {course.TeacherName} · {countOf(course.LessonCount, 'lesson')}
      </p>
      <div className="mt-auto pt-5">
        <ProgressBar value={course.ProgressPercentage} label="Progress" />
      </div>
    </Card>
  );
}

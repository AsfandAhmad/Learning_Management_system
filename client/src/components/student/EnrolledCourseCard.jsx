import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import CourseThumbnail from '../CourseThumbnail';
import { countOf } from '../../utils/format';

export default function EnrolledCourseCard({ course }) {
  return (
    <Card className="flex h-full flex-col">
      <CourseThumbnail url={course.ThumbnailURL} />
      <h3 className="mt-4 break-words text-lg font-semibold text-text-dark">
        <Link to={`/student/course/${course.CourseID}`} className="rounded hover:text-primary">
          {course.Title}
        </Link>
      </h3>
      <p className="text-sm text-text-muted">
        {course.TeacherName} · {countOf(course.LessonCount, 'lesson')}
      </p>
      <div className="mt-auto pt-4">
        {course.Status === 'Completed' && (
          <Badge variant="success" size="sm" className="mb-3">
            Completed
          </Badge>
        )}
        <ProgressBar value={course.ProgressPercentage} label="Progress" />
      </div>
    </Card>
  );
}

import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import CourseThumbnail from '../CourseThumbnail';
import { countOf } from '../../utils/format';

/** The title link covers the whole card, so there is one link per course for keyboard users. */
export default function CourseCard({ course, headingLevel = 'h2' }) {
  const Heading = headingLevel;

  return (
    <Card hover className="relative flex h-full flex-col overflow-hidden p-0! focus-within:border-primary">
      <CourseThumbnail url={course.ThumbnailURL} className="h-40 w-full rounded-none!" />
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-3 flex flex-wrap gap-2">
          {course.Category && (
            <Badge variant="primary" size="sm">
              {course.Category}
            </Badge>
          )}
          {course.Level && <Badge size="sm">{course.Level}</Badge>}
          {Boolean(course.IsEnrolled) && (
            <Badge variant="success" size="sm">
              Enrolled
            </Badge>
          )}
        </div>
        <Heading className="break-words text-lg font-semibold text-text-dark">
          <Link
            to={`/courses/${course.CourseID}`}
            className="after:absolute after:inset-0 hover:text-primary focus-visible:outline-none focus-visible:underline"
          >
            {course.Title}
          </Link>
        </Heading>
        <p className="mt-1 text-sm text-text-muted">By {course.TeacherName}</p>
        {course.Description && (
          <p className="mt-3 line-clamp-2 break-words text-sm text-text-muted">{course.Description}</p>
        )}
        <p className="mt-auto pt-4 text-sm text-text-muted">
          {countOf(course.LessonCount, 'lesson')} · {countOf(course.StudentCount, 'student')}
        </p>
      </div>
    </Card>
  );
}

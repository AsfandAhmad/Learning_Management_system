import { Link } from 'react-router-dom';
import Badge from '../ui/Badge';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import CourseThumbnail from '../CourseThumbnail';
import { countOf } from '../../utils/format';

/** The title link covers the whole card, so there is one link per course for keyboard users. */
export default function CourseCard({ course, headingLevel = 'h2' }) {
  const Heading = headingLevel;

  return (
    <Card
      hover
      className="group relative flex h-full flex-col overflow-hidden p-0! focus-within:outline-2 focus-within:outline-offset-2 focus-within:outline-link"
    >
      <CourseThumbnail url={course.ThumbnailURL} className="h-44 w-full rounded-none!" />
      <div className="flex flex-1 flex-col p-5">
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
        <Heading className="break-words text-xl font-bold leading-snug text-text-dark">
          <Link
            to={`/courses/${course.CourseID}`}
            className="after:absolute after:inset-0 group-hover:text-link focus-visible:outline-none"
          >
            {course.Title}
          </Link>
        </Heading>
        <p className="mt-1 break-words text-sm text-text-muted">By {course.TeacherName}</p>
        {course.Description && (
          <p className="mt-3 line-clamp-2 break-words text-sm text-text-muted">{course.Description}</p>
        )}
        <div className="mt-auto pt-5">
          <p className="flex flex-wrap gap-x-5 gap-y-1 border-t border-border pt-4 text-sm text-text-dark">
            <span className="flex items-center gap-2">
              <Icon name="book" className="h-4 w-4 text-link" />
              {countOf(course.LessonCount, 'lesson')}
            </span>
            <span className="flex items-center gap-2">
              <Icon name="users" className="h-4 w-4 text-link" />
              {countOf(course.StudentCount, 'student')}
            </span>
          </p>
        </div>
      </div>
    </Card>
  );
}

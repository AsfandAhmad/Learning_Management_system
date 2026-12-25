import { fileUrl } from '../../api/http';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import CourseStatusBadge from './CourseStatusBadge';
import { countOf } from '../../utils/format';

export default function CourseCard({ course }) {
  const facts = [
    { icon: 'users', text: countOf(course.StudentCount, 'student') },
    { icon: 'book', text: countOf(course.LessonCount, 'lesson') },
  ];

  return (
    <Card className="flex h-full flex-col">
      <div className="mb-4 flex aspect-video items-center justify-center overflow-hidden rounded-lg bg-primary-light text-primary">
        {course.ThumbnailURL ? (
          <img src={fileUrl(course.ThumbnailURL)} alt="" loading="lazy" className="h-full w-full object-cover" />
        ) : (
          <Icon name="book" className="h-10 w-10" />
        )}
      </div>
      <div className="mb-2 flex flex-wrap items-center gap-2 text-sm text-text-muted">
        <CourseStatusBadge status={course.Status} />
        <span>{[course.Category, course.Level].filter(Boolean).join(' / ')}</span>
      </div>
      <h2 className="break-words text-lg font-semibold text-text-dark">{course.Title}</h2>
      <p className="mt-1 line-clamp-2 break-words text-sm text-text-muted">{course.Description}</p>
      <ul className="mt-4 flex flex-wrap gap-x-4 gap-y-1 text-sm text-text-muted">
        {facts.map(({ icon, text }) => (
          <li key={icon} className="flex items-center gap-1.5">
            <Icon name={icon} className="h-4 w-4" />
            {text}
          </li>
        ))}
      </ul>
      <div className="mt-auto pt-4">
        <Button
          to={`/teacher/courses/${course.CourseID}`}
          variant="outline"
          size="sm"
          icon="edit"
          fullWidth
          aria-label={`Manage ${course.Title}`}
        >
          Manage course
        </Button>
      </div>
    </Card>
  );
}

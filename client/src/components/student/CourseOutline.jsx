import { Link } from 'react-router-dom';
import Icon from '../ui/Icon';
import { isCompleted, lessonPath } from './courseProgress';
import { countOf } from '../../utils/format';

const TYPE_ICONS = { Video: 'video', PDF: 'file' };

function LessonRow({ lesson, courseId, isCurrent, isCompact }) {
  const completed = isCompleted(lesson);

  return (
    <li>
      <Link
        to={lessonPath(courseId, lesson.LessonID)}
        aria-current={isCurrent ? 'page' : undefined}
        className={`flex items-center gap-3 border-l-4 px-4 focus-visible:-outline-offset-2 ${
          isCurrent
            ? 'border-primary bg-primary-light font-semibold text-primary'
            : 'border-transparent text-text-dark hover:bg-surface-raised'
        } ${isCompact ? 'py-3 text-sm' : 'py-4'}`}
      >
        {completed ? (
          <Icon name="check-circle" className="h-5 w-5 shrink-0 text-success" />
        ) : (
          <span aria-hidden="true" className="h-5 w-5 shrink-0 rounded-full border-2 border-border-strong" />
        )}
        <span className="min-w-0 flex-1 break-words">
          {lesson.Title}
          <span className="sr-only">{completed ? ' (completed)' : ' (not completed)'}</span>
        </span>
        {lesson.VideoDuration > 0 && (
          <span className="shrink-0 text-xs font-normal text-text-muted">{lesson.VideoDuration} min</span>
        )}
        <Icon name={TYPE_ICONS[lesson.ContentType] ?? 'book'} className="h-4 w-4 shrink-0 text-text-muted" />
      </Link>
    </li>
  );
}

/** Sections and their lessons with completion ticks. `currentLessonId` highlights the open lesson. */
export default function CourseOutline({ course, currentLessonId }) {
  const isCompact = currentLessonId !== undefined;

  return (
    <div className="space-y-4">
      {course.sections.map((section) => (
        <section
          key={section.SectionID}
          className="glass overflow-hidden rounded-xl"
        >
          <div className="border-b border-border bg-surface-raised px-4 py-3">
            <div className="flex flex-wrap items-baseline justify-between gap-x-4">
              <h2 className="min-w-0 break-words font-semibold text-text-dark">{section.Title}</h2>
              <p className="text-sm text-text-muted">
                {section.CompletedLessons} of {countOf(section.lessons.length, 'lesson')} done
              </p>
            </div>
            {section.Description && !isCompact && (
              <p className="mt-1 text-sm text-text-muted">{section.Description}</p>
            )}
          </div>
          {section.lessons.length > 0 ? (
            <ul className="divide-y divide-border">
              {section.lessons.map((lesson) => (
                <LessonRow
                  key={lesson.LessonID}
                  lesson={lesson}
                  courseId={course.CourseID}
                  isCurrent={lesson.LessonID === currentLessonId}
                  isCompact={isCompact}
                />
              ))}
            </ul>
          ) : (
            <p className="px-4 py-3 text-sm text-text-muted">No lessons in this section yet.</p>
          )}
        </section>
      ))}
    </div>
  );
}

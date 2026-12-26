import EmptyState from '../ui/EmptyState';
import Icon from '../ui/Icon';
import { countOf } from '../../utils/format';

const LESSON_ICONS = { Video: 'video', PDF: 'file', Assignment: 'clipboard' };

export default function CourseOutline({ sections }) {
  if (!sections.length) {
    return <EmptyState icon="book" title="No lessons yet" description="The instructor has not added any content." />;
  }

  return (
    <div className="space-y-3">
      {sections.map((section, index) => (
        <details key={section.SectionID} open={index === 0} className="group glass rounded-xl">
          <summary className="flex cursor-pointer list-none items-center gap-3 rounded-xl p-4 hover:bg-primary-light sm:px-5 [&::-webkit-details-marker]:hidden">
            <Icon
              name="chevron-right"
              className="h-5 w-5 shrink-0 text-link transition-transform group-open:rotate-90"
            />
            <h3 className="min-w-0 flex-1 break-words font-semibold text-text-dark">{section.Title}</h3>
            <span className="shrink-0 text-sm text-text-muted">{countOf(section.lessons.length, 'lesson')}</span>
          </summary>
          <div className="border-t border-border px-4 py-4 sm:px-5">
            {section.Description && <p className="mb-3 text-sm text-text-muted">{section.Description}</p>}
            <ul className="space-y-3">
              {section.lessons.map((lesson) => (
                <li key={lesson.LessonID} className="flex items-start gap-3 text-text-dark">
                  <Icon
                    name={LESSON_ICONS[lesson.ContentType] ?? 'book'}
                    className="mt-0.5 h-5 w-5 shrink-0 text-link"
                  />
                  <span className="min-w-0 break-words">{lesson.Title}</span>
                </li>
              ))}
            </ul>
            {!section.lessons.length && <p className="text-sm text-text-muted">No lessons in this section yet.</p>}
          </div>
        </details>
      ))}
    </div>
  );
}

import Button from '../ui/Button';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import { countOf } from '../../utils/format';
import IconButton from './IconButton';
import { LESSON_KINDS, lessonKind } from './lessonContent';

function MoveButtons({ name, index, count, disabled, onMove }) {
  return (
    <>
      <IconButton
        icon="chevron-up"
        label={`Move ${name} up`}
        disabled={disabled || index === 0}
        onClick={() => onMove(index, index - 1)}
      />
      <IconButton
        icon="chevron-down"
        label={`Move ${name} down`}
        disabled={disabled || index === count - 1}
        onClick={() => onMove(index, index + 1)}
      />
    </>
  );
}

function LessonRow({ lesson, index, count, moving, onMove, onEdit, onDelete }) {
  const kind = LESSON_KINDS[lessonKind(lesson)];
  const details = [
    kind.label,
    lesson.VideoDuration > 0 && `${lesson.VideoDuration} min`,
    lesson.documents.length > 0 && countOf(lesson.documents.length, 'file'),
  ].filter(Boolean);

  return (
    <li className="flex flex-wrap items-center justify-between gap-x-3 gap-y-1 py-3">
      <div className="flex min-w-0 flex-1 basis-48 items-start gap-3">
        <Icon name={kind.icon} className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
        <div className="min-w-0">
          <p className="break-words font-medium text-text-dark">{lesson.Title}</p>
          <p className="text-sm text-text-muted">{details.join(', ')}</p>
        </div>
      </div>
      <div className="flex">
        <MoveButtons name={lesson.Title} index={index} count={count} disabled={moving} onMove={onMove} />
        <IconButton icon="edit" label={`Edit ${lesson.Title}`} onClick={() => onEdit(lesson)} />
        <IconButton icon="trash" danger label={`Delete ${lesson.Title}`} onClick={() => onDelete(lesson)} />
      </div>
    </li>
  );
}

/** `onMove` and `onMoveLesson` receive the old and new index. */
export default function SectionCard({
  section,
  index,
  count,
  moving,
  onMove,
  onEdit,
  onDelete,
  onMoveLesson,
  onAddLesson,
  onEditLesson,
  onDeleteLesson,
}) {
  const { lessons } = section;

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-48">
          <h2 className="break-words text-lg font-semibold text-text-dark">{section.Title}</h2>
          {section.Description && <p className="break-words text-sm text-text-muted">{section.Description}</p>}
        </div>
        <div className="flex">
          <MoveButtons name={section.Title} index={index} count={count} disabled={moving} onMove={onMove} />
          <IconButton icon="edit" label={`Edit ${section.Title}`} onClick={onEdit} />
          <IconButton icon="trash" danger label={`Delete ${section.Title}`} onClick={onDelete} />
        </div>
      </div>
      {lessons.length > 0 ? (
        <ul className="my-3 divide-y divide-border border-y border-border">
          {lessons.map((lesson, lessonIndex) => (
            <LessonRow
              key={lesson.LessonID}
              lesson={lesson}
              index={lessonIndex}
              count={lessons.length}
              moving={moving}
              onMove={onMoveLesson}
              onEdit={onEditLesson}
              onDelete={onDeleteLesson}
            />
          ))}
        </ul>
      ) : (
        <p className="my-3 text-sm text-text-muted">No lessons in this section yet.</p>
      )}
      <Button variant="ghost" size="sm" icon="plus" onClick={onAddLesson}>
        Add lesson
      </Button>
    </Card>
  );
}

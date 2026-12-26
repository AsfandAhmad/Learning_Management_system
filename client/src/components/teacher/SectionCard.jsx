import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Card from '../ui/Card';
import { countOf } from '../../utils/format';
import IconButton from './IconButton';
import IconTile from './IconTile';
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

const ADMIN_HID = 'An admin hid this lesson, so only an admin can show it again.';

function VisibilityButton({ lesson, disabled, onToggle }) {
  const isHidden = Boolean(lesson.HiddenBy);
  return (
    <IconButton
      icon={isHidden ? 'eye-off' : 'eye'}
      label={isHidden ? `Show ${lesson.Title} to students` : `Hide ${lesson.Title} from students`}
      disabled={disabled || lesson.HiddenBy === 'Admin'}
      onClick={() => onToggle(lesson)}
    />
  );
}

function LessonRow({ lesson, index, count, busy, onMove, onEdit, onToggle, onDelete }) {
  const kind = LESSON_KINDS[lessonKind(lesson)];
  const hiddenByAdmin = lesson.HiddenBy === 'Admin';
  const details = [
    kind.label,
    lesson.VideoDuration > 0 && `${lesson.VideoDuration} min`,
    lesson.documents.length > 0 && countOf(lesson.documents.length, 'file'),
  ].filter(Boolean);

  return (
    <li
      className={`flex flex-wrap items-center justify-between gap-x-3 gap-y-1 rounded-lg border bg-surface-input p-3 ${
        lesson.HiddenBy ? 'border-dashed border-border-strong' : 'border-border'
      }`}
    >
      <div className="flex min-w-0 flex-1 basis-56 items-start gap-3">
        <IconTile name={kind.icon} />
        <div className="min-w-0">
          <p className="break-words font-medium text-text-dark">{lesson.Title}</p>
          <p className="text-sm text-text-muted">{details.join(', ')}</p>
          {lesson.HiddenBy && (
            <Badge variant="warning" size="sm" className="mt-1">
              {hiddenByAdmin ? 'Hidden by an admin' : 'Hidden from students'}
            </Badge>
          )}
          {hiddenByAdmin && <p className="mt-1 text-sm text-text-muted">{ADMIN_HID}</p>}
        </div>
      </div>
      <div className="flex">
        <MoveButtons name={lesson.Title} index={index} count={count} disabled={busy} onMove={onMove} />
        <VisibilityButton lesson={lesson} disabled={busy} onToggle={onToggle} />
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
  busy,
  onMove,
  onEdit,
  onDelete,
  onMoveLesson,
  onAddLesson,
  onEditLesson,
  onToggleLesson,
  onDeleteLesson,
}) {
  const { lessons } = section;

  return (
    <Card>
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0 flex-1 basis-56">
          <p className="text-sm font-semibold text-link">Section {index + 1}</p>
          <h2 className="break-words text-xl font-semibold text-text-dark">{section.Title}</h2>
          {section.Description && <p className="break-words text-sm text-text-muted">{section.Description}</p>}
        </div>
        <div className="flex">
          <MoveButtons name={section.Title} index={index} count={count} disabled={busy} onMove={onMove} />
          <IconButton icon="edit" label={`Edit ${section.Title}`} onClick={onEdit} />
          <IconButton icon="trash" danger label={`Delete ${section.Title}`} onClick={onDelete} />
        </div>
      </div>
      {lessons.length > 0 ? (
        <ul className="my-4 space-y-2">
          {lessons.map((lesson, lessonIndex) => (
            <LessonRow
              key={lesson.LessonID}
              lesson={lesson}
              index={lessonIndex}
              count={lessons.length}
              busy={busy}
              onMove={onMoveLesson}
              onEdit={onEditLesson}
              onToggle={onToggleLesson}
              onDelete={onDeleteLesson}
            />
          ))}
        </ul>
      ) : (
        <p className="my-4 rounded-lg border border-dashed border-border-strong p-4 text-center text-sm text-text-muted">
          No lessons in this section yet.
        </p>
      )}
      <Button variant="ghost" size="sm" icon="plus" onClick={onAddLesson}>
        Add lesson
      </Button>
    </Card>
  );
}

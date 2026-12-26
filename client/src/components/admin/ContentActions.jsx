import Button from '../ui/Button';

/** A document has no visibility of its own: it is hidden together with its lesson. */
export default function ContentActions({ item, busy, onEdit, onToggle, onDelete }) {
  const isDocument = item.Kind === 'document';
  const name = isDocument ? item.FileName : item.LessonTitle;
  const editLabel = isDocument ? 'Rename' : 'Edit';
  const toggleLabel = item.HiddenBy ? 'Show' : 'Hide';

  return (
    <div data-tour="content-actions" className="flex flex-wrap gap-2 lg:flex-nowrap lg:justify-end">
      <Button size="sm" variant="outline" aria-label={`${editLabel} ${name}`} onClick={() => onEdit(item)}>
        {editLabel}
      </Button>
      {!isDocument && (
        <Button
          size="sm"
          variant="outline"
          loading={busy}
          aria-label={`${toggleLabel} ${name}`}
          onClick={() => onToggle(item)}
        >
          {toggleLabel}
        </Button>
      )}
      <Button size="sm" variant="danger" aria-label={`Delete ${name}`} onClick={() => onDelete(item)}>
        Delete
      </Button>
    </div>
  );
}

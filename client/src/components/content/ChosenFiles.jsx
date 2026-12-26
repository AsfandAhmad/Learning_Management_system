import Icon from '../ui/Icon';
import { formatFileSize } from './fileRules';

/** Files that are picked but not uploaded yet. `onRemove(index)` takes one out again. */
export default function ChosenFiles({ files, icon, onRemove }) {
  if (files.length === 0) return null;

  return (
    <ul className="mt-3 space-y-2">
      {files.map((file, index) => (
        <li
          key={`${index}-${file.name}`}
          className="flex items-center gap-3 rounded-lg border border-border bg-surface-input px-3 py-2 text-sm"
        >
          <Icon name={icon} className="h-5 w-5 shrink-0 text-link" />
          <span className="min-w-0 flex-1 truncate text-text-dark">{file.name}</span>
          <span className="shrink-0 text-text-muted">{formatFileSize(file.size)}</span>
          <button
            type="button"
            aria-label={`Remove ${file.name}`}
            title="Remove"
            onClick={() => onRemove(index)}
            className="shrink-0 rounded-lg p-1.5 text-text-muted hover:bg-danger-light hover:text-danger"
          >
            <Icon name="close" className="h-4 w-4" />
          </button>
        </li>
      ))}
    </ul>
  );
}

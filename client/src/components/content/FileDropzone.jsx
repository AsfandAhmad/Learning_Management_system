import { useId, useState } from 'react';
import Icon from '../ui/Icon';
import { findFileProblem } from './fileRules';

/**
 * A box to drop files on or to click. `rules` is { extensions, maxSizeMb }.
 * `onFiles(files)` receives only files that follow the rules.
 */
export default function FileDropzone({ label, hint, rules, multiple = false, disabled = false, error, onFiles }) {
  const id = useId();
  const [isOver, setIsOver] = useState(false);
  const [problem, setProblem] = useState('');
  const message = problem || error;

  const accept = (fileList) => {
    const files = [...fileList];
    const found = !multiple && files.length > 1 ? 'Choose one file only' : findFileProblem(files, rules);
    setProblem(found);
    if (!found && files.length > 0) onFiles(files);
  };

  const handleChange = (event) => {
    accept(event.target.files);
    // Choosing the same file again must still fire a change event.
    event.target.value = '';
  };

  const handleDragOver = (event) => {
    event.preventDefault();
    if (!disabled) setIsOver(true);
  };

  const handleDrop = (event) => {
    event.preventDefault();
    setIsOver(false);
    if (!disabled) accept(event.dataTransfer.files);
  };

  return (
    <div className="relative" onDragOver={handleDragOver} onDragLeave={() => setIsOver(false)} onDrop={handleDrop}>
      <input
        id={id}
        type="file"
        className="peer sr-only"
        accept={rules.extensions.join(',')}
        multiple={multiple}
        disabled={disabled}
        aria-invalid={message ? true : undefined}
        aria-describedby={message ? `${id}-hint ${id}-error` : `${id}-hint`}
        onChange={handleChange}
      />
      <label
        htmlFor={id}
        className={`flex flex-col items-center gap-1 rounded-xl border-2 border-dashed px-4 py-5 text-center transition-colors peer-focus-visible:outline-2 peer-focus-visible:outline-offset-2 peer-focus-visible:outline-link ${
          message ? 'border-danger' : isOver ? 'border-primary' : 'border-border-strong'
        } ${isOver ? 'bg-primary-light' : 'bg-surface-input'} ${
          disabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer hover:border-primary hover:bg-primary-light'
        }`}
      >
        <Icon name="upload" className="h-6 w-6 text-link" />
        <span className="font-semibold text-text-dark">{label}</span>
      </label>
      <p id={`${id}-hint`} className="mt-1.5 text-sm text-text-muted">
        {hint}
      </p>
      {message && (
        <p id={`${id}-error`} role="alert" className="mt-1 break-words text-sm text-danger">
          {message}
        </p>
      )}
    </div>
  );
}

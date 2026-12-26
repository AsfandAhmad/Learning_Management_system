import { useId } from 'react';

const CONTROL =
  'w-full rounded-lg border bg-surface-input px-4 py-2.5 text-text-dark placeholder-text-light transition-colors focus:border-primary focus:ring-2 focus:ring-neon/40 disabled:cursor-not-allowed disabled:bg-surface-raised disabled:text-text-muted';

/** Label, hint and error around a form control. `children` receives the props to put on it. */
export default function Field({ id, label, required, error, hint, className = 'mb-4', children }) {
  const generatedId = useId();
  const controlId = id ?? generatedId;
  const errorId = `${controlId}-error`;
  const hintId = `${controlId}-hint`;

  const controlProps = {
    id: controlId,
    required,
    className: `${CONTROL} ${error ? 'border-danger' : 'border-border-strong'}`,
    'aria-invalid': error ? true : undefined,
    'aria-describedby': [error && errorId, hint && hintId].filter(Boolean).join(' ') || undefined,
  };

  return (
    <div className={`w-full ${className}`}>
      {label && (
        <label htmlFor={controlId} className="mb-1.5 block text-sm font-medium text-text-dark">
          {label}
          {required && (
            <span className="ml-1 text-danger" aria-hidden="true">
              *
            </span>
          )}
        </label>
      )}
      {children(controlProps)}
      {hint && (
        <p id={hintId} className="mt-1 text-sm text-text-muted">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

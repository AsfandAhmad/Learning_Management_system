import { useId } from 'react';
import { Link } from 'react-router-dom';

const LINK = 'font-medium text-primary underline';

/** The links open in a new tab so that a half-filled form is not lost. */
export default function AcceptTerms({ checked, error, onChange }) {
  const id = useId();
  const errorId = `${id}-error`;

  return (
    <div className="mb-5">
      <div className="flex items-start gap-3">
        <input
          id={id}
          type="checkbox"
          name="acceptTerms"
          checked={checked}
          onChange={onChange}
          required
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? errorId : undefined}
          className="mt-0.5 h-5 w-5 shrink-0 accent-primary"
        />
        <label htmlFor={id} className="text-sm text-text-muted">
          I accept the{' '}
          <Link to="/terms" target="_blank" className={LINK}>
            terms of use
          </Link>{' '}
          and the{' '}
          <Link to="/privacy" target="_blank" className={LINK}>
            privacy notice
          </Link>
        </label>
      </div>
      {error && (
        <p id={errorId} className="mt-1 text-sm text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

import { useState } from 'react';
import Field from '../ui/Field';
import Icon from '../ui/Icon';

export default function PasswordInput({ label, required, error, hint, className, ...props }) {
  const [isShown, setIsShown] = useState(false);

  return (
    <Field label={label} required={required} error={error} hint={hint} className={className}>
      {(controlProps) => (
        <div className="relative">
          <input
            {...props}
            {...controlProps}
            type={isShown ? 'text' : 'password'}
            className={`${controlProps.className} pr-12`}
          />
          <button
            type="button"
            onClick={() => setIsShown((shown) => !shown)}
            aria-pressed={isShown}
            aria-label={`Show ${label.toLowerCase()}`}
            title={isShown ? 'Hide' : 'Show'}
            className="absolute inset-y-0 right-0 flex w-12 items-center justify-center rounded-lg text-text-muted hover:text-link"
          >
            <Icon name={isShown ? 'eye-off' : 'eye'} className="h-5 w-5" />
          </button>
        </div>
      )}
    </Field>
  );
}

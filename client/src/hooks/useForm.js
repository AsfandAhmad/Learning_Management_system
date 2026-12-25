import { useState } from 'react';
import { getErrorMessage } from '../api/http';

const focusFirstInvalid = (form) => {
  // The fields are only marked invalid once the errors have rendered.
  requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus());
};

/**
 * `validate(values)` returns `{ [field]: message }`. `onSubmit(values)` runs only when that is empty;
 * if it rejects, the server's message becomes `formError`.
 */
export default function useForm({ initial, validate, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  const setValue = (name, value) => {
    setValues((current) => ({ ...current, [name]: value }));
    setErrors((current) => ({ ...current, [name]: undefined }));
  };

  const field = (name) => ({
    name,
    value: values[name],
    error: errors[name],
    onChange: (event) => setValue(name, event.target.value),
  });

  const handleSubmit = async (event) => {
    event.preventDefault();
    const found = validate(values);
    setErrors(found);
    setFormError('');
    if (Object.keys(found).length > 0) {
      focusFirstInvalid(event.currentTarget);
      return;
    }

    setSaving(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setFormError(getErrorMessage(error));
    } finally {
      setSaving(false);
    }
  };

  const reset = () => {
    setValues(initial);
    setErrors({});
    setFormError('');
  };

  return { values, field, setValue, formError, saving, handleSubmit, reset };
}

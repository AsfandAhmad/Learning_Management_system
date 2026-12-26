import { useState } from 'react';
import { getErrorMessage } from '../api/http';
import { useUnsavedChanges } from './useModal';

const focusFirstInvalid = (form) => {
  // The fields are only marked invalid once the errors have rendered.
  requestAnimationFrame(() => form.querySelector('[aria-invalid="true"]')?.focus());
};

const isSame = (a, b) =>
  Array.isArray(a) && Array.isArray(b)
    ? a.length === b.length && a.every((item, index) => Object.is(item, b[index]))
    : Object.is(a, b);

/**
 * `validate(values)` returns `{ [field]: message }`. `onSubmit(values)` runs only when that is empty;
 * if it rejects, the server's message becomes `formError`.
 * `isDirty` is true while there is input that has not been saved. A form rendered inside a Modal reports
 * it to that Modal by itself; a component that renders the Modal passes it on as the `isDirty` prop.
 */
export default function useForm({ initial, validate, onSubmit }) {
  const [values, setValues] = useState(initial);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);
  const [savedValues, setSavedValues] = useState(initial);
  const isDirty =
    values !== savedValues && Object.keys(values).some((name) => !isSame(values[name], initial[name]));
  useUnsavedChanges(isDirty);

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
      setSavedValues(values);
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

  return { values, field, setValue, formError, saving, isDirty, handleSubmit, reset };
}

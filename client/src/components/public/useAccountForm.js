import { useState } from 'react';
import { getErrorMessage } from '../../api/http';

const readValue = ({ type, checked, files, value }) => {
  if (type === 'checkbox') return checked;
  if (type === 'file') return files[0] ?? null;
  return value;
};

/**
 * State for a login or registration form. `validate(values)` returns { field: message },
 * with an empty message for a valid field. `onSubmit(values)` returns a promise.
 */
export default function useAccountForm({ initialValues, validate, onSubmit, failureMessage }) {
  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = ({ target }) => {
    setValues((current) => ({ ...current, [target.name]: readValue(target) }));
    setErrors((current) => ({ ...current, [target.name]: '' }));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    const form = event.currentTarget;
    const nextErrors = validate(values);
    const firstInvalid = Object.keys(nextErrors).find((name) => nextErrors[name]);
    setErrors(nextErrors);
    setFormError('');
    if (firstInvalid) {
      form.elements[firstInvalid].focus();
      return;
    }

    setSubmitting(true);
    try {
      await onSubmit(values);
    } catch (error) {
      setFormError(getErrorMessage(error, failureMessage));
    } finally {
      setSubmitting(false);
    }
  };

  const fieldProps = (name) => ({ name, value: values[name], error: errors[name], onChange: handleChange });

  return { values, errors, formError, submitting, handleChange, handleSubmit, fieldProps };
}

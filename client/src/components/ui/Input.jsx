import Field from './Field';

export default function Input({ id, label, required, error, hint, className, type = 'text', ...props }) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      {(controlProps) => <input type={type} {...props} {...controlProps} />}
    </Field>
  );
}

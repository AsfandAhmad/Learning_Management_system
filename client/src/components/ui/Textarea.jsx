import Field from './Field';

export default function Textarea({ id, label, required, error, hint, className, rows = 4, ...props }) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      {(controlProps) => <textarea rows={rows} {...props} {...controlProps} />}
    </Field>
  );
}

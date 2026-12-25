import Field from './Field';

/** Pass `placeholder={null}` when every choice is a real option. */
export default function Select({
  id,
  label,
  required,
  error,
  hint,
  className,
  options = [],
  placeholder = 'Select an option',
  ...props
}) {
  return (
    <Field id={id} label={label} required={required} error={error} hint={hint} className={className}>
      {(controlProps) => (
        <select {...props} {...controlProps}>
          {placeholder !== null && <option value="">{placeholder}</option>}
          {options.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      )}
    </Field>
  );
}

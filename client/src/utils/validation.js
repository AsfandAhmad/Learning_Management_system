/** Builds the errors object for useForm from `{ field: message | '' | null | false }`. */
export function collectErrors(checks) {
  return Object.fromEntries(Object.entries(checks).filter(([, message]) => message));
}

export function requiredText(value, label, max) {
  const text = value.trim();
  if (!text) return `${label} is required`;
  return max && text.length > max ? `${label} must be at most ${max} characters` : '';
}

/** An empty value is accepted; combine with `requiredNumber` when it is not. */
export function wholeNumber(value, { min = 0, max = Infinity } = {}) {
  if (value === '') return '';
  const number = Number(value);
  if (Number.isInteger(number) && number >= min && number <= max) return '';
  return max === Infinity ? `Enter a whole number of at least ${min}` : `Enter a whole number from ${min} to ${max}`;
}

export function requiredNumber(value, label, limits) {
  return value === '' ? `${label} is required` : wholeNumber(value, limits);
}

export const numberOrNull = (value) => (value === '' ? null : Number(value));

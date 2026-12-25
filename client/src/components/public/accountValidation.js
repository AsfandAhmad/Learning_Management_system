// These limits match the server's.
const MIN_PASSWORD_LENGTH = 8;
const MAX_PASSWORD_BYTES = 72;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const MAX_CV_BYTES = 5 * 1024 * 1024;

function emailError(email) {
  if (!email.trim()) return 'Enter your email address';
  return EMAIL_PATTERN.test(email.trim()) ? '' : 'Enter a valid email address, such as name@example.com';
}

function newPasswordError(password) {
  if (password.length < MIN_PASSWORD_LENGTH) return `Use at least ${MIN_PASSWORD_LENGTH} characters`;
  return new TextEncoder().encode(password).length > MAX_PASSWORD_BYTES ? 'This password is too long' : '';
}

function cvError(file) {
  if (!file) return '';
  if (!/\.(pdf|docx?)$/i.test(file.name)) return 'Choose a PDF, DOC or DOCX file';
  return file.size > MAX_CV_BYTES ? 'The file must be 5 MB or smaller' : '';
}

export const validateLogin = ({ email, password }) => ({
  email: emailError(email),
  password: password ? '' : 'Enter your password',
});

export const validateRegistration = ({ fullName, email, password, confirmPassword, acceptTerms }) => ({
  fullName: fullName.trim() ? '' : 'Enter your full name',
  email: emailError(email),
  password: newPasswordError(password),
  confirmPassword: confirmPassword === password ? '' : 'The passwords do not match',
  acceptTerms: acceptTerms ? '' : 'Accept the terms and privacy notice to continue',
});

export const validateInstructorRegistration = (values) => ({
  ...validateRegistration(values),
  cv: cvError(values.cv),
});

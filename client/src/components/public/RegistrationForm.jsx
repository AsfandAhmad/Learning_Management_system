import { Link, useLocation } from 'react-router-dom';
import Button from '../ui/Button';
import Input from '../ui/Input';
import AcceptTerms from './AcceptTerms';
import FormError from '../ui/FormError';

/** Fields shared by both roles. `form` comes from useAccountForm; `children` are the role's extra fields. */
export default function RegistrationForm({ form, submitLabel, loginPath, children }) {
  const { state } = useLocation();
  const { values, errors, formError, submitting, handleChange, handleSubmit, fieldProps } = form;

  return (
    <>
      <form onSubmit={handleSubmit} noValidate>
        <FormError message={formError} />
        <Input label="Full name" autoComplete="name" maxLength={100} required {...fieldProps('fullName')} />
        <Input
          label="Email"
          type="email"
          autoComplete="email"
          maxLength={120}
          required
          {...fieldProps('email')}
        />
        <Input
          label="Password"
          type="password"
          autoComplete="new-password"
          hint="At least 8 characters"
          required
          {...fieldProps('password')}
        />
        <Input
          label="Confirm password"
          type="password"
          autoComplete="new-password"
          required
          {...fieldProps('confirmPassword')}
        />
        {children}
        <AcceptTerms checked={values.acceptTerms} error={errors.acceptTerms} onChange={handleChange} />
        <Button type="submit" fullWidth loading={submitting}>
          {submitLabel}
        </Button>
      </form>

      <p className="mt-6 text-center text-sm text-text-muted">
        Already have an account?{' '}
        <Link to={loginPath} state={state} className="font-semibold text-primary hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}

import { Link, useLocation } from 'react-router-dom';
import Button from '../ui/Button';
import Input from '../ui/Input';
import AcceptTerms from './AcceptTerms';
import PasswordInput from './PasswordInput';
import FormError from '../ui/FormError';

/** Fields shared by both roles. `form` comes from useAccountForm; `children` are the role's extra fields. */
export default function RegistrationForm({ form, submitLabel, loginPath, children }) {
  const { state } = useLocation();
  const { values, errors, formError, submitting, handleChange, handleSubmit, fieldProps } = form;

  return (
    <>
      <form onSubmit={handleSubmit} noValidate data-tour="account-form">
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
        <div className="grid gap-x-4 sm:grid-cols-2">
          <PasswordInput
            label="Password"
            autoComplete="new-password"
            hint="At least 8 characters"
            required
            {...fieldProps('password')}
          />
          <PasswordInput
            label="Confirm password"
            autoComplete="new-password"
            required
            {...fieldProps('confirmPassword')}
          />
        </div>
        {children}
        <AcceptTerms checked={values.acceptTerms} error={errors.acceptTerms} onChange={handleChange} />
        <Button type="submit" size="lg" fullWidth loading={submitting}>
          {submitLabel}
        </Button>
      </form>

      <p data-tour="account-other" className="mt-8 border-t border-border pt-6 text-center text-text-muted">
        Already have an account?{' '}
        <Link to={loginPath} state={state} className="font-semibold text-link hover:underline">
          Log in
        </Link>
      </p>
    </>
  );
}

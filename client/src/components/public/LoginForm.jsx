import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import Input from '../ui/Input';
import FormError from '../ui/FormError';
import { validateLogin } from './accountValidation';
import PasswordInput from './PasswordInput';
import useAccountForm from './useAccountForm';

const INITIAL_VALUES = { email: '', password: '' };

/**
 * `request(credentials)` is the login call for one role. GuestRoute redirects after `login()`.
 * Roles that people can sign up for pass `registerPath`, `registerLabel` and `otherLogin`.
 */
export default function LoginForm({ request, registerPath, registerLabel, otherLogin }) {
  const { login } = useAuth();
  const { state } = useLocation();
  const { formError, submitting, handleSubmit, fieldProps } = useAccountForm({
    initialValues: INITIAL_VALUES,
    validate: validateLogin,
    failureMessage: 'Could not log you in. Please try again.',
    onSubmit: async (values) => {
      const { data } = await request(values);
      login(data.token);
    },
  });

  return (
    <>
      <form onSubmit={handleSubmit} noValidate data-tour="account-form">
        <FormError message={formError} />
        <Input label="Email" type="email" autoComplete="email" required {...fieldProps('email')} />
        <PasswordInput label="Password" autoComplete="current-password" required {...fieldProps('password')} />
        <Button type="submit" fullWidth size="lg" loading={submitting} className="mt-2">
          Log in
        </Button>
      </form>

      {registerPath && (
        <div data-tour="account-other" className="mt-8 space-y-3 border-t border-border pt-6 text-center text-text-muted">
          <p>
            Don&apos;t have an account?{' '}
            <Link to={registerPath} state={state} className="font-semibold text-link hover:underline">
              {registerLabel}
            </Link>
          </p>
          <p>
            <Link to={otherLogin.to} className="font-semibold text-link hover:underline">
              {otherLogin.label}
            </Link>
          </p>
        </div>
      )}
    </>
  );
}

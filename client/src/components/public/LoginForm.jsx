import { Link, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import Button from '../ui/Button';
import Input from '../ui/Input';
import FormError from '../ui/FormError';
import { validateLogin } from './accountValidation';
import useAccountForm from './useAccountForm';

const INITIAL_VALUES = { email: '', password: '' };

/** `request(credentials)` is the login call for one role. GuestRoute redirects after `login()`. */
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
      <form onSubmit={handleSubmit} noValidate>
        <FormError message={formError} />
        <Input label="Email" type="email" autoComplete="email" required {...fieldProps('email')} />
        <Input
          label="Password"
          type="password"
          autoComplete="current-password"
          required
          {...fieldProps('password')}
        />
        <Button type="submit" fullWidth loading={submitting} className="mt-2">
          Log in
        </Button>
      </form>

      {registerPath && (
        <p className="mt-6 text-center text-sm text-text-muted">
          Don&apos;t have an account?{' '}
          <Link to={registerPath} state={state} className="font-semibold text-primary hover:underline">
            {registerLabel}
          </Link>
        </p>
      )}
      {otherLogin && (
        <p className="mt-3 text-center text-sm text-text-muted">
          <Link to={otherLogin.to} className="font-semibold text-primary hover:underline">
            {otherLogin.label}
          </Link>
        </p>
      )}
    </>
  );
}

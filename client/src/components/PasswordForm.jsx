import { useToast } from '../context/ToastContext';
import Input from './ui/Input';
import FormActions from './ui/FormActions';
import FormError from './ui/FormError';
import useForm from '../hooks/useForm';
import { collectErrors } from '../utils/validation';

const validate = ({ currentPassword, newPassword, confirmation }) =>
  collectErrors({
    currentPassword: !currentPassword && 'Enter your current password',
    newPassword:
      (newPassword.length < 8 && 'Use at least 8 characters') ||
      (newPassword === currentPassword && 'Choose a password you are not using now'),
    confirmation: confirmation !== newPassword && 'The passwords do not match',
  });

/** `changePassword({ currentPassword, newPassword })` is the API call for the user's role. */
export default function PasswordForm({ changePassword }) {
  const toast = useToast();
  const { field, formError, saving, handleSubmit, reset } = useForm({
    initial: { currentPassword: '', newPassword: '', confirmation: '' },
    validate,
    onSubmit: async ({ currentPassword, newPassword }) => {
      await changePassword({ currentPassword, newPassword });
      toast.success('Password changed');
      reset();
    },
  });

  return (
    <form onSubmit={handleSubmit} noValidate>
      <FormError message={formError} />
      <Input
        label="Current password"
        type="password"
        required
        autoComplete="current-password"
        {...field('currentPassword')}
      />
      <Input
        label="New password"
        type="password"
        required
        autoComplete="new-password"
        hint="At least 8 characters"
        {...field('newPassword')}
      />
      <Input
        label="Confirm new password"
        type="password"
        required
        autoComplete="new-password"
        {...field('confirmation')}
      />
      <FormActions submitLabel="Change password" saving={saving} />
    </form>
  );
}

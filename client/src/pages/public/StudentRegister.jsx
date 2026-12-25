import { authAPI } from '../../api/services';
import AuthLayout from '../../components/AuthLayout';
import RegistrationForm from '../../components/public/RegistrationForm';
import { validateRegistration } from '../../components/public/accountValidation';
import useAccountForm from '../../components/public/useAccountForm';
import { useAuth } from '../../context/AuthContext';

const INITIAL_VALUES = { fullName: '', email: '', password: '', confirmPassword: '', acceptTerms: false };

export default function StudentRegister() {
  const { login } = useAuth();
  const form = useAccountForm({
    initialValues: INITIAL_VALUES,
    validate: validateRegistration,
    failureMessage: 'Could not create your account. Please try again.',
    onSubmit: async ({ fullName, email, password }) => {
      const { data } = await authAPI.registerStudent({ fullName, email, password });
      login(data.token);
    },
  });

  return (
    <AuthLayout title="Create a student account" subtitle="Enroll in courses and track your progress">
      <RegistrationForm form={form} submitLabel="Create account" loginPath="/student/login" />
    </AuthLayout>
  );
}

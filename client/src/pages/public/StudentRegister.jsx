import { authAPI } from '../../api/services';
import AccountPage from '../../components/public/AccountPage';
import { REGISTER_TOUR } from '../../components/public/accountTour';
import RegistrationForm from '../../components/public/RegistrationForm';
import { validateRegistration } from '../../components/public/accountValidation';
import useAccountForm from '../../components/public/useAccountForm';
import { useAuth } from '../../context/AuthContext';
import useTour from '../../components/tour/useTour';

const INITIAL_VALUES = { fullName: '', email: '', password: '', confirmPassword: '', acceptTerms: false };

export default function StudentRegister() {
  useTour('student-register', REGISTER_TOUR);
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
    <AccountPage role="student" title="Create a student account" subtitle="Enroll in courses and track your progress">
      <RegistrationForm form={form} submitLabel="Create account" loginPath="/student/login" />
    </AccountPage>
  );
}

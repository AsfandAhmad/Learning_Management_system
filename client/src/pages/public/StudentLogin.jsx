import { authAPI } from '../../api/services';
import AuthLayout from '../../components/AuthLayout';
import LoginForm from '../../components/public/LoginForm';

export default function StudentLogin() {
  return (
    <AuthLayout title="Student login" subtitle="Log in to continue learning">
      <LoginForm
        request={authAPI.loginStudent}
        registerPath="/student/register"
        registerLabel="Sign up as a student"
        otherLogin={{ to: '/instructor/login', label: 'Log in as an instructor' }}
      />
    </AuthLayout>
  );
}

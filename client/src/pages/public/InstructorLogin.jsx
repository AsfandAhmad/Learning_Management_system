import { authAPI } from '../../api/services';
import AuthLayout from '../../components/AuthLayout';
import LoginForm from '../../components/public/LoginForm';

export default function InstructorLogin() {
  return (
    <AuthLayout title="Instructor login" subtitle="Log in to manage your courses">
      <LoginForm
        request={authAPI.loginTeacher}
        registerPath="/instructor/register"
        registerLabel="Apply to teach"
        otherLogin={{ to: '/student/login', label: 'Log in as a student' }}
      />
    </AuthLayout>
  );
}

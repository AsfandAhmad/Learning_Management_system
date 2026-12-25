import { authAPI } from '../../api/services';
import AuthLayout from '../../components/AuthLayout';
import LoginForm from '../../components/public/LoginForm';

export default function AdminLogin() {
  return (
    <AuthLayout title="Admin login" subtitle="For site administrators only">
      <LoginForm request={authAPI.loginAdmin} />
    </AuthLayout>
  );
}

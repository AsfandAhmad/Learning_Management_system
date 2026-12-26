import { authAPI } from '../../api/services';
import AccountPage from '../../components/public/AccountPage';
import { LOGIN_TOUR } from '../../components/public/accountTour';
import LoginForm from '../../components/public/LoginForm';
import useTour from '../../components/tour/useTour';

export default function AdminLogin() {
  useTour('admin-login', LOGIN_TOUR);

  return (
    <AccountPage role="admin" title="Admin login" subtitle="For site administrators only">
      <LoginForm request={authAPI.loginAdmin} />
    </AccountPage>
  );
}

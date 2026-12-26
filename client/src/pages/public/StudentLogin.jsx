import { authAPI } from '../../api/services';
import AccountPage from '../../components/public/AccountPage';
import { LOGIN_TOUR } from '../../components/public/accountTour';
import LoginForm from '../../components/public/LoginForm';
import useTour from '../../components/tour/useTour';

export default function StudentLogin() {
  useTour('student-login', LOGIN_TOUR);

  return (
    <AccountPage role="student" title="Student login" subtitle="Log in to continue learning">
      <LoginForm
        request={authAPI.loginStudent}
        registerPath="/student/register"
        registerLabel="Sign up as a student"
        otherLogin={{ to: '/instructor/login', label: 'Log in as an instructor' }}
      />
    </AccountPage>
  );
}

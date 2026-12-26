import { authAPI } from '../../api/services';
import AccountPage from '../../components/public/AccountPage';
import { LOGIN_TOUR } from '../../components/public/accountTour';
import LoginForm from '../../components/public/LoginForm';
import useTour from '../../components/tour/useTour';

export default function InstructorLogin() {
  useTour('instructor-login', LOGIN_TOUR);

  return (
    <AccountPage role="instructor" title="Instructor login" subtitle="Log in to manage your courses">
      <LoginForm
        request={authAPI.loginTeacher}
        registerPath="/instructor/register"
        registerLabel="Apply to teach"
        otherLogin={{ to: '/student/login', label: 'Log in as a student' }}
      />
    </AccountPage>
  );
}

import { studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import PasswordForm from '../../components/PasswordForm';
import ProfileForm from '../../components/student/ProfileForm';
import useTour from '../../components/tour/useTour';
import { formatDate } from '../../utils/format';
import Icon from '../../components/ui/Icon';
import Card, { CardHeader, CardTitle } from '../../components/ui/Card';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

const TOUR = [
  {
    target: '[data-tour="profile-details"]',
    title: 'Your name',
    text: 'This name is shown to instructors and printed on your certificates.',
  },
  {
    target: '[data-tour="profile-password"]',
    title: 'Change your password',
    text: 'You need your current password to choose a new one.',
  },
];

export default function Profile() {
  useTour('student-profile', TOUR);
  const { user } = useAuth();
  const {
    data: profile,
    loading,
    error,
    reload,
  } = useAsync(async () => (await studentAPI.getProfile()).data);

  return (
    <>
      <PageHeader title="Profile" subtitle="Your name and password." />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {profile && !error && (
        <div className="space-y-6">
          <Card className="flex flex-wrap items-center gap-5">
            <span className="rounded-full bg-primary p-4 text-white shadow-[0_0_24px_var(--glow)]">
              <Icon name="user" className="h-10 w-10" />
            </span>
            <div className="min-w-0">
              <p className="break-words text-xl font-bold text-text-dark">{user.fullName}</p>
              <p className="break-words text-text-muted">{profile.Email}</p>
              <p className="mt-1 text-sm text-text-muted">Member since {formatDate(profile.CreatedAt)}</p>
            </div>
          </Card>
          <div className="grid items-start gap-6 lg:grid-cols-2">
            <div data-tour="profile-details">
              <Card>
                <CardHeader>
                  <CardTitle>Your details</CardTitle>
                </CardHeader>
                <ProfileForm profile={profile} />
              </Card>
            </div>
            <div data-tour="profile-password">
              <Card>
                <CardHeader>
                  <CardTitle>Change password</CardTitle>
                </CardHeader>
                <PasswordForm changePassword={studentAPI.changePassword} />
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

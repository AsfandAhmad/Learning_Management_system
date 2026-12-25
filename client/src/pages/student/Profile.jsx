import { studentAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import PasswordForm from '../../components/PasswordForm';
import ProfileForm from '../../components/student/ProfileForm';
import { formatDate } from '../../utils/format';
import Card, { CardHeader, CardTitle } from '../../components/ui/Card';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

export default function Profile() {
  const {
    data: profile,
    loading,
    error,
    reload,
  } = useAsync(async () => (await studentAPI.getProfile()).data);

  return (
    <>
      <PageHeader title="Profile" subtitle={profile ? `Member since ${formatDate(profile.CreatedAt)}` : undefined} />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {profile && !error && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Your details</CardTitle>
            </CardHeader>
            <ProfileForm profile={profile} />
          </Card>
          <Card>
            <CardHeader>
              <CardTitle>Change password</CardTitle>
            </CardHeader>
            <PasswordForm changePassword={studentAPI.changePassword} />
          </Card>
        </div>
      )}
    </>
  );
}

import { getErrorMessage } from '../../api/http';
import { teacherAPI } from '../../api/services';
import CvCard from '../../components/teacher/CvCard';
import PasswordForm from '../../components/PasswordForm';
import ProfileForm from '../../components/teacher/ProfileForm';
import Card, { CardHeader, CardTitle } from '../../components/ui/Card';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

async function loadCv(teacherId) {
  try {
    return (await teacherAPI.getCV(teacherId)).data;
  } catch (error) {
    if (error.response?.status === 404) return null;
    throw error;
  }
}

async function loadProfile(teacherId) {
  const [profile, cv] = await Promise.all([teacherAPI.getProfile(), loadCv(teacherId)]);
  return { profile: profile.data, cv };
}

export default function Profile() {
  const { user } = useAuth();
  const teacherId = user?.teacherId;
  const { data, loading, error, reload } = useAsync(() => loadProfile(teacherId), [teacherId]);

  return (
    <>
      <PageHeader title="Profile" subtitle="Your details, CV and password" />
      {loading && <Spinner size="lg" centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && (
        <div className="grid items-start gap-6 lg:grid-cols-2">
          <Card>
            <CardHeader>
              <CardTitle>Personal details</CardTitle>
            </CardHeader>
            <ProfileForm profile={data.profile} />
          </Card>
          <div className="space-y-6">
            <CvCard cv={data.cv} onChanged={reload} />
            <Card>
              <CardHeader>
                <CardTitle>Password</CardTitle>
              </CardHeader>
              <PasswordForm changePassword={teacherAPI.changePassword} />
            </Card>
          </div>
        </div>
      )}
    </>
  );
}

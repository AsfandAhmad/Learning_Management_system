import { getErrorMessage } from '../../api/http';
import { teacherAPI } from '../../api/services';
import CvCard from '../../components/teacher/CvCard';
import PasswordForm from '../../components/PasswordForm';
import Initials from '../../components/teacher/Initials';
import ProfileForm from '../../components/teacher/ProfileForm';
import useTour from '../../components/tour/useTour';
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

  useTour('teacher-profile', [
    {
      target: '[data-tour="profile-details"]',
      title: 'Your details',
      text: 'Students see your name, qualification and bio on your course pages.',
    },
    {
      target: '[data-tour="profile-cv"]',
      title: 'Your CV',
      text: 'Drop a new file here to replace it. Only you and administrators can open it.',
    },
    {
      target: '[data-tour="profile-password"]',
      title: 'Your password',
      text: 'Enter your current password to choose a new one.',
    },
  ]);

  return (
    <>
      <PageHeader title="Profile" subtitle="Your details, CV and password" />
      {loading && <Spinner size="lg" centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && (
        <div className="grid items-start gap-6 lg:grid-cols-5">
          <div data-tour="profile-details" className="lg:col-span-3">
            <Card>
              <div className="mb-6 flex items-center gap-4 border-b border-border pb-6">
                <Initials name={data.profile.FullName} large />
                <div className="min-w-0">
                  <h2 className="break-words text-xl font-bold text-text-dark">{data.profile.FullName}</h2>
                  <p className="text-text-muted">Instructor</p>
                </div>
              </div>
              <ProfileForm profile={data.profile} />
            </Card>
          </div>
          <div className="space-y-6 lg:col-span-2">
            <div data-tour="profile-cv">
              <CvCard cv={data.cv} onChanged={reload} />
            </div>
            <div data-tour="profile-password">
              <Card>
                <CardHeader>
                  <CardTitle>Password</CardTitle>
                </CardHeader>
                <PasswordForm changePassword={teacherAPI.changePassword} />
              </Card>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

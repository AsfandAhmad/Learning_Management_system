import { useParams, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import AssessmentsTab from '../../components/teacher/AssessmentsTab';
import CourseStatusBadge from '../../components/teacher/CourseStatusBadge';
import CurriculumTab from '../../components/teacher/CurriculumTab';
import PublishButton from '../../components/teacher/PublishButton';
import SettingsTab from '../../components/teacher/SettingsTab';
import StudentsTab from '../../components/teacher/StudentsTab';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import Tabs from '../../components/ui/Tabs';
import useAsync from '../../hooks/useAsync';

const COURSES_CRUMB = { label: 'My courses', to: '/teacher/courses' };

export default function CourseBuilder() {
  const { courseId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const {
    data: course,
    loading,
    error,
    reload,
  } = useAsync(async () => (await coursesAPI.getCourseById(courseId)).data, [courseId]);

  if (loading || error || !course.IsInstructor) {
    return (
      <>
        <PageHeader title="Course" breadcrumbs={[COURSES_CRUMB, { label: 'Course' }]} />
        {loading && <Spinner size="lg" centered />}
        {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
        {course && !error && (
          <EmptyState
            icon="lock"
            title="This is not your course"
            description="Only the instructor who created a course can manage it."
            action={<Button to="/teacher/courses">Go to my courses</Button>}
          />
        )}
      </>
    );
  }

  const tabs = [
    { id: 'curriculum', label: 'Curriculum', content: <CurriculumTab course={course} reload={reload} /> },
    { id: 'assessments', label: 'Assessments', content: <AssessmentsTab course={course} /> },
    { id: 'students', label: `Students (${course.StudentCount})`, content: <StudentsTab course={course} /> },
    { id: 'settings', label: 'Settings', content: <SettingsTab course={course} reload={reload} /> },
  ];

  return (
    <>
      <PageHeader
        title={course.Title}
        subtitle={[course.Category, course.Level].filter(Boolean).join(' / ')}
        breadcrumbs={[COURSES_CRUMB, { label: course.Title }]}
        actions={
          <>
            <span className="self-center">
              <CourseStatusBadge status={course.Status} />
            </span>
            <Button to={`/courses/${course.CourseID}`} variant="outline" icon="eye">
              Preview
            </Button>
            <PublishButton course={course} onChanged={reload} />
          </>
        }
      />
      <Tabs
        tabs={tabs}
        activeTab={searchParams.get('tab') ?? 'curriculum'}
        onChange={(tab) => setSearchParams({ tab }, { replace: true })}
      />
    </>
  );
}

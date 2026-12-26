import { useParams, useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import AssessmentsTab from '../../components/teacher/AssessmentsTab';
import CourseStatusBadge from '../../components/teacher/CourseStatusBadge';
import CurriculumTab from '../../components/teacher/CurriculumTab';
import PublishButton from '../../components/teacher/PublishButton';
import SettingsTab from '../../components/teacher/SettingsTab';
import StudentsTab from '../../components/teacher/StudentsTab';
import useTour from '../../components/tour/useTour';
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

  useTour('teacher-course-builder', [
    {
      target: '[role="tablist"]',
      title: 'Four parts of a course',
      text: 'Lessons are under Curriculum. Quizzes and assignments, students and settings have their own tabs.',
    },
    {
      target: '[data-tour="course-add"]',
      title: 'Add content',
      text: 'Make a section first, then add lessons to it. You can hide a lesson with the eye button.',
    },
    {
      target: '[data-tour="course-preview"]',
      title: 'See it like a student',
      text: 'Opens the public page of this course.',
    },
    {
      target: '[data-tour="course-publish"]',
      title: 'Publish',
      text: 'Students can find and join the course once it is published. It needs at least one lesson.',
    },
  ]);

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
        subtitle={
          <span className="flex flex-wrap items-center gap-3">
            <CourseStatusBadge status={course.Status} />
            {[course.Category, course.Level].filter(Boolean).join(' / ')}
          </span>
        }
        breadcrumbs={[COURSES_CRUMB, { label: course.Title }]}
        actions={
          <>
            <span data-tour="course-preview">
              <Button to={`/courses/${course.CourseID}`} variant="outline" icon="eye">
                Preview
              </Button>
            </span>
            <span data-tour="course-publish">
              <PublishButton course={course} onChanged={reload} />
            </span>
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

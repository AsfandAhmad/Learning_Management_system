import { useParams } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import CourseOutline from '../../components/public/CourseOutline';
import CourseThumbnail from '../../components/CourseThumbnail';
import EnrollAction from '../../components/public/EnrollAction';
import { countOf } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import Button from '../../components/ui/Button';
import Card, { CardTitle } from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Icon from '../../components/ui/Icon';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

function CheckList({ title, items, icon }) {
  if (!items?.length) return null;

  return (
    <Card>
      <CardTitle className="mb-3">{title}</CardTitle>
      <ul className="space-y-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-text-dark">
            <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-primary" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function CourseFacts({ course }) {
  const facts = [
    ['Level', course.Level],
    ['Lessons', course.LessonCount],
    ['Students', course.StudentCount],
    ['Estimated time', course.EstimatedHours ? countOf(course.EstimatedHours, 'hour') : null],
  ].filter(([, value]) => value !== null && value !== undefined);

  return (
    <dl className="mt-5 space-y-2 border-t border-border pt-5 text-sm">
      {facts.map(([label, value]) => (
        <div key={label} className="flex justify-between gap-4">
          <dt className="text-text-muted">{label}</dt>
          <dd className="font-medium text-text-dark">{value}</dd>
        </div>
      ))}
    </dl>
  );
}

function CourseDetails({ course }) {
  const isPublished = course.Status === 'Published';

  return (
    <>
      <PageHeader
        title={course.Title}
        subtitle={`By ${course.TeacherName}`}
        breadcrumbs={[{ label: 'Courses', to: '/courses' }, { label: course.Title }]}
        actions={
          <>
            {course.Category && <Badge variant="primary">{course.Category}</Badge>}
            {!isPublished && <Badge variant="warning">{course.Status}: not visible to the public</Badge>}
          </>
        }
      />
      <div className="grid items-start gap-6 lg:grid-cols-3">
        <aside aria-label="Enrollment" className="lg:sticky lg:top-24 lg:order-last">
          <Card className="overflow-hidden p-0!">
            <CourseThumbnail url={course.ThumbnailURL} className="h-44 w-full rounded-none!" />
            <div className="p-4 sm:p-6">
              <EnrollAction course={course} />
              <CourseFacts course={course} />
            </div>
          </Card>
        </aside>
        <div className="min-w-0 space-y-6 lg:col-span-2">
          <Card>
            <CardTitle className="mb-3">About this course</CardTitle>
            <p className="whitespace-pre-line break-words text-text-dark">
              {course.Description || 'The instructor has not added a description.'}
            </p>
          </Card>
          <CheckList title="What you will learn" items={course.learningOutcomes} icon="check" />
          <CheckList title="Before you start" items={course.prerequisitesList} icon="info" />
          <section aria-labelledby="outline-heading">
            <h2 id="outline-heading" className="mb-3 text-lg font-semibold text-text-dark">
              Course content
            </h2>
            <CourseOutline sections={course.sections} />
          </section>
          <Card>
            <CardTitle className="mb-3">Your instructor</CardTitle>
            <p className="font-semibold text-text-dark">{course.TeacherName}</p>
            {course.Qualification && <p className="break-words text-sm text-text-muted">{course.Qualification}</p>}
            {course.TeacherBio && (
              <p className="mt-3 whitespace-pre-line break-words text-text-dark">{course.TeacherBio}</p>
            )}
          </Card>
        </div>
      </div>
    </>
  );
}

export default function CoursePreview() {
  const { courseId } = useParams();
  const { isAuthenticated } = useAuth();
  const { data, loading, error, reload } = useAsync(
    async () => (await coursesAPI.getCourseById(courseId)).data,
    [courseId, isAuthenticated]
  );
  const isMissing = [400, 404].includes(error?.response?.status);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      {loading && <Spinner centered />}
      {isMissing && (
        <>
          <PageHeader title="Course not found" />
          <EmptyState
            icon="book"
            title="This course is not available"
            description="It may have been removed or is not published."
            action={<Button to="/courses">Browse courses</Button>}
          />
        </>
      )}
      {error && !isMissing && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && <CourseDetails course={data} />}
    </div>
  );
}

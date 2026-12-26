import { useParams } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import useTour from '../../components/tour/useTour';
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

const TOUR = [
  {
    target: '[data-tour="preview-facts"]',
    title: 'The course at a glance',
    text: 'See the level, how many lessons there are and who else is studying.',
  },
  {
    target: '[data-tour="preview-enroll"]',
    title: 'Join from here',
    text: 'Your next step is always here: log in, enroll, or go back to a course you have joined.',
  },
  {
    target: '[data-tour="preview-outline"]',
    title: 'Look inside',
    text: 'Choose a section to see the lessons in it.',
  },
];

function CheckList({ title, items, icon }) {
  if (!items?.length) return null;

  return (
    <Card>
      <CardTitle className="mb-4 text-xl!">{title}</CardTitle>
      <ul className="grid gap-x-6 gap-y-3 sm:grid-cols-2">
        {items.map((item) => (
          <li key={item} className="flex items-start gap-3 text-text-dark">
            <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0 text-link" />
            <span className="min-w-0 break-words">{item}</span>
          </li>
        ))}
      </ul>
    </Card>
  );
}

function CourseFacts({ course }) {
  const facts = [
    ['chart', 'Level', course.Level],
    ['book', 'Lessons', course.LessonCount],
    ['users', 'Students', course.StudentCount],
    ['clock', 'Estimated time', course.EstimatedHours ? countOf(course.EstimatedHours, 'hour') : null],
  ].filter(([, , value]) => value !== null && value !== undefined);

  return (
    <dl
      data-tour="preview-facts"
      className="flex flex-wrap gap-x-10 gap-y-5 border-t border-border pt-6 sm:gap-x-14"
    >
      {facts.map(([icon, label, value]) => (
        <div key={label} className="flex items-center gap-3">
          <Icon name={icon} className="h-6 w-6 shrink-0 text-link" />
          <div>
            <dt className="text-sm text-text-muted">{label}</dt>
            <dd className="font-bold text-text-dark">{value}</dd>
          </div>
        </div>
      ))}
    </dl>
  );
}

function CourseDetails({ course }) {
  const isPublished = course.Status === 'Published';

  return (
    <div className="grid items-start gap-6 lg:grid-cols-3">
      <div className="glass rounded-2xl p-5 sm:p-8 lg:col-span-2">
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
        <CourseFacts course={course} />
      </div>
      <aside aria-label="Enrollment" className="lg:sticky lg:top-24 lg:row-span-2">
        <Card className="overflow-hidden p-0!">
          <CourseThumbnail url={course.ThumbnailURL} className="h-48 w-full rounded-none!" />
          <div data-tour="preview-enroll" className="p-5 sm:p-6">
            <EnrollAction course={course} />
          </div>
        </Card>
      </aside>
      <div className="min-w-0 space-y-6 lg:col-span-2">
        <Card>
          <CardTitle className="mb-3 text-xl!">About this course</CardTitle>
          <p className="whitespace-pre-line break-words text-text-dark">
            {course.Description || 'The instructor has not added a description.'}
          </p>
        </Card>
        <CheckList title="What you will learn" items={course.learningOutcomes} icon="check" />
        <CheckList title="Before you start" items={course.prerequisitesList} icon="info" />
        <section aria-labelledby="outline-heading" data-tour="preview-outline">
          <h2 id="outline-heading" className="mb-4 mt-10 text-2xl font-bold text-text-dark">
            Course content
          </h2>
          <CourseOutline sections={course.sections} />
        </section>
        <Card>
          <CardTitle className="mb-4 text-xl!">Your instructor</CardTitle>
          <div className="flex items-start gap-4">
            <span className="rounded-full bg-primary-light p-3 text-link">
              <Icon name="user" className="h-6 w-6" />
            </span>
            <div className="min-w-0">
              <p className="break-words font-bold text-text-dark">{course.TeacherName}</p>
              {course.Qualification && (
                <p className="break-words text-sm text-text-muted">{course.Qualification}</p>
              )}
            </div>
          </div>
          {course.TeacherBio && (
            <p className="mt-4 whitespace-pre-line break-words text-text-dark">{course.TeacherBio}</p>
          )}
        </Card>
      </div>
    </div>
  );
}

export default function CoursePreview() {
  const { courseId } = useParams();
  const { isAuthenticated } = useAuth();
  const { data, loading, error, reload } = useAsync(
    async () => (await coursesAPI.getCourseById(courseId)).data,
    [courseId, isAuthenticated]
  );
  useTour('course-preview', TOUR);
  const isMissing = [400, 404].includes(error?.response?.status);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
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

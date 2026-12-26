import { Link } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import FilteredList from '../../components/admin/FilteredList';
import StatusBadge from '../../components/admin/StatusBadge';
import CourseThumbnail from '../../components/CourseThumbnail';
import { countOf, formatDate } from '../../utils/format';
import useTour from '../../components/tour/useTour';
import Button from '../../components/ui/Button';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

const STATUSES = ['Published', 'Draft', 'Rejected'];
const SEARCH_FIELDS = ['Title', 'TeacherName', 'Category'];

const TOUR = [
  {
    target: '[data-tour="search"]',
    title: 'Find a course',
    text: 'Search by title, teacher or category.',
  },
  {
    target: '[data-tour="status"]',
    title: 'Pick a status',
    text: 'Drafts are courses that students cannot see yet.',
  },
  {
    target: '[data-tour="course-lessons"]',
    title: 'See the lessons',
    text: 'Open the lessons of a course in the content manager, where you can edit, hide or delete them.',
  },
  {
    target: '[data-tour="course-actions"]',
    title: 'View or add',
    text: 'View the course page, or add a lesson to the course.',
  },
];

const COLUMNS = [
  {
    label: 'Course',
    render: (course) => (
      <div className="flex items-center gap-3">
        <CourseThumbnail url={course.ThumbnailURL} className="aspect-video w-20 shrink-0" />
        <div className="min-w-0">
          <span className="block break-words font-semibold">{course.Title}</span>
          <span className="block text-text-muted">{course.Category || 'No category'}</span>
        </div>
      </div>
    ),
  },
  { label: 'Teacher', render: (course) => course.TeacherName },
  { label: 'Status', render: (course) => <StatusBadge status={course.Status} /> },
  {
    label: 'Lessons',
    render: (course) => (
      <Link
        to={`/admin/content?search=${encodeURIComponent(course.Title)}`}
        aria-label={`${countOf(course.LessonCount, 'lesson')} in ${course.Title}`}
        data-tour="course-lessons"
        className="whitespace-nowrap rounded font-semibold text-link underline underline-offset-4"
      >
        {countOf(course.LessonCount, 'lesson')}
      </Link>
    ),
  },
  { label: 'Students', render: (course) => course.StudentCount },
  { label: 'Created', render: (course) => formatDate(course.CreatedAt) },
  {
    label: 'Actions',
    hideLabel: true,
    render: (course) => (
      <div data-tour="course-actions" className="flex gap-2 lg:justify-end">
        <Button size="sm" variant="outline" to={`/courses/${course.CourseID}`} aria-label={`View ${course.Title}`}>
          View
        </Button>
        <Button
          size="sm"
          to={`/admin/content/new?course=${course.CourseID}`}
          aria-label={`Add a lesson to ${course.Title}`}
          className="whitespace-nowrap"
        >
          Add lesson
        </Button>
      </div>
    ),
  },
];

export default function Courses() {
  useTour('admin-courses', TOUR);
  const { data, loading, error, reload } = useAsync(async () => (await adminAPI.getAllCourses()).data.courses);

  return (
    <>
      <PageHeader title="Courses" subtitle="Every course on the site, including drafts" />
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && (
        <FilteredList
          rows={data}
          noun="course"
          statuses={STATUSES}
          searchFields={SEARCH_FIELDS}
          searchHint="Title, teacher or category"
          columns={COLUMNS}
          rowKey="CourseID"
          emptyIcon="book"
          emptyText="Courses will appear here when instructors create them."
        />
      )}
    </>
  );
}

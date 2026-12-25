import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import FilteredList from '../../components/admin/FilteredList';
import StatusBadge from '../../components/admin/StatusBadge';
import { formatDate } from '../../utils/format';
import Button from '../../components/ui/Button';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import useAsync from '../../hooks/useAsync';

const STATUSES = ['Published', 'Draft', 'Rejected'];
const SEARCH_FIELDS = ['Title', 'TeacherName', 'Category'];

const COLUMNS = [
  { label: 'Title', render: (course) => <span className="font-semibold">{course.Title}</span> },
  { label: 'Teacher', render: (course) => course.TeacherName },
  { label: 'Category', render: (course) => course.Category || '–' },
  { label: 'Status', render: (course) => <StatusBadge status={course.Status} /> },
  { label: 'Lessons', render: (course) => course.LessonCount },
  { label: 'Students', render: (course) => course.StudentCount },
  { label: 'Created', render: (course) => formatDate(course.CreatedAt) },
  {
    label: 'Actions',
    hideLabel: true,
    render: (course) => (
      <Button size="sm" variant="outline" to={`/courses/${course.CourseID}`} aria-label={`View ${course.Title}`}>
        View
      </Button>
    ),
  },
];

export default function Courses() {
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
          emptyText="Courses will appear here when instructors create them."
        />
      )}
    </>
  );
}

import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import CourseCard from '../../components/public/CourseCard';
import CourseFilters from '../../components/public/CourseFilters';
import { countOf } from '../../utils/format';
import useQueryFilters, { matchesSearch } from '../../hooks/useQueryFilters';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import Spinner from '../../components/ui/Spinner';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

const FILTERS = ['search', 'category', 'level'];

const matches = (course, { search, category, level }) =>
  matchesSearch(search, [course.Title, course.Description, course.TeacherName]) &&
  (!category || course.Category === category) &&
  (!level || course.Level === level);

function CatalogContent() {
  const { isAuthenticated } = useAuth();
  // The whole list is needed for the category options, so filtering happens here without more requests.
  const { data, loading, error, reload } = useAsync(
    async () => (await coursesAPI.getAllCourses()).data,
    [isAuthenticated]
  );
  const { filters, setFilter, clearFilters } = useQueryFilters(FILTERS);

  if (loading) return <Spinner centered />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;
  if (!data.length) {
    return (
      <EmptyState icon="book" title="No courses yet" description="No instructor has published a course so far." />
    );
  }

  const categories = [...new Set(data.map((course) => course.Category).filter(Boolean))].sort();
  const courses = data.filter((course) => matches(course, filters));

  return (
    <>
      <CourseFilters filters={filters} categories={categories} onChange={setFilter} />
      <p role="status" className="mb-4 text-sm text-text-muted">
        {countOf(courses.length, 'course')}
      </p>
      {courses.length ? (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {courses.map((course) => (
            <li key={course.CourseID}>
              <CourseCard course={course} />
            </li>
          ))}
        </ul>
      ) : (
        <EmptyState
          icon="search"
          title="No matching courses"
          description="Try a different search or remove a filter."
          action={<Button onClick={clearFilters}>Clear filters</Button>}
        />
      )}
    </>
  );
}

export default function CourseCatalog() {
  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6">
      <PageHeader title="Courses" subtitle="Find something to learn" />
      <CatalogContent />
    </div>
  );
}

import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import CourseFilters from '../../components/public/CourseFilters';
import CourseGrid, { CourseGridLoading } from '../../components/public/CourseGrid';
import useTour from '../../components/tour/useTour';
import { countOf } from '../../utils/format';
import useQueryFilters, { matchesSearch } from '../../hooks/useQueryFilters';
import Button from '../../components/ui/Button';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import PageHeader from '../../components/ui/PageHeader';
import { useAuth } from '../../context/AuthContext';
import useAsync from '../../hooks/useAsync';

const FILTERS = ['search', 'category', 'level'];

const TOUR = [
  {
    target: '[data-tour="catalog-filters"]',
    title: 'Narrow the list',
    text: 'Search by words, or choose a category or a level. The list changes as you type.',
  },
  {
    target: '[data-tour="catalog-count"]',
    title: 'Check your results',
    text: 'This shows how many courses match. Use Clear filters to see every course again.',
  },
  {
    target: '[data-tour="catalog-list"]',
    title: 'Open a course',
    text: 'Choose a course to see its lessons and instructor, and to enroll.',
  },
];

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

  if (loading) return <CourseGridLoading />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;
  if (!data.length) {
    return (
      <EmptyState icon="book" title="No courses yet" description="No instructor has published a course so far." />
    );
  }

  const categories = [...new Set(data.map((course) => course.Category).filter(Boolean))].sort();
  const courses = data.filter((course) => matches(course, filters));
  const isFiltered = Object.values(filters).some(Boolean);

  return (
    <>
      <CourseFilters filters={filters} categories={categories} onChange={setFilter} />
      <div data-tour="catalog-count" className="mb-5 flex min-h-10 flex-wrap items-center justify-between gap-3">
        <p role="status" className="font-semibold text-text-dark">
          {isFiltered
            ? `${courses.length} of ${countOf(data.length, 'course')}`
            : countOf(data.length, 'course')}
        </p>
        {isFiltered && courses.length > 0 && (
          <Button variant="ghost" size="sm" icon="close" onClick={clearFilters}>
            Clear filters
          </Button>
        )}
      </div>
      {courses.length ? (
        <CourseGrid courses={courses} data-tour="catalog-list" />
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
  useTour('course-catalog', TOUR);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-12">
      <PageHeader title="Courses" subtitle="Find something to learn" />
      <CatalogContent />
    </div>
  );
}

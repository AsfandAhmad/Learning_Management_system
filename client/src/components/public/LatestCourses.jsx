import { getErrorMessage } from '../../api/http';
import { coursesAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import Spinner from '../ui/Spinner';
import CourseCard from './CourseCard';

const SHOWN = 3;

function LatestCoursesList() {
  const { data, loading, error, reload } = useAsync(async () => (await coursesAPI.getAllCourses()).data);

  if (loading) return <Spinner centered />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={reload} />;
  if (!data.length) {
    return <EmptyState icon="book" title="No courses yet" description="Published courses will appear here." />;
  }

  // The API returns the newest courses first.
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {data.slice(0, SHOWN).map((course) => (
        <li key={course.CourseID}>
          <CourseCard course={course} headingLevel="h3" />
        </li>
      ))}
    </ul>
  );
}

export default function LatestCourses() {
  return (
    <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6">
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
        <h2 className="text-2xl font-extrabold text-text-dark sm:text-3xl">Latest courses</h2>
        <Button to="/courses" variant="outline" size="sm">
          View all courses
        </Button>
      </div>
      <LatestCoursesList />
    </section>
  );
}

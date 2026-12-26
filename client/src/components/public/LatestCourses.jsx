import { getErrorMessage } from '../../api/http';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import ErrorState from '../ui/ErrorState';
import CourseGrid, { CourseGridLoading } from './CourseGrid';
import HomeSection from './HomeSection';

const SHOWN = 3;

function LatestCoursesList({ courses, loading, error, onRetry }) {
  if (loading) return <CourseGridLoading />;
  if (error) return <ErrorState message={getErrorMessage(error)} onRetry={onRetry} />;
  if (!courses.length) {
    return <EmptyState icon="book" title="No courses yet" description="Published courses will appear here." />;
  }

  // The API returns the newest courses first.
  return <CourseGrid courses={courses.slice(0, SHOWN)} headingLevel="h3" />;
}

export default function LatestCourses(props) {
  return (
    <HomeSection
      title="Latest courses"
      data-tour="home-latest"
      action={
        <Button to="/courses" variant="outline">
          View all courses
        </Button>
      }
    >
      <LatestCoursesList {...props} />
    </HomeSection>
  );
}

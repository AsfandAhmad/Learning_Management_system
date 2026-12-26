import Button from '../ui/Button';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import CourseThumbnail from '../CourseThumbnail';
import { findNextLesson, flattenLessons, isCompleted, lessonPath } from './courseProgress';

/** Where the student stands in a course, and the one thing to do next. */
export default function CourseProgressCard({ course }) {
  const lessons = flattenLessons(course);
  const completed = lessons.filter(isCompleted).length;
  const next = findNextLesson(course);
  const isFinished = lessons.length > 0 && completed === lessons.length;

  let label = 'Continue learning';
  if (isFinished) label = 'Review lessons';
  else if (completed === 0) label = 'Start learning';

  let heading = 'No lessons yet';
  if (isFinished) heading = 'You have completed every lesson';
  else if (next) heading = `Next: ${next.Title}`;

  return (
    <Card className="mb-8 grid items-center gap-6 md:grid-cols-[16rem_1fr] lg:gap-8">
      <CourseThumbnail url={course.ThumbnailURL} />
      <div className="min-w-0">
        <h2 className="mb-4 break-words text-xl font-bold text-text-dark">{heading}</h2>
        <ProgressBar value={course.ProgressPercentage} label={`${completed} of ${lessons.length} lessons completed`} />
        {isFinished && (
          <p className="mt-4 text-sm text-text-muted">
            Your certificate appears under Certificates once the instructor issues it.
          </p>
        )}
        {next && (
          <div className="mt-5 flex flex-wrap gap-3">
            <Button to={lessonPath(course.CourseID, next.LessonID)} icon="play">
              {label}
            </Button>
            {isFinished && (
              <Button to="/student/certificates" variant="outline" icon="award">
                Certificates
              </Button>
            )}
          </div>
        )}
      </div>
    </Card>
  );
}

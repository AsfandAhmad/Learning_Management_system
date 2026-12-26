import Button from '../ui/Button';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import CourseThumbnail from '../CourseThumbnail';
import { lessonPath } from './courseProgress';

/** `lesson` is the next one to take; without it the button opens the course. */
export default function ContinueLearning({ course, lesson }) {
  const coursePath = `/student/course/${course.CourseID}`;

  return (
    <Card className="grid items-center gap-6 lg:grid-cols-[1fr_24rem] lg:gap-10 lg:p-8">
      <div className="min-w-0">
        <h2 className="font-semibold text-accent">Continue learning</h2>
        <p className="mt-2 break-words text-2xl font-bold text-text-dark sm:text-3xl">{course.Title}</p>
        <p className="mb-6 mt-2 break-words text-lg text-text-muted">
          {lesson ? `Next lesson: ${lesson.Title}` : 'This course has no lessons yet.'}
        </p>
        <ProgressBar value={course.ProgressPercentage} label="Progress" />
        <div className="mt-6 flex flex-wrap gap-3">
          <Button to={lesson ? lessonPath(course.CourseID, lesson.LessonID) : coursePath} icon="play" size="lg">
            {lesson ? 'Continue learning' : 'Open course'}
          </Button>
          {lesson && (
            <Button to={coursePath} variant="outline" size="lg">
              All lessons
            </Button>
          )}
        </div>
      </div>
      <CourseThumbnail url={course.ThumbnailURL} className="order-first aspect-video w-full lg:order-none" />
    </Card>
  );
}

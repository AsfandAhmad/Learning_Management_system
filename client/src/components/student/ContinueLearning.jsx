import Button from '../ui/Button';
import Card from '../ui/Card';
import ProgressBar from '../ui/ProgressBar';
import CourseThumbnail from '../CourseThumbnail';
import { lessonPath } from './courseProgress';

/** `lesson` is the next one to take; without it the button opens the course. */
export default function ContinueLearning({ course, lesson }) {
  const coursePath = `/student/course/${course.CourseID}`;

  return (
    <Card className="flex flex-col gap-5 sm:flex-row sm:items-center">
      <CourseThumbnail url={course.ThumbnailURL} className="aspect-video w-full shrink-0 sm:w-56" />
      <div className="min-w-0 flex-1">
        <h3 className="break-words text-xl font-bold text-text-dark">{course.Title}</h3>
        <p className="mb-4 mt-1 break-words text-text-muted">
          {lesson ? `Next lesson: ${lesson.Title}` : 'This course has no lessons yet.'}
        </p>
        <ProgressBar value={course.ProgressPercentage} label="Progress" />
        <Button to={lesson ? lessonPath(course.CourseID, lesson.LessonID) : coursePath} icon="play" className="mt-5">
          {lesson ? 'Continue learning' : 'Open course'}
        </Button>
      </div>
    </Card>
  );
}

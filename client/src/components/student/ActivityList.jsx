import { Link } from 'react-router-dom';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import { formatDate } from '../../utils/format';

const ACTIVITIES = {
  LessonView: { label: 'Opened a lesson', icon: 'book' },
  QuizAttempt: { label: 'Took a quiz', icon: 'question' },
  Submission: { label: 'Submitted an assignment', icon: 'clipboard' },
  Login: { label: 'Signed in', icon: 'user' },
};
const OTHER = { label: 'Activity', icon: 'info' };

export default function ActivityList({ activities }) {
  return (
    <Card>
      <ul className="-my-3 divide-y divide-border">
        {activities.map(({ ActivityLogID, ActivityType, ActivityDate, CourseID, CourseTitle, LessonTitle }) => {
          const { label, icon } = ACTIVITIES[ActivityType] ?? OTHER;
          return (
            <li key={ActivityLogID} className="flex items-start gap-3 py-3">
              <span className="shrink-0 rounded-lg bg-primary-light p-2 text-primary">
                <Icon name={icon} className="h-5 w-5" />
              </span>
              <div className="min-w-0 flex-1 text-sm">
                <p className="break-words font-medium text-text-dark">
                  {label}
                  {LessonTitle && `: ${LessonTitle}`}
                </p>
                {CourseTitle && (
                  <Link
                    to={`/student/course/${CourseID}`}
                    className="break-words rounded text-text-muted hover:text-primary hover:underline"
                  >
                    {CourseTitle}
                  </Link>
                )}
              </div>
              <span className="shrink-0 text-sm text-text-muted">{formatDate(ActivityDate)}</span>
            </li>
          );
        })}
      </ul>
    </Card>
  );
}

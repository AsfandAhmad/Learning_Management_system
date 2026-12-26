import { formatDate } from '../../utils/format';
import Button from '../ui/Button';
import Card, { CardTitle } from '../ui/Card';
import Icon from '../ui/Icon';
import PersonCell from './PersonCell';

const SHOWN = 5;

export default function PendingApplications({ applications, path }) {
  return (
    <Card className="flex flex-col">
      <CardTitle className="mb-5">Applications waiting for review</CardTitle>
      {applications.length ? (
        <>
          <ul className="mb-6 space-y-5">
            {applications.slice(0, SHOWN).map((teacher) => (
              <li key={teacher.TeacherID}>
                <PersonCell name={teacher.FullName} email={teacher.Email} />
                <p className="mt-1 pl-13 text-sm text-text-muted">Applied {formatDate(teacher.CreatedAt)}</p>
              </li>
            ))}
          </ul>
          <Button to={path} size="sm" className="self-start">
            Review applications ({applications.length})
          </Button>
        </>
      ) : (
        <div className="flex flex-1 flex-col items-center justify-center py-6 text-center">
          <Icon name="check-circle" className="mb-3 h-10 w-10 text-success" />
          <p className="font-semibold text-text-dark">Nothing to review</p>
          <p className="mt-1 text-sm text-text-muted">New applications will appear here.</p>
        </div>
      )}
    </Card>
  );
}

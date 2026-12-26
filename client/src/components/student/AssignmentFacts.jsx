import Card, { CardTitle } from '../ui/Card';
import Fact from './Fact';
import { formatDate } from '../../utils/format';

const FORMATS = { FileUpload: 'One file', Text: 'A written answer', Link: 'A web link' };

export default function AssignmentFacts({ assignment }) {
  const { DueDate, MaxMarks, SubmissionType, AllowLateSubmission } = assignment;

  return (
    <Card>
      <CardTitle>Details</CardTitle>
      <dl className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-1">
        <Fact label="Due date" value={DueDate ? formatDate(DueDate) : 'No due date'} />
        {MaxMarks > 0 && <Fact label="Marks" value={MaxMarks} />}
        <Fact label="Hand in" value={FORMATS[SubmissionType ?? 'Text']} />
        {DueDate && <Fact label="Late work" value={AllowLateSubmission ? 'Accepted' : 'Not accepted'} />}
      </dl>
    </Card>
  );
}

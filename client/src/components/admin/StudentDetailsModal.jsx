import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import { countOf, formatDate } from '../../utils/format';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';
import Modal from '../ui/Modal';
import ProgressBar from '../ui/ProgressBar';
import Spinner from '../ui/Spinner';
import DetailList from './DetailList';
import StatusBadge from './StatusBadge';

function StudentDetails({ student, enrollments }) {
  return (
    <>
      <div className="mb-4">
        <StatusBadge status={student.Status} />
      </div>
      <DetailList
        items={[
          ['Email', student.Email],
          ['Registered', formatDate(student.CreatedAt)],
          ['Last active', student.LastActiveDate ? formatDate(student.LastActiveDate) : 'Not yet'],
          ['Study streak', countOf(student.StreakCount, 'day')],
        ]}
      />
      <h3 className="mb-3 mt-6 border-t border-border pt-5 font-semibold text-text-dark">
        Enrollments ({enrollments.length})
      </h3>
      {enrollments.length ? (
        <ul className="space-y-4">
          {enrollments.map((enrollment) => (
            <li key={enrollment.EnrollmentID}>
              <ProgressBar value={enrollment.ProgressPercentage} label={enrollment.Title} />
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-text-muted">This student has not enrolled in a course.</p>
      )}
    </>
  );
}

export default function StudentDetailsModal({ student, onClose }) {
  const { data, loading, error, reload } = useAsync(
    async () => (await adminAPI.getStudentDetails(student.StudentID)).data,
    [student.StudentID]
  );

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={student.FullName}
      footer={
        <Button variant="secondary" onClick={onClose}>
          Close
        </Button>
      }
    >
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && <StudentDetails student={data.student} enrollments={data.enrollments} />}
    </Modal>
  );
}

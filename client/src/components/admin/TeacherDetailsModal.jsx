import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import { formatDate } from '../../utils/format';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import DetailList from './DetailList';
import StatusBadge from './StatusBadge';

function TeacherDetails({ teacher, cv, onViewCv }) {
  return (
    <>
      <div className="mb-4">
        <StatusBadge status={teacher.Status} />
      </div>
      <DetailList
        items={[
          ['Email', teacher.Email],
          ['Applied', formatDate(teacher.CreatedAt)],
          ['Qualification', teacher.Qualification || 'Not given'],
          ['Bio', teacher.Bio || 'Not given'],
          ['Approved', teacher.ApprovedAt && formatDate(teacher.ApprovedAt)],
          ['Rejected', teacher.RejectedAt && formatDate(teacher.RejectedAt)],
          ['Reason for rejection', teacher.RejectionReason],
        ]}
      />
      <div className="mt-5 border-t border-border pt-5">
        {cv ? (
          <Button variant="outline" size="sm" icon="file" onClick={() => onViewCv(cv.FileName)}>
            View CV
          </Button>
        ) : (
          <p className="text-sm text-text-muted">No CV was uploaded.</p>
        )}
      </div>
    </>
  );
}

/** Review of one application. The parent opens the next dialog for `onViewCv`, `onApprove` and `onReject`. */
export default function TeacherDetailsModal({ teacher, onClose, onViewCv, onApprove, onReject }) {
  const { data, loading, error, reload } = useAsync(
    async () => (await adminAPI.getTeacherDetails(teacher.TeacherID)).data,
    [teacher.TeacherID]
  );
  const cv = data?.documents.find((document) => document.DocumentType === 'CV');

  return (
    <Modal
      isOpen
      onClose={onClose}
      title={teacher.FullName}
      footer={
        <>
          {teacher.Status !== 'Rejected' && (
            <Button variant="danger" onClick={onReject}>
              {teacher.Status === 'Approved' ? 'Withdraw approval' : 'Reject'}
            </Button>
          )}
          {teacher.Status !== 'Approved' && <Button onClick={onApprove}>Approve</Button>}
        </>
      }
    >
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && <TeacherDetails teacher={data.teacher} cv={cv} onViewCv={onViewCv} />}
    </Modal>
  );
}

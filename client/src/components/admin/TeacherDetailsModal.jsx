import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import { formatDate } from '../../utils/format';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';
import Icon from '../ui/Icon';
import Modal from '../ui/Modal';
import Spinner from '../ui/Spinner';
import DetailList from './DetailList';
import PersonCell from './PersonCell';
import StatusBadge from './StatusBadge';

function TeacherDetails({ teacher, cv, onViewCv }) {
  return (
    <>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <PersonCell name={teacher.FullName} email={teacher.Email} />
        <StatusBadge status={teacher.Status} />
      </div>
      <DetailList
        items={[
          { label: 'Applied', value: formatDate(teacher.CreatedAt) },
          { label: 'Qualification', value: teacher.Qualification || 'Not given' },
          { label: 'Approved', value: teacher.ApprovedAt && formatDate(teacher.ApprovedAt) },
          { label: 'Rejected', value: teacher.RejectedAt && formatDate(teacher.RejectedAt) },
          { label: 'Reason for rejection', value: teacher.RejectionReason, wide: true },
          { label: 'Bio', value: teacher.Bio || 'Not given', wide: true },
        ]}
      />
      <div className="mt-6 flex flex-wrap items-center gap-4 rounded-lg border border-border bg-surface-raised p-4">
        <Icon name="file" className="h-6 w-6 shrink-0 text-link" />
        <div className="min-w-0 flex-1">
          <p className="font-semibold text-text-dark">CV</p>
          <p className="break-words text-sm text-text-muted">{cv ? cv.FileName : 'No CV was uploaded.'}</p>
        </div>
        {cv && (
          <Button variant="outline" size="sm" icon="eye" onClick={() => onViewCv(cv.FileName)}>
            View CV
          </Button>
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

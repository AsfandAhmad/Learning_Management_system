import { useId, useState } from 'react';
import Button from '../ui/Button';
import Modal from '../ui/Modal';
import Textarea from '../ui/Textarea';

const MAX_REASON_LENGTH = 1000;

export default function RejectTeacherModal({ teacher, saving, onReject, onClose }) {
  const formId = useId();
  const [reason, setReason] = useState('');
  const [error, setError] = useState('');
  const isApproved = teacher.Status === 'Approved';
  const close = () => {
    if (!saving) onClose();
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    if (!reason.trim()) {
      setError('Enter a reason');
      event.currentTarget.elements.reason.focus();
      return;
    }
    onReject(reason.trim());
  };

  return (
    <Modal
      isOpen
      onClose={close}
      isDirty={reason.trim() !== ''}
      title={isApproved ? `Withdraw approval for ${teacher.FullName}?` : `Reject ${teacher.FullName}?`}
      footer={({ requestClose }) => (
        <>
          <Button variant="secondary" onClick={requestClose} disabled={saving}>
            Cancel
          </Button>
          <Button type="submit" form={formId} variant="danger" loading={saving}>
            {isApproved ? 'Withdraw approval' : 'Reject application'}
          </Button>
        </>
      )}
    >
      <form id={formId} onSubmit={handleSubmit} noValidate>
        <p className="mb-4 text-text-muted">
          {isApproved
            ? 'They will no longer be able to log in. Their published courses stay available.'
            : 'They will not be able to log in. You can still approve them later.'}
        </p>
        <Textarea
          label="Reason"
          name="reason"
          hint="They see this when they try to log in."
          maxLength={MAX_REASON_LENGTH}
          required
          value={reason}
          error={error}
          onChange={(event) => {
            setReason(event.target.value);
            setError('');
          }}
        />
      </form>
    </Modal>
  );
}

import Button from './Button';
import Icon from './Icon';
import Modal from './Modal';

export default function ConfirmDialog({
  isOpen,
  title,
  message,
  confirmLabel = 'Confirm',
  variant = 'danger',
  onConfirm,
  onClose,
  loading = false,
}) {
  const close = () => {
    if (!loading) onClose();
  };
  const isDanger = variant === 'danger';

  return (
    <Modal
      isOpen={isOpen}
      onClose={close}
      title={title}
      centered
      footer={
        <>
          <Button variant="secondary" onClick={close} disabled={loading}>
            Cancel
          </Button>
          <Button variant={variant} onClick={onConfirm} loading={loading}>
            {confirmLabel}
          </Button>
        </>
      }
    >
      <div className="mx-auto flex max-w-xl flex-col items-center text-center">
        <span
          className={`mb-5 rounded-full p-4 ${isDanger ? 'bg-danger-light text-danger' : 'bg-primary-light text-primary'}`}
        >
          <Icon name={isDanger ? 'alert' : 'question'} className="h-10 w-10" />
        </span>
        <div className="min-w-0 break-words text-lg text-text-muted">{message}</div>
      </div>
    </Modal>
  );
}

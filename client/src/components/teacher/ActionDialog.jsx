import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { useToast } from '../../context/ToastContext';
import ConfirmDialog from '../ui/ConfirmDialog';

/** Confirms and then runs an async `action`. Render it only while it should be open. */
export default function ActionDialog({ action, successMessage, onClose, ...dialogProps }) {
  const toast = useToast();
  const [running, setRunning] = useState(false);

  const run = async () => {
    setRunning(true);
    try {
      await action();
      toast.success(successMessage);
      onClose();
    } catch (error) {
      toast.error(getErrorMessage(error));
      setRunning(false);
    }
  };

  return <ConfirmDialog isOpen {...dialogProps} onConfirm={run} onClose={onClose} loading={running} />;
}

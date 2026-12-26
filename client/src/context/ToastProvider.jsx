import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ToastContext } from './ToastContext';
import Icon from '../components/ui/Icon';

const MAX_VISIBLE = 3;
const DURATION = { success: 4000, error: 7000 };

const STYLES = {
  success: { icon: 'check-circle', className: 'border-success text-success' },
  error: { icon: 'alert', className: 'border-danger text-danger' },
};

function Toast({ type, message, onDismiss }) {
  const { icon, className } = STYLES[type];

  useEffect(() => {
    const timer = setTimeout(onDismiss, DURATION[type]);
    return () => clearTimeout(timer);
  }, [type, onDismiss]);

  return (
    <div
      role={type === 'error' ? 'alert' : 'status'}
      className={`pointer-events-auto flex w-full items-start gap-3 rounded-lg border border-l-4 bg-surface-card p-4 shadow-lg ${className}`}
    >
      <Icon name={icon} className="mt-0.5 h-5 w-5 shrink-0" />
      <p className="min-w-0 flex-1 break-words text-sm font-medium text-text-dark">{message}</p>
      <button
        type="button"
        onClick={onDismiss}
        aria-label="Dismiss notification"
        className="rounded text-text-muted hover:text-text-dark"
      >
        <Icon name="close" className="h-5 w-5" />
      </button>
    </div>
  );
}

export default function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const nextId = useRef(0);

  const show = useCallback((type, message) => {
    const id = nextId.current++;
    const dismiss = () => setToasts((current) => current.filter((toast) => toast.id !== id));
    setToasts((current) => [...current.slice(1 - MAX_VISIBLE), { id, type, message, dismiss }]);
  }, []);

  const value = useMemo(
    () => ({
      success: (message) => show('success', message),
      error: (message) => show('error', message),
    }),
    [show]
  );

  return (
    <ToastContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 top-2 z-[60] mx-auto flex max-w-sm flex-col gap-3">
        {toasts.map(({ id, type, message, dismiss }) => (
          <Toast key={id} type={type} message={message} onDismiss={dismiss} />
        ))}
      </div>
    </ToastContext.Provider>
  );
}

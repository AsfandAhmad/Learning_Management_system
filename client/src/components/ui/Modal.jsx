import { useId } from 'react';
import { createPortal } from 'react-dom';
import useDialog from '../../hooks/useDialog';
import Icon from './Icon';

const SIZES = {
  sm: 'max-w-md',
  md: 'max-w-lg',
  lg: 'max-w-2xl',
  xl: 'max-w-4xl',
  full: 'max-w-7xl',
};

function ModalPanel({ onClose, title, children, footer, size }) {
  const titleId = useId();
  const dialogProps = useDialog(onClose);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        {...dialogProps}
        aria-labelledby={titleId}
        className={`relative flex max-h-[90vh] w-full flex-col rounded-xl bg-surface-card shadow-2xl focus:outline-none ${SIZES[size]}`}
      >
        <div className="flex items-center justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
          <h2 id={titleId} className="min-w-0 break-words text-xl font-bold text-text-dark">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="shrink-0 rounded text-text-muted hover:text-text-dark"
          >
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>
        <div className="overflow-y-auto p-4 sm:p-6">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-3 border-t border-border px-4 py-4 sm:px-6">{footer}</div>
        )}
      </div>
    </div>,
    document.body
  );
}

export default function Modal({ isOpen, size = 'md', ...props }) {
  return isOpen ? <ModalPanel size={size} {...props} /> : null;
}

import useDialog from '../../hooks/useDialog';
import Icon from '../ui/Icon';

/** Mount only while open, and outside any `glass` element: its blur would confine the overlay to that element. */
export default function MobileDrawer({ onClose, header, children }) {
  const dialogProps = useDialog(onClose);

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div
        {...dialogProps}
        aria-label="Navigation menu"
        className="neon-border relative flex h-full w-72 max-w-[85vw] flex-col bg-surface-card focus:outline-none"
      >
        <div className="flex h-16 shrink-0 items-center justify-between border-b border-border px-4">
          {header}
          <button
            type="button"
            onClick={onClose}
            aria-label="Close menu"
            className="rounded-lg p-1 text-text-muted hover:bg-primary-light hover:text-text-dark"
          >
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

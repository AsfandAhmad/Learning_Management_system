import useDialog from '../../hooks/useDialog';
import Icon from '../ui/Icon';

/** Mount only while open. */
export default function MobileDrawer({ onClose, children }) {
  const dialogProps = useDialog(onClose);

  return (
    <div className="fixed inset-0 z-40 lg:hidden">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div
        {...dialogProps}
        aria-label="Navigation menu"
        className="relative flex h-full w-64 flex-col bg-primary focus:outline-none"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close menu"
          className="absolute right-3 top-4 rounded p-1 text-white/85 hover:text-white focus-visible:outline-white"
        >
          <Icon name="close" className="h-6 w-6" />
        </button>
        {children}
      </div>
    </div>
  );
}

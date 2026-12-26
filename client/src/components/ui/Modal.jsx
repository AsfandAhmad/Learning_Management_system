import { useCallback, useId, useMemo, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useDialog from '../../hooks/useDialog';
import { ModalContext } from '../../hooks/useModal';
import Button from './Button';
import Icon from './Icon';

/** The dialog itself, without the check for unsaved input. */
function ModalFrame({ onClose, title, children, footer, centered }) {
  const titleId = useId();
  const dialogProps = useDialog(onClose);

  return createPortal(
    <div className="fixed inset-0 z-50 flex items-center justify-center">
      <div className="absolute inset-0 bg-black/70" onClick={onClose} />
      <div
        {...dialogProps}
        aria-labelledby={titleId}
        className="neon-border relative flex max-h-[85vh] min-h-[60vh] w-[92vw] flex-col rounded-xl bg-surface-card focus:outline-none md:w-[65vw]"
      >
        <div className="flex items-start justify-between gap-4 border-b border-border px-4 py-4 sm:px-6">
          <h2 id={titleId} className="min-w-0 break-words text-xl font-bold text-text-dark">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="-m-1 shrink-0 rounded-lg p-1 text-text-muted hover:bg-primary-light hover:text-text-dark"
          >
            <Icon name="close" className="h-6 w-6" />
          </button>
        </div>
        <div className={`min-h-0 flex-1 overflow-y-auto p-4 sm:p-6 ${centered ? 'grid content-center' : ''}`}>
          {children}
        </div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-3 border-t border-border px-4 py-4 sm:px-6">{footer}</div>
        )}
      </div>
    </div>,
    document.body
  );
}

function DiscardPrompt({ onKeep, onDiscard }) {
  return (
    <ModalFrame
      onClose={onKeep}
      title="Discard changes?"
      centered
      footer={
        <>
          <Button variant="secondary" onClick={onKeep}>
            Keep editing
          </Button>
          <Button variant="danger" onClick={onDiscard}>
            Discard changes
          </Button>
        </>
      }
    >
      <p className="text-center text-lg text-text-muted">You have changes that are not saved. Closing will lose them.</p>
    </ModalFrame>
  );
}

function ModalPanel({ onClose, isDirty = false, footer, children, ...frameProps }) {
  const unsavedForms = useRef(new Set());
  // The way out that is waiting for an answer to "Discard changes?".
  const [pendingExit, setPendingExit] = useState(null);

  const reportUnsaved = useCallback((id) => {
    const forms = unsavedForms.current;
    forms.add(id);
    return () => forms.delete(id);
  }, []);

  const modal = useMemo(() => {
    const guard = (action) => {
      if (isDirty || unsavedForms.current.size > 0) setPendingExit(() => action);
      else action();
    };
    return { guard, requestClose: () => guard(onClose), reportUnsaved };
  }, [isDirty, onClose, reportUnsaved]);

  const discard = () => {
    setPendingExit(null);
    pendingExit();
  };

  return (
    <>
      <ModalContext.Provider value={modal}>
        <ModalFrame
          {...frameProps}
          onClose={modal.requestClose}
          footer={typeof footer === 'function' ? footer(modal) : footer}
        >
          {children}
        </ModalFrame>
      </ModalContext.Provider>
      {pendingExit && <DiscardPrompt onKeep={() => setPendingExit(null)} onDiscard={discard} />}
    </>
  );
}

/**
 * Centred dialog. Pass `isDirty` when it holds a form with unsaved input: the close button, Escape, a click
 * outside and Cancel then ask before closing. `footer` is a node, or a function that receives
 * `{ requestClose }` for a Cancel button that must ask too. `centered` centres short content.
 */
export default function Modal({ isOpen, ...props }) {
  return isOpen ? <ModalPanel {...props} /> : null;
}

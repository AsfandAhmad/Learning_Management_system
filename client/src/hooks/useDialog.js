import { useEffect, useRef, useState } from 'react';

const FOCUSABLE =
  'a[href], button:not(:disabled), input:not(:disabled), select:not(:disabled), textarea:not(:disabled), [tabindex="0"]';

// Dialogs can be nested; only the innermost one reacts to the keyboard.
const openDialogs = [];

function keepFocusInside(dialog, event) {
  const items = [...dialog.querySelectorAll(FOCUSABLE)];
  const first = items[0];
  const last = items.at(-1);
  const active = document.activeElement;
  // Focus falls back to the page when the focused element is disabled or removed.
  const outside = !dialog.contains(active);
  const leaving = event.shiftKey ? active === first || active === dialog : active === last;

  if (!first) {
    event.preventDefault();
  } else if (outside || leaving) {
    event.preventDefault();
    (event.shiftKey ? last : first).focus();
  }
}

/**
 * Modal behaviour for an element that is mounted only while open: moves focus in, keeps it
 * there, closes on Escape, locks page scroll, and gives focus back to the opener.
 * Spread the result on the dialog element.
 */
export default function useDialog(onClose) {
  const ref = useRef(null);
  const closeRef = useRef(onClose);
  // Read during the first render, before any autoFocus inside the dialog moves focus.
  const [opener] = useState(() => document.activeElement);

  useEffect(() => {
    closeRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    const dialog = ref.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    if (!dialog.contains(document.activeElement)) dialog.focus();
    openDialogs.push(dialog);

    // On the document, so that Escape still works after focus has fallen back to the page.
    const onKeyDown = (event) => {
      if (openDialogs.at(-1) !== dialog) return;
      if (event.key === 'Escape') {
        // Closing can unmount this dialog before the outer dialog's listener runs.
        event.stopImmediatePropagation();
        closeRef.current();
      } else if (event.key === 'Tab') {
        keepFocusInside(dialog, event);
      }
    };
    document.addEventListener('keydown', onKeyDown);

    return () => {
      document.removeEventListener('keydown', onKeyDown);
      openDialogs.splice(openDialogs.indexOf(dialog), 1);
      document.body.style.overflow = previousOverflow;
      opener?.focus?.();
    };
  }, [opener]);

  return { ref, tabIndex: -1, role: 'dialog', 'aria-modal': true };
}

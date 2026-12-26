import { createContext, useContext, useId, useLayoutEffect } from 'react';

export const ModalContext = createContext(null);

/**
 * The Modal around this component, or null.
 * `requestClose()` closes it and `guard(action)` runs any other way out; both first ask about unsaved input.
 */
export default function useModal() {
  return useContext(ModalContext);
}

/** Tells the surrounding Modal, if there is one, that closing it would lose input. */
export function useUnsavedChanges(isDirty) {
  const reportUnsaved = useModal()?.reportUnsaved;
  const id = useId();

  // Before the next paint, so that pressing Escape right after a save does not ask about saved input.
  useLayoutEffect(() => {
    if (!isDirty || !reportUnsaved) return undefined;
    return reportUnsaved(id);
  }, [isDirty, reportUnsaved, id]);
}

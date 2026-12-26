const isShown = (element) => element.getClientRects().length > 0;

/** A selector can match a desktop and a mobile version of the same control; only one of them is shown. */
export const findTarget = (selector) => [...document.querySelectorAll(selector)].find(isShown);

export const availableSteps = (steps) => steps.filter(({ target }) => findTarget(target));

const isDialogOpen = () => document.querySelector('[aria-modal="true"]') !== null;

const isPageLoading = () => document.querySelector('#main .animate-spin') !== null;

const isFieldFocused = () => document.activeElement?.matches('input, select, textarea, [contenteditable="true"]') ?? false;

/** Whether a tour may open by itself now. */
export const isPageReady = () => !document.hidden && !isDialogOpen() && !isPageLoading() && !isFieldFocused();

import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import useDialog from '../../hooks/useDialog';
import Button from '../ui/Button';
import { findTarget } from './tourTargets';

const GAP = 14;
const MARGIN = 16;
const PADDING = 6;

const clamp = (value, min, max) => Math.max(min, Math.min(value, max));

/** The part of the target that is on screen, with a little room around it. */
function measure(selector) {
  const rect = findTarget(selector)?.getBoundingClientRect();
  if (!rect) return null;
  const top = clamp(rect.top - PADDING, 4, window.innerHeight);
  const left = clamp(rect.left - PADDING, 4, window.innerWidth);
  return {
    top,
    left,
    width: Math.max(0, Math.min(rect.right + PADDING, window.innerWidth - 4) - left),
    height: Math.max(0, Math.min(rect.bottom + PADDING, window.innerHeight - 4) - top),
  };
}

const isSameBox = (a, b) =>
  a === b || (a && b && ['top', 'left', 'width', 'height'].every((side) => Math.abs(a[side] - b[side]) < 0.5));

/** Follows the target while the page scrolls, resizes or is still settling. */
function useTargetBox(selector) {
  const [box, setBox] = useState(null);

  useLayoutEffect(() => {
    const target = findTarget(selector);
    const isTall = target?.getBoundingClientRect().height > window.innerHeight * 0.5;
    target?.scrollIntoView({ block: isTall ? 'start' : 'center', behavior: 'instant' });

    let frame;
    const follow = () => {
      const next = measure(selector);
      setBox((current) => (isSameBox(current, next) ? current : next));
      frame = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(frame);
  }, [selector]);

  return box;
}

/** Below the target if there is room, else above it, else over the bottom of the screen. */
function placeCard(box, card) {
  if (!card) return { visibility: 'hidden' };
  const lowest = window.innerHeight - card.height - MARGIN;
  if (!box) return { top: lowest / 2, left: (window.innerWidth - card.width) / 2 };

  const below = box.top + box.height + GAP;
  const above = box.top - GAP - card.height;
  const left = clamp(
    box.left + box.width / 2 - card.width / 2,
    MARGIN,
    Math.max(MARGIN, window.innerWidth - card.width - MARGIN)
  );
  if (below <= lowest) return { top: below, left };
  return { top: above >= MARGIN ? above : lowest, left };
}

export default function TourOverlay({ steps, onClose }) {
  const titleId = useId();
  const textId = useId();
  const dialogProps = useDialog(onClose);
  const nextButton = useRef(null);
  const [index, setIndex] = useState(0);
  const [cardSize, setCardSize] = useState(null);
  const { target, title, text } = steps[index];
  const box = useTargetBox(target);
  const isLast = index === steps.length - 1;

  useLayoutEffect(() => {
    const { offsetWidth: width, offsetHeight: height } = dialogProps.ref.current;
    setCardSize({ width, height });
  }, [index, dialogProps.ref]);

  const isPlaced = cardSize !== null;
  useEffect(() => {
    if (isPlaced) nextButton.current.focus({ preventScroll: true });
  }, [index, isPlaced]);

  const goNext = () => (isLast ? onClose() : setIndex(index + 1));
  const goBack = () => setIndex(Math.max(0, index - 1));

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowRight' && !isLast) goNext();
    if (event.key === 'ArrowLeft') goBack();
  };

  return createPortal(
    <div className="fixed inset-0 z-[65]" onKeyDown={handleKeyDown}>
      {/* The shadow around the spotlight dims the rest of the page. */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute rounded-xl shadow-[0_0_0_200vmax_rgb(5_2_15/0.78)] ${
          box ? 'border-2 border-primary' : ''
        }`}
        style={box ?? { top: 0, left: 0, width: 0, height: 0 }}
      />
      <div
        {...dialogProps}
        aria-labelledby={titleId}
        aria-describedby={textId}
        className="neon-border absolute w-[min(22rem,calc(100vw-2rem))] rounded-xl bg-surface-card p-5 focus:outline-none"
        style={placeCard(box, cardSize)}
      >
        <p className="text-sm text-text-muted">
          Step {index + 1} of {steps.length}
        </p>
        <h2 id={titleId} className="mt-1 text-lg font-bold text-text-dark">
          {title}
        </h2>
        <p id={textId} className="mt-2 text-text-muted">
          {text}
        </p>
        <div className="mt-5 flex items-center gap-2">
          {!isLast && (
            <Button variant="ghost" size="sm" onClick={onClose}>
              Skip
            </Button>
          )}
          <div className="ml-auto flex gap-2">
            {index > 0 && (
              <Button variant="secondary" size="sm" onClick={goBack}>
                Back
              </Button>
            )}
            <Button ref={nextButton} size="sm" onClick={goNext}>
              {isLast ? 'Done' : 'Next'}
            </Button>
          </div>
        </div>
      </div>
      <p className="sr-only" aria-live="polite">
        {`${title}. ${text}`}
      </p>
    </div>,
    document.body
  );
}

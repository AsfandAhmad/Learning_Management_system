import { useEffect, useRef } from 'react';
import { usePageVisible, usePrefersReducedMotion } from '../../hooks/useMotion';
import useTheme from '../../hooks/useTheme';
import { createScene } from './backdropScene';

const FRAME_MS = 1000 / 30;

// Still and faint enough to sit behind headings.
const GLOW = {
  backgroundImage: [
    'radial-gradient(60rem 40rem at 85% -10%, var(--glow-soft), transparent 70%)',
    'radial-gradient(50rem 40rem at -10% 90%, var(--glow-soft), transparent 70%)',
    'linear-gradient(160deg, var(--surface-page), var(--surface-page-end))',
  ].join(','),
};

/**
 * The page background: a drifting grid, particles and glow orbs behind everything else.
 * Moving parts stay out of the text column. A page whose text is all on cards can mark its
 * wrapper with `data-backdrop="open"` to let them through between the cards.
 */
export default function Backdrop() {
  const canvasRef = useRef(null);
  const reducedMotion = usePrefersReducedMotion();
  const isVisible = usePageVisible();
  const { theme } = useTheme();
  const isMoving = isVisible && !reducedMotion;

  useEffect(() => {
    if (!isMoving) return undefined;

    const scene = createScene(canvasRef.current);
    let frame;
    let last = 0;
    const tick = (now) => {
      frame = requestAnimationFrame(tick);
      // The tolerance keeps a 60 Hz screen on every second frame.
      if (now - last < FRAME_MS - 2) return;
      scene.draw(Math.min(now - last, 100));
      last = now;
    };
    frame = requestAnimationFrame(tick);
    window.addEventListener('resize', scene.resize);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener('resize', scene.resize);
    };
    // The scene reads the colours of the theme when it is created.
  }, [isMoving, theme]);

  return (
    <div aria-hidden="true" style={GLOW} className="pointer-events-none fixed inset-0 -z-10 print:hidden">
      {!reducedMotion && <canvas ref={canvasRef} className="h-full w-full" />}
    </div>
  );
}

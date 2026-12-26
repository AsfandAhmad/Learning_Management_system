import Dragon from './Dragon';
import useArtMotion from './useArtMotion';
import './art.css';

const SPARKS = Array.from({ length: 12 }, (_, index) => {
  const angle = (index / 12) * Math.PI * 2;
  const [cos, sin] = [Math.cos(angle), Math.sin(angle)];
  return `M${60 + cos * 46} ${60 + sin * 46}L${60 + cos * 56} ${60 + sin * 56}`;
}).join('');

/** A small moment for finishing a course or receiving a certificate. The text is announced to screen readers. */
export default function DragonCelebration({ message, className = '' }) {
  const motion = useArtMotion();

  return (
    <div
      role="status"
      className={`flex flex-col items-center gap-4 rounded-xl border border-primary bg-surface-card p-5 text-center sm:flex-row sm:text-left ${className}`}
    >
      <div data-motion={motion} aria-hidden="true" className="art pointer-events-none relative w-36 shrink-0">
        <svg viewBox="0 0 120 120" className="absolute inset-0 h-full w-full overflow-visible">
          <path d={SPARKS} className="celebration-spark" />
        </svg>
        <div className="celebration-dragon relative">
          <Dragon pose="celebrate" size="100%" />
        </div>
      </div>
      <p className="min-w-0 break-words text-lg font-semibold text-text-dark">{message}</p>
    </div>
  );
}

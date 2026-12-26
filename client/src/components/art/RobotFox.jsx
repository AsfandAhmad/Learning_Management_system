import useArtMotion from './useArtMotion';
import './art.css';

const MIRRORED = 'translate(120 0) scale(-1 1)';

function FoxHalf() {
  return (
    <>
      <path d="M18 56L9 5L53 34Z" className="fox-plate" />
      <path d="M22 43L17 19L40 35Z" className="fox-screen" />
      <path d="M26 38L23 28L32 34" className="fox-circuit" />
    </>
  );
}

function FoxCheek() {
  return (
    <>
      <path d="M8 66L20 60L43 75L52 98L60 114L30 88Z" className="fox-cheek" />
      <path d="M17 71L31 77M24 79L36 84" className="fox-seam" />
    </>
  );
}

/** Head of the help robot, seen from the front. Decorative. */
export default function RobotFox({ className = 'h-12 w-12' }) {
  const motion = useArtMotion();

  return (
    <svg viewBox="0 0 120 120" data-motion={motion} aria-hidden="true" className={`art fox ${className}`}>
      <FoxHalf />
      <g transform={MIRRORED}>
        <FoxHalf />
      </g>
      <path d="M60 114L30 88L8 66L17 45L46 29H74L103 45L112 66L90 88Z" className="fox-plate" />
      <FoxCheek />
      <g transform={MIRRORED}>
        <FoxCheek />
      </g>
      <path d="M60 70L76 78L68 104L60 114L52 104L44 78Z" className="fox-muzzle" />
      <path d="M46 29L60 45L74 29M60 45V51" className="fox-seam" />
      <path d="M20 50L45 46L60 53L75 46L100 50L95 68L74 75L60 68L46 75L25 68Z" className="fox-screen" />
      <g className="fox-eyes">
        <ellipse cx="39" cy="59" rx="7.5" ry="7" transform="rotate(8 39 59)" />
        <ellipse cx="81" cy="59" rx="7.5" ry="7" transform="rotate(-8 81 59)" />
      </g>
      <path d="M52 95H68L65 101L60 105L55 101Z" className="fox-nose" />
      <circle cx="60" cy="37" r="2.6" className="fox-light" />
    </svg>
  );
}

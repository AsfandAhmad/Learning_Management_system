import DragonFigure from './DragonFigure';
import { DRAGON_POSES } from './dragonPoses';
import useArtMotion from './useArtMotion';
import './art.css';

/**
 * Decorative neon dragon, facing right. `pose` is fly, rest, peek or celebrate; put the bottom of `peek`
 * against an edge. `size` is the width in pixels or any CSS length.
 */
export default function Dragon({ pose = 'rest', size = 320, className = '' }) {
  const motion = useArtMotion();
  const { viewBox, edge } = DRAGON_POSES[pose];

  return (
    <svg
      viewBox={`0 0 ${viewBox.join(' ')}`}
      data-motion={motion}
      aria-hidden="true"
      className={`art pointer-events-none h-auto max-w-full overflow-visible ${className}`}
      style={{ width: size }}
    >
      <DragonFigure pose={pose} clipped={edge !== undefined} />
    </svg>
  );
}

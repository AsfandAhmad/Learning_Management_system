import { useId } from 'react';
import DragonFigure from './DragonFigure';
import useArtMotion from './useArtMotion';
import './art.css';
import './space.css';

const FOUR = 'M112 6L8 156H158M116 86V232';

// [x, y, radius]
const STARS = [
  [40, 60, 1.6], [96, 214, 1.2], [150, 40, 1.1], [168, 396, 1.8], [236, 58, 1.4], [300, 428, 1.2], [352, 30, 1.8],
  [420, 440, 1.1], [508, 24, 1.3], [586, 436, 1.7], [640, 48, 1.1], [716, 404, 1.3], [744, 72, 1.8], [812, 210, 1.2],
  [860, 48, 1.4], [872, 376, 1.7], [64, 340, 1.3], [24, 444, 1.1], [690, 20, 1.2], [788, 446, 1.2],
];

// Rocks are placed in the free space around the number.
const DEBRIS = [
  { x: 196, y: 62, size: 1, delay: 0 },
  { x: 92, y: 118, size: 1.5, delay: -3 },
  { x: 232, y: 408, size: 1.1, delay: -6 },
  { x: 676, y: 62, size: 1.2, delay: -2 },
  { x: 800, y: 132, size: 1.6, delay: -5 },
  { x: 690, y: 402, size: 0.9, delay: -8 },
  { x: 826, y: 330, size: 1, delay: -4 },
  { x: 70, y: 408, size: 0.9, delay: -7 },
];

const SPIRAL_TURNS = 0.62;
const POINTS_PER_EDGE = 26;

/** One arm of the vortex: thin at the centre, wide at the rim of a circle with radius 100. */
function spiralArm(startAngle) {
  const edge = (width) =>
    Array.from({ length: POINTS_PER_EDGE + 1 }, (_, index) => {
      const share = index / POINTS_PER_EDGE;
      const radius = 14 + 84 * share;
      const angle = startAngle + share * SPIRAL_TURNS * Math.PI * 2 + width * share;
      return `${(Math.cos(angle) * radius).toFixed(1)} ${(Math.sin(angle) * radius).toFixed(1)}`;
    });
  return `M${[...edge(0), ...edge(0.5).toReversed()].join('L')}Z`;
}

const ARMS = Array.from({ length: 6 }, (_, index) => spiralArm((index / 6) * Math.PI * 2)).join('');

/** The portal stands in for the zero of 404, and the dragon climbs out of it. */
function Portal() {
  const clipId = useId();

  return (
    <g transform="translate(450 232)">
      <clipPath id={clipId}>
        <rect x="-200" y="-200" width="400" height="300" />
        <ellipse rx="105" ry="135" />
        <circle cx="-74" cy="108" r="34" />
        <circle cx="74" cy="108" r="34" />
      </clipPath>
      <ellipse rx="112" ry="142" className="portal-core" />
      <g transform="scale(1.06 1.36)">
        <path d={ARMS} className="portal-arms portal-arms-slow" />
        <g transform="scale(0.72)">
          <path d={ARMS} className="portal-arms" />
        </g>
      </g>
      <ellipse rx="112" ry="142" className="neon-tube-halo" />
      <ellipse rx="112" ry="142" className="neon-tube" />
      <g clipPath={`url(#${clipId})`}>
        <g transform="translate(-123.5 -130) scale(0.95)">
          <DragonFigure pose="peek" />
        </g>
      </g>
    </g>
  );
}

function NeonFour({ x }) {
  return (
    <g transform={`translate(${x} 114)`}>
      <path d={FOUR} className="glitch-copy glitch-cyan" />
      <path d={FOUR} className="glitch-copy glitch-violet" />
      <path d={FOUR} className="neon-tube-halo" />
      <path d={FOUR} className="neon-tube" />
      <path d={FOUR} className="neon-tube-core" />
    </g>
  );
}

/** Outer-space picture for the 404 page. It stays dark in both themes and carries no text of its own. */
export default function SpaceScene({ className = '' }) {
  const motion = useArtMotion();

  return (
    <div
      data-motion={motion}
      aria-hidden="true"
      className={`art space pointer-events-none relative aspect-[3/2] overflow-hidden rounded-2xl sm:aspect-[2/1] ${className}`}
    >
      <svg viewBox="0 0 900 460" preserveAspectRatio="xMidYMid slice" className="absolute inset-0 h-full w-full">
        {STARS.map(([x, y, radius], index) => (
          <circle key={x} cx={x} cy={y} r={radius} className={index % 4 === 0 ? 'star star-twinkle' : 'star'} />
        ))}
        <Portal />
        <NeonFour x={152} />
        <NeonFour x={590} />
        {DEBRIS.map(({ x, y, size, delay }) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${size})`}>
            <g className="debris" style={{ animationDelay: `${delay}s` }}>
              <path d="M-16 -5L-6 -15L9 -12L17 1L8 14L-9 12Z" className="debris-rock" />
              <path d="M-6 -15L-1 -2L17 1M-1 -2L-9 12" className="debris-edge" />
            </g>
          </g>
        ))}
      </svg>
    </div>
  );
}

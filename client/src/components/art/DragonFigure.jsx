import { useId } from 'react';
import DragonHead from './DragonHead';
import DragonWing from './DragonWing';
import { DRAGON_POSES } from './dragonPoses';
import './art.css';

const place = ({ x, y, angle = 0, scale = 1, mirrored = false }) =>
  `translate(${x} ${y}) rotate(${angle}) scale(${mirrored ? -scale : scale} ${scale})`;

function Limbs({ limbs }) {
  return limbs.map(({ outline, paw, claws }) => (
    <g key={outline}>
      <path d={outline} className="dragon-hide" />
      <circle {...paw} className="dragon-hide" />
      <path d={claws} className="dragon-horn" />
    </g>
  ));
}

function TailFin({ tail }) {
  return (
    <g transform={place(tail)}>
      <path
        d="M-8 -3C6 -8 12 -20 28 -24C25 -12 34 -5 50 0C34 5 25 12 28 24C12 20 6 8 -8 3Z"
        className="dragon-membrane"
      />
      <path d="M-4 0L44 0M6 -4L24 -18M6 4L24 18" className="dragon-rib dragon-rib-thin" />
    </g>
  );
}

/** A floating rock for the seated dragon. */
function Ground({ x, y }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <path d="M-150 -6L-96 -16L30 -12L148 -18L186 -2L120 18L64 24L20 48L-34 30L-92 26Z" className="dragon-rock" />
      <path d="M-150 -6L-70 6L40 2L186 -2M-70 6L-34 30M40 2L64 24" className="dragon-rock-edge" />
    </g>
  );
}

/** The drawing without its <svg>, for use inside a larger picture that hides the end of the body itself. */
export default function DragonFigure({ pose, clipped = false }) {
  const id = useId();
  const { viewBox, body, head, wings, limbs, ground, edge } = DRAGON_POSES[pose];
  const [width, height] = viewBox;
  const skinStops = (
    <>
      <stop offset="0" className="dragon-stop-light" />
      <stop offset="1" className="dragon-stop-dark" />
    </>
  );

  return (
    <g
      className={`dragon dragon-${pose}`}
      style={{
        '--dragon-skin': `url(#${id}skin)`,
        '--dragon-hide': `url(#${id}hide)`,
        '--dragon-membrane': `url(#${id}membrane)`,
      }}
    >
      <defs>
        <linearGradient id={`${id}skin`} x1="0" y1="0" x2="0" y2="1">
          {skinStops}
        </linearGradient>
        <linearGradient id={`${id}hide`} gradientUnits="userSpaceOnUse" x1="0" y1={height * 0.2} x2="0" y2={height}>
          {skinStops}
        </linearGradient>
        <linearGradient id={`${id}membrane`} x1="1" y1="0" x2="0" y2="1">
          <stop offset="0" className="dragon-stop-dark" />
          <stop offset="1" className="dragon-stop-edge" />
        </linearGradient>
        {clipped && (
          <clipPath id={`${id}edge`}>
            <rect width={width} height={edge} />
          </clipPath>
        )}
      </defs>

      {ground && <Ground {...ground} />}
      <g className="dragon-far">
        {wings && (
          <g transform={place(wings.far)}>
            <DragonWing />
          </g>
        )}
        <Limbs limbs={limbs.far} />
      </g>

      <g clipPath={clipped ? `url(#${id}edge)` : undefined}>
        <path d={body.outline} className="dragon-halo" />
        <path d={body.spikes} className="dragon-horn" />
        <TailFin tail={body.tail} />
        <path d={body.outline} className="dragon-hide" />
        <path d={body.belly} className="dragon-belly" />
        <path d={body.scutes} className="dragon-line" />
      </g>

      <Limbs limbs={limbs.near} />
      {wings && (
        <g transform={place(wings.near)}>
          <DragonWing />
        </g>
      )}
      <g transform={place(head)}>
        <g className="dragon-head">
          <DragonHead jaw={head.jaw} />
        </g>
      </g>
    </g>
  );
}

import { useState } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMotion';
import Dragon from './Dragon';
import useArtMotion from './useArtMotion';
import './art.css';

const FLOWN_KEY = 'nexlern:hero-dragon-flown';

const hasFlown = () => {
  try {
    return sessionStorage.getItem(FLOWN_KEY) !== null;
  } catch {
    return true;
  }
};

/**
 * Place it where the dragon should rest, to the right of the hero text and inside an `overflow-hidden` hero.
 * On the first load of a session it flies in from the left edge of the screen; it then floats in place.
 */
export default function HeroDragon({ size = 420, className = '' }) {
  const reducedMotion = usePrefersReducedMotion();
  const motion = useArtMotion();
  const [flying, setFlying] = useState(() => !hasFlown());

  const land = (event) => {
    // The wings inside have animations of their own.
    if (event.target !== event.currentTarget) return;
    sessionStorage.setItem(FLOWN_KEY, '1');
    setFlying(false);
  };

  return (
    <div
      data-motion={motion}
      aria-hidden="true"
      className={`art pointer-events-none flex aspect-square max-w-full items-center justify-center ${className}`}
      style={{ width: size }}
    >
      {flying && !reducedMotion ? (
        <div className="hero-flight w-full" onAnimationEnd={land}>
          <div className="hero-flight-arc">
            <Dragon pose="fly" size="100%" />
          </div>
        </div>
      ) : (
        <div className="hero-landing w-full">
          <div className="art-float">
            <Dragon pose="rest" size="100%" className="-scale-x-100" />
          </div>
        </div>
      )}
    </div>
  );
}

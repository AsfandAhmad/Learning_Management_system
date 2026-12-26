import { useContext, useEffect, useRef } from 'react';
import { TourContext } from './tourContext';

/**
 * Gives the page a tour that opens on the first visit and from the "?" button.
 * `steps`: 2 to 5 of `{ target, title, text }`, where `target` is a CSS selector such as
 * `[data-tour="search"]`. Steps whose target is not on the page are left out.
 */
export default function useTour(tourId, steps) {
  const { register } = useContext(TourContext);
  const latestSteps = useRef(steps);

  useEffect(() => {
    latestSteps.current = steps;
  });

  useEffect(() => register(tourId, () => latestSteps.current), [register, tourId]);
}

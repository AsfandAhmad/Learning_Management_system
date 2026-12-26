import { useCallback, useEffect, useMemo, useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { TourContext } from './tourContext';
import TourOverlay from './TourOverlay';
import { availableSteps, isPageReady } from './tourTargets';

const POLL_MS = 400;
/** Signs that the user is already busy with the page. */
const STARTED_EVENTS = ['pointerdown', 'keydown', 'input'];

/** Tours are remembered per person, so people sharing a browser each get their own first visit. */
function storageKey(user, tourId) {
  const person = user ? `${user.role}-${user[`${user.role}Id`]}` : 'guest';
  return `tour:${person}:${tourId}`;
}

export default function TourProvider({ children }) {
  const { user } = useAuth();
  // The tour of the page on screen: { tourId, getSteps }.
  const [tour, setTour] = useState(null);
  const [openSteps, setOpenSteps] = useState(null);
  const seenKey = tour && storageKey(user, tour.tourId);

  const register = useCallback((tourId, getSteps) => {
    const registered = { tourId, getSteps };
    setTour(registered);
    return () => {
      setTour((current) => (current === registered ? null : current));
      setOpenSteps(null);
    };
  }, []);

  // On a first visit, waits until the page has loaded and its targets have stopped changing. Someone who has
  // already started typing or clicking is left alone: the tour then waits for the next visit or the "?" button.
  useEffect(() => {
    if (!tour || localStorage.getItem(seenKey)) return undefined;

    let previousCount = 0;
    let timer;
    const stop = () => {
      clearInterval(timer);
      STARTED_EVENTS.forEach((name) => document.removeEventListener(name, stop, true));
    };
    STARTED_EVENTS.forEach((name) => document.addEventListener(name, stop, true));
    timer = setInterval(() => {
      const steps = isPageReady() ? availableSteps(tour.getSteps()) : [];
      if (steps.length > 0 && steps.length === previousCount) {
        stop();
        setOpenSteps(steps);
      }
      previousCount = steps.length;
    }, POLL_MS);
    return stop;
  }, [tour, seenKey]);

  const close = () => {
    localStorage.setItem(seenKey, 'seen');
    setOpenSteps(null);
  };

  const context = useMemo(() => {
    const replay = () => {
      const steps = availableSteps(tour.getSteps());
      if (steps.length > 0) setOpenSteps(steps);
    };
    return { register, replay: tour && replay };
  }, [register, tour]);

  return (
    <TourContext.Provider value={context}>
      {children}
      {openSteps && <TourOverlay steps={openSteps} onClose={close} />}
    </TourContext.Provider>
  );
}

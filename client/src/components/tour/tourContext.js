import { createContext, useContext } from 'react';

/** `{ register, replay }`, where `replay` is null on a page without a tour. */
export const TourContext = createContext(null);

/** Starts the current page's tour again, or null when the page has none. */
export const useTourReplay = () => useContext(TourContext).replay;

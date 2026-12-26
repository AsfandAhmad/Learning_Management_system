const MOTION = {
  loading: 'animate-[route-bar-loading_1.1s_ease-in-out_infinite]',
  finished: 'animate-[route-bar-finish_700ms_ease-out_forwards]',
};

/** Thin bar at the top of the window: it loops while a page loads and sweeps across once it has arrived. */
export default function RouteBar({ loading = false }) {
  return (
    <div aria-hidden="true" className="pointer-events-none fixed inset-x-0 top-0 z-[70] h-[3px] overflow-hidden">
      <div className={`route-bar h-full ${MOTION[loading ? 'loading' : 'finished']}`} />
    </div>
  );
}

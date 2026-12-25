import { Suspense, useEffect } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Spinner from '../ui/Spinner';
import ErrorBoundary from './ErrorBoundary';

/** The routed page, with the surrounding layout left in place while it loads or if it fails. */
export default function PageOutlet() {
  const { pathname } = useLocation();

  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);

  return (
    <ErrorBoundary key={pathname}>
      <Suspense fallback={<Spinner size="lg" centered />}>
        <Outlet />
      </Suspense>
    </ErrorBoundary>
  );
}

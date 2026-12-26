import { lazy, Suspense } from 'react';
import ErrorBoundary from './ErrorBoundary';

const Chatbot = lazy(() => import('../chat/Chatbot'));

/** The help chat loads after the page, and a failure to load it leaves the page alone. */
export default function HelpChat() {
  return (
    <ErrorBoundary fallback={null}>
      <Suspense fallback={null}>
        <Chatbot />
      </Suspense>
    </ErrorBoundary>
  );
}

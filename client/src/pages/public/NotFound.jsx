import SpaceScene from '../../components/art/SpaceScene';
import useTour from '../../components/tour/useTour';
import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { dashboardPath } from '../../context/authPaths';
import useDocumentTitle from '../../hooks/useDocumentTitle';

const TOUR = [
  {
    target: '[data-tour="not-found-home"]',
    title: 'Back to a page you know',
    text: 'This button takes you to the NexLern home page.',
  },
  {
    target: '[data-tour="not-found-courses"]',
    title: 'Look for a course',
    text: 'Or open the catalogue and search all courses.',
  },
];

export default function NotFound() {
  const { user } = useAuth();
  useDocumentTitle('Page not found');
  useTour('not-found', TOUR);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 text-center sm:px-6 sm:py-10">
      <SpaceScene />
      <h1 className="mt-8 text-3xl font-bold text-text-dark sm:text-4xl">
        <span className="sr-only">Error 404: </span>Page not found
      </h1>
      <p className="mt-2 text-text-muted">The address may be mistyped, or the page may have moved.</p>
      <div className="mt-6 flex flex-col justify-center gap-3 sm:flex-row">
        <Button to="/" data-tour="not-found-home">
          Go to the home page
        </Button>
        <Button to="/courses" variant="outline" data-tour="not-found-courses">
          Browse courses
        </Button>
        {user && (
          <Button to={dashboardPath(user.role)} variant="ghost">
            Go to your dashboard
          </Button>
        )}
      </div>
    </div>
  );
}

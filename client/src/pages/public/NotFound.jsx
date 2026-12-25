import Button from '../../components/ui/Button';
import { useAuth } from '../../context/AuthContext';
import { dashboardPath } from '../../context/authPaths';
import useDocumentTitle from '../../hooks/useDocumentTitle';

export default function NotFound() {
  const { user } = useAuth();
  useDocumentTitle('Page not found');

  return (
    <div className="mx-auto max-w-xl px-4 py-20 text-center sm:px-6">
      <p className="text-6xl font-extrabold text-primary" aria-hidden="true">
        404
      </p>
      <h1 className="mt-4 text-2xl font-bold text-text-dark sm:text-3xl">Page not found</h1>
      <p className="mt-2 text-text-muted">The address may be mistyped, or the page may have moved.</p>
      <div className="mt-8 flex flex-col justify-center gap-3 sm:flex-row">
        {user ? (
          <Button to={dashboardPath(user.role)}>Go to your dashboard</Button>
        ) : (
          <Button to="/">Go to the home page</Button>
        )}
        <Button to="/courses" variant="outline">
          Browse courses
        </Button>
      </div>
    </div>
  );
}

import { getErrorMessage } from '../../api/http';
import Button from '../ui/Button';
import ErrorState from '../ui/ErrorState';

/** A page that could not load, with a way back so nobody is stranded on it. */
export default function LoadError({ error, onRetry, backTo, backLabel }) {
  return (
    <div className="space-y-4">
      <Button to={backTo} variant="ghost" size="sm" icon="chevron-left">
        {backLabel}
      </Button>
      <ErrorState message={getErrorMessage(error)} onRetry={onRetry} />
    </div>
  );
}

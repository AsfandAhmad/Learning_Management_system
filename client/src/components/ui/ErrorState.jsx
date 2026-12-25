import Button from './Button';
import Icon from './Icon';

export default function ErrorState({ message = 'Something went wrong. Please try again.', onRetry }) {
  return (
    <div
      role="alert"
      className="flex flex-col items-center rounded-xl border border-border bg-surface-card px-6 py-12 text-center"
    >
      <span className="mb-4 rounded-full bg-danger-light p-3 text-danger">
        <Icon name="alert" className="h-7 w-7" />
      </span>
      <p className="max-w-md text-text-dark">{message}</p>
      {onRetry && (
        <Button variant="outline" size="sm" icon="refresh" onClick={() => onRetry()} className="mt-5">
          Try again
        </Button>
      )}
    </div>
  );
}

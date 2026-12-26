import { useEffect, useRef } from 'react';
import { useUnloadWarning } from '../../hooks/useUnsavedPage';
import Button from '../ui/Button';
import Card from '../ui/Card';
import Icon from '../ui/Icon';
import ProgressBar from '../ui/ProgressBar';
import Spinner from '../ui/Spinner';

const STATUS = {
  waiting: { icon: 'clock', text: 'Waiting', color: 'text-text-muted' },
  done: { icon: 'check-circle', text: 'Done', color: 'text-success' },
  failed: { icon: 'alert', text: 'Failed', color: 'text-danger' },
};

function TaskRow({ task }) {
  const { label, status, percent, error } = task;
  if (status === 'running') {
    return (
      <li className="break-words py-4">
        <ProgressBar label={label} value={percent} />
      </li>
    );
  }
  const { icon, text, color } = STATUS[status];
  return (
    <li className="flex items-start gap-3 py-4">
      <Icon name={icon} className={`mt-0.5 h-5 w-5 shrink-0 ${color}`} />
      <div className="min-w-0 flex-1">
        <p className="break-words font-medium text-text-dark">{label}</p>
        {error && <p className="break-words text-sm text-danger">{error}</p>}
      </div>
      <span className={`shrink-0 text-sm font-semibold ${color}`}>{text}</span>
    </li>
  );
}

/** Replaces the form once the lesson exists, so that a retry can only repeat what failed. */
export default function SavingPanel({ title, tasks, running, onRetry, onFinish }) {
  const heading = useRef(null);

  useEffect(() => {
    heading.current.focus();
  }, []);

  useUnloadWarning(running);

  return (
    <Card className="mx-auto max-w-2xl">
      <div role="status">
        <h2
          ref={heading}
          tabIndex={-1}
          className="flex items-center gap-3 break-words text-xl font-bold text-text-dark focus:outline-none"
        >
          {running ? (
            <Spinner size="sm" label={null} />
          ) : (
            <Icon name="alert" className="h-6 w-6 shrink-0 text-warning" />
          )}
          <span className="min-w-0">{running ? `Saving "${title}"` : 'The lesson is saved, but not everything worked'}</span>
        </h2>
        <p className="mt-2 text-text-muted">
          {running
            ? 'The lesson is created. Keep this page open until the files have finished uploading.'
            : 'Try the failed steps again. Your lesson stays saved and will not be added twice.'}
        </p>
      </div>
      <ul className="mt-4 divide-y divide-border border-y border-border">
        {tasks.map((task) => (
          <TaskRow key={task.id} task={task} />
        ))}
      </ul>
      {!running && (
        <div className="mt-6 flex flex-wrap justify-end gap-3">
          <Button variant="secondary" onClick={onFinish}>
            Finish anyway
          </Button>
          <Button icon="refresh" onClick={onRetry}>
            Try again
          </Button>
        </div>
      )}
    </Card>
  );
}

import { useState } from 'react';
import { getErrorMessage } from '../../api/http';

/**
 * Runs tasks one after another and remembers which ones failed.
 * A task is { id, label, run(onProgress) }; the queue adds `status`, `percent` and `error`.
 * `start(tasks)` and `retry()` resolve to true when nothing is left to do.
 */
export default function useTaskQueue() {
  const [tasks, setTasks] = useState([]);
  const [running, setRunning] = useState(false);

  const update = (id, change) =>
    setTasks((current) => current.map((task) => (task.id === id ? { ...task, ...change } : task)));

  const runAll = async (list) => {
    setRunning(true);
    let failures = 0;
    for (const { id, run } of list) {
      update(id, { status: 'running', percent: 0, error: '' });
      try {
        await run((percent) => update(id, { percent }));
        update(id, { status: 'done' });
      } catch (error) {
        failures += 1;
        update(id, { status: 'failed', error: getErrorMessage(error, 'Upload failed') });
      }
    }
    setRunning(false);
    return failures === 0;
  };

  const start = (list) => {
    setTasks(list.map((task) => ({ ...task, status: 'waiting', percent: 0, error: '' })));
    return runAll(list);
  };
  const retry = () => runAll(tasks.filter(({ status }) => status === 'failed'));

  return { tasks, running, start, retry };
}

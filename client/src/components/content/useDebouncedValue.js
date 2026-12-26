import { useEffect, useState } from 'react';

/** `value` once it has stopped changing, so that typing does not send a request per key. */
export default function useDebouncedValue(value, delay = 300) {
  const [settled, setSettled] = useState(value);

  useEffect(() => {
    const timer = setTimeout(() => setSettled(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);

  return settled;
}

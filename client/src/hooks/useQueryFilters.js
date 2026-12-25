import { useState } from 'react';
import { useLocation, useNavigationType, useSearchParams } from 'react-router-dom';

const readFilters = (params, names) => Object.fromEntries(names.map((name) => [name, params.get(name) ?? '']));

const writeFilters = (filters) =>
  new URLSearchParams(Object.entries(filters).filter(([, value]) => value));

/** Keeps list filters in the query string, so a filtered list survives refresh, Back and sharing. */
export default function useQueryFilters(names) {
  const [params, setParams] = useSearchParams();
  const { key } = useLocation();
  const navigationType = useNavigationType();
  // The router updates the URL in a transition, which is too late for a controlled text input.
  const [filters, setFilters] = useState(() => readFilters(params, names));
  const [seenKey, setSeenKey] = useState(key);

  // Our own updates replace the entry. Anything else is a link or the Back button, so follow the URL.
  if (key !== seenKey) {
    setSeenKey(key);
    if (navigationType !== 'REPLACE') setFilters(readFilters(params, names));
  }

  const update = (next) => {
    setFilters(next);
    setParams(writeFilters(next), { replace: true });
  };

  return {
    filters,
    setFilter: (name, value) => update({ ...filters, [name]: value }),
    clearFilters: () => update(readFilters(new URLSearchParams(), names)),
  };
}

/** True if any of the values contains the search text, ignoring case. */
export function matchesSearch(search, values) {
  const text = search.trim().toLowerCase();
  return !text || values.some((value) => value?.toLowerCase().includes(text));
}

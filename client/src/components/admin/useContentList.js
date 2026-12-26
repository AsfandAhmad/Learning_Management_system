import { useState } from 'react';
import { adminAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import useDebouncedValue from '../content/useDebouncedValue';

const PAGE_SIZE = 20;

/**
 * One page of the site's content. `list` keeps the previous result while the next one loads,
 * so the table does not disappear between two searches; `refreshing` tells them apart.
 */
export default function useContentList({ search, source, page }) {
  const settledSearch = useDebouncedValue(search.trim());
  const { data, loading, error, reload } = useAsync(async () => {
    const params = { search: settledSearch || undefined, source: source || undefined, page, limit: PAGE_SIZE };
    return (await adminAPI.getContent(params)).data;
  }, [settledSearch, source, page]);

  const [list, setList] = useState(null);
  if (data && data !== list) setList(data);

  return { list, refreshing: loading, error, reload };
}

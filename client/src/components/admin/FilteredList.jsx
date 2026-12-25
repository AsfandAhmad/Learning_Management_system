import { countOf } from '../../utils/format';
import useQueryFilters, { matchesSearch } from '../../hooks/useQueryFilters';
import Button from '../ui/Button';
import EmptyState from '../ui/EmptyState';
import Input from '../ui/Input';
import Select from '../ui/Select';
import DataTable from './DataTable';

const FILTERS = ['search', 'status'];

/** Searchable table with a status filter. `searchFields` are the row fields the search box looks in. */
export default function FilteredList({ rows, noun, statuses, searchFields, searchHint, columns, rowKey, emptyText }) {
  const { filters, setFilter, clearFilters } = useQueryFilters(FILTERS);

  if (!rows.length) return <EmptyState title={`No ${noun}s yet`} description={emptyText} />;

  const statusOptions = statuses.map((status) => ({
    value: status,
    label: `${status} (${rows.filter((row) => row.Status === status).length})`,
  }));
  const visible = rows.filter(
    (row) =>
      (!filters.status || row.Status === filters.status) &&
      matchesSearch(filters.search, searchFields.map((field) => row[field]))
  );

  return (
    <>
      <div role="search" className="mb-4 grid gap-4 sm:grid-cols-3">
        <div className="sm:col-span-2">
          <Input
            label="Search"
            type="search"
            placeholder={searchHint}
            value={filters.search}
            onChange={(event) => setFilter('search', event.target.value)}
            className=""
          />
        </div>
        <Select
          label="Status"
          placeholder={`All (${rows.length})`}
          options={statusOptions}
          value={filters.status}
          onChange={(event) => setFilter('status', event.target.value)}
          className=""
        />
      </div>
      <p role="status" className="mb-3 text-sm text-text-muted">
        {countOf(visible.length, noun)}
      </p>
      {visible.length ? (
        <DataTable caption={`List of ${noun}s`} columns={columns} rows={visible} rowKey={rowKey} />
      ) : (
        <EmptyState
          icon="search"
          title={`No matching ${noun}s`}
          description="Try a different search or status."
          action={<Button onClick={clearFilters}>Clear filters</Button>}
        />
      )}
    </>
  );
}

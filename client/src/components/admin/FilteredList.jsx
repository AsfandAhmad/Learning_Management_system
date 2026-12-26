import useQueryFilters, { matchesSearch } from '../../hooks/useQueryFilters';
import { countOf } from '../../utils/format';
import Button from '../ui/Button';
import Card from '../ui/Card';
import EmptyState from '../ui/EmptyState';
import Input from '../ui/Input';
import DataTable from './DataTable';
import StatusFilter from './StatusFilter';

const FILTERS = ['search', 'status'];

/** Searchable table with a status filter. `searchFields` are the row fields the search box looks in. */
export default function FilteredList({
  rows,
  noun,
  statuses,
  searchFields,
  searchHint,
  columns,
  rowKey,
  emptyIcon,
  emptyText,
}) {
  const { filters, setFilter, clearFilters } = useQueryFilters(FILTERS);

  if (!rows.length) return <EmptyState icon={emptyIcon} title={`No ${noun}s yet`} description={emptyText} />;

  const statusOptions = [
    { value: '', label: 'All', count: rows.length },
    ...statuses.map((status) => ({
      value: status,
      label: status,
      count: rows.filter((row) => row.Status === status).length,
    })),
  ];
  const visible = rows.filter(
    (row) =>
      (!filters.status || row.Status === filters.status) &&
      matchesSearch(filters.search, searchFields.map((field) => row[field]))
  );

  return (
    <div className="space-y-5">
      <Card className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div role="search" data-tour="search" className="w-full lg:max-w-md">
          <Input
            label="Search"
            type="search"
            placeholder={searchHint}
            value={filters.search}
            onChange={(event) => setFilter('search', event.target.value)}
            className=""
          />
        </div>
        <div data-tour="status">
          <StatusFilter
            options={statusOptions}
            value={filters.status}
            onChange={(status) => setFilter('status', status)}
          />
        </div>
      </Card>
      <p role="status" className="text-sm text-text-muted">
        {countOf(visible.length, noun)}
      </p>
      {visible.length ? (
        <Card>
          <DataTable caption={`List of ${noun}s`} columns={columns} rows={visible} rowKey={rowKey} />
        </Card>
      ) : (
        <EmptyState
          icon="search"
          title={`No matching ${noun}s`}
          description="Try a different search or status."
          action={<Button onClick={clearFilters}>Clear filters</Button>}
        />
      )}
    </div>
  );
}

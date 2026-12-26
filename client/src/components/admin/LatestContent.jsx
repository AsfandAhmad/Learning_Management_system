import { getErrorMessage } from '../../api/http';
import { adminAPI } from '../../api/services';
import useAsync from '../../hooks/useAsync';
import Button from '../ui/Button';
import Card, { CardTitle } from '../ui/Card';
import ErrorState from '../ui/ErrorState';
import Spinner from '../ui/Spinner';
import ContentName from './ContentName';
import DataTable from './DataTable';

const SHOWN = 5;

const COLUMNS = [
  { label: 'Lesson', render: (item) => <ContentName item={item} /> },
  { label: 'Course', render: (item) => item.CourseTitle },
  { label: 'Added by', render: (item) => item.AddedBy },
  { label: 'Source', render: (item) => item.Source },
];

export default function LatestContent() {
  const { data, loading, error, reload } = useAsync(
    async () => (await adminAPI.getContent({ limit: SHOWN })).data.items
  );

  return (
    <Card>
      <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
        <CardTitle>Latest content</CardTitle>
        <Button to="/admin/content" variant="ghost" size="sm" className="-mr-3">
          See all content
        </Button>
      </div>
      {loading && <Spinner centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data?.length === 0 && (
        <p className="py-10 text-center text-text-muted">No lessons yet. Add the first one with Quick actions.</p>
      )}
      {data?.length > 0 && <DataTable caption="Latest content" columns={COLUMNS} rows={data} rowKey="Key" />}
    </Card>
  );
}

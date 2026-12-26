import { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getErrorMessage } from '../../api/http';
import { lessonsAPI } from '../../api/services';
import ContentActions from '../../components/admin/ContentActions';
import ContentName from '../../components/admin/ContentName';
import { SOURCE_ICONS } from '../../components/admin/contentSources';
import DataTable from '../../components/admin/DataTable';
import DeleteContentDialog from '../../components/admin/DeleteContentDialog';
import EditLessonModal from '../../components/admin/EditLessonModal';
import useContentList from '../../components/admin/useContentList';
import VisibilityBadge from '../../components/admin/VisibilityBadge';
import Pagination from '../../components/content/Pagination';
import RenameDocumentModal from '../../components/teacher/RenameDocumentModal';
import useTour from '../../components/tour/useTour';
import Button from '../../components/ui/Button';
import Card from '../../components/ui/Card';
import EmptyState from '../../components/ui/EmptyState';
import ErrorState from '../../components/ui/ErrorState';
import Input from '../../components/ui/Input';
import PageHeader from '../../components/ui/PageHeader';
import Select from '../../components/ui/Select';
import Spinner from '../../components/ui/Spinner';
import { useToast } from '../../context/ToastContext';
import useQueryFilters from '../../hooks/useQueryFilters';
import { countOf, formatDate } from '../../utils/format';

const ADD_PATH = '/admin/content/new';
const FILTERS = ['search', 'source'];
const SOURCE_OPTIONS = Object.keys(SOURCE_ICONS).map((source) => ({ value: source, label: source }));

const TOUR = [
  {
    target: '[data-tour="add-lesson"]',
    title: 'Add a lesson',
    text: 'Add a YouTube link, a video or documents to any course.',
  },
  {
    target: '[data-tour="search"]',
    title: 'Find content',
    text: 'Search by lesson, course or teacher, and choose a source to see only that kind of content.',
  },
  {
    target: '[data-tour="content-actions"]',
    title: 'Manage content',
    text: 'Edit a lesson, hide it from students, or delete it for good. You can show a hidden lesson again at any time.',
  },
];

const columnsFor = ({ busyId, ...actions }) => [
  { label: 'Lesson', render: (item) => <ContentName item={item} /> },
  { label: 'Course', render: (item) => item.CourseTitle },
  {
    label: 'Added by',
    render: (item) => (
      <>
        <span className="block">{item.AddedBy}</span>
        <span className="block text-text-muted">{formatDate(item.CreatedAt)}</span>
      </>
    ),
  },
  { label: 'Source', render: (item) => item.Source },
  { label: 'Visibility', render: (item) => <VisibilityBadge hiddenBy={item.HiddenBy} /> },
  {
    label: 'Actions',
    hideLabel: true,
    render: (item) => <ContentActions item={item} busy={busyId === item.LessonID} {...actions} />,
  },
];

export default function Content() {
  useTour('admin-content', TOUR);
  const toast = useToast();
  const { filters, setFilter, clearFilters } = useQueryFilters(FILTERS);
  // Changing a filter rewrites the query string, which also returns the list to its first page.
  const [params, setParams] = useSearchParams();
  const page = Math.max(1, Number.parseInt(params.get('page'), 10) || 1);
  const { list, refreshing, error, reload } = useContentList({ ...filters, page });
  // One dialog at a time: { type: 'edit' | 'delete', item }
  const [dialog, setDialog] = useState(null);
  const [busyId, setBusyId] = useState(null);

  const close = () => setDialog(null);
  const isFiltered = Boolean(filters.search || filters.source);

  const goToPage = (next) => {
    setParams((current) => {
      current.set('page', next);
      return current;
    });
    window.scrollTo({ top: 0 });
  };

  const toggleVisibility = async ({ CourseID, LessonID, LessonTitle, HiddenBy }) => {
    setBusyId(LessonID);
    try {
      await lessonsAPI.setVisibility(CourseID, LessonID, !HiddenBy);
      toast.success(HiddenBy ? `Students can see ${LessonTitle} again` : `${LessonTitle} is hidden from students`);
      await reload();
    } catch (requestError) {
      toast.error(getErrorMessage(requestError));
    } finally {
      setBusyId(null);
    }
  };

  // Deleting the only item of the last page would leave an empty page behind.
  const handleDeleted = () => (list.items.length === 1 && page > 1 ? goToPage(page - 1) : reload());

  const columns = columnsFor({
    busyId,
    onEdit: (item) => setDialog({ type: 'edit', item }),
    onToggle: toggleVisibility,
    onDelete: (item) => setDialog({ type: 'delete', item }),
  });

  return (
    <>
      <PageHeader
        title="Content manager"
        subtitle="Every lesson, video and file on the site"
        actions={
          <Button to={ADD_PATH} icon="plus" data-tour="add-lesson">
            Add lesson
          </Button>
        }
      />
      <div className="space-y-5">
        <Card>
          <div role="search" data-tour="search" className="grid gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <Input
                label="Search"
                type="search"
                placeholder="Lesson, course or teacher"
                value={filters.search}
                onChange={(event) => setFilter('search', event.target.value)}
                className=""
              />
            </div>
            <Select
              label="Source"
              placeholder="All sources"
              options={SOURCE_OPTIONS}
              value={filters.source}
              onChange={(event) => setFilter('source', event.target.value)}
              className=""
            />
          </div>
        </Card>

        {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
        {!list && !error && <Spinner centered />}
        {list && !error && (
          <>
            <p role="status" className="text-sm text-text-muted">
              {refreshing ? 'Loading' : countOf(list.total, 'item')}
            </p>
            {list.items.length > 0 && (
              <div aria-busy={refreshing} className={`transition-opacity ${refreshing ? 'opacity-60' : ''}`}>
                <Card>
                  <DataTable caption="Content" columns={columns} rows={list.items} rowKey="Key" />
                  <Pagination page={list.page} limit={list.limit} total={list.total} onChange={goToPage} />
                </Card>
              </div>
            )}
            {list.items.length === 0 && list.total > 0 && (
              <EmptyState
                icon="layers"
                title="This page is empty"
                action={<Button onClick={() => goToPage(1)}>Go to the first page</Button>}
              />
            )}
            {list.total === 0 &&
              (isFiltered ? (
                <EmptyState
                  icon="search"
                  title="No matching content"
                  description="Try a different search or source."
                  action={<Button onClick={clearFilters}>Clear filters</Button>}
                />
              ) : (
                <EmptyState
                  icon="layers"
                  title="No content yet"
                  description="Lessons and files from every course will appear here."
                  action={
                    <Button to={ADD_PATH} icon="plus">
                      Add the first lesson
                    </Button>
                  }
                />
              ))}
          </>
        )}
      </div>

      {dialog?.type === 'edit' &&
        (dialog.item.Kind === 'document' ? (
          <RenameDocumentModal item={dialog.item} onSaved={reload} onClose={close} />
        ) : (
          <EditLessonModal item={dialog.item} onChanged={reload} onClose={close} />
        ))}
      {dialog?.type === 'delete' && (
        <DeleteContentDialog item={dialog.item} onDeleted={handleDeleted} onClose={close} />
      )}
    </>
  );
}

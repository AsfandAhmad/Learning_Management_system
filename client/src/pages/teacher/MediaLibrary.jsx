import { useState } from 'react';
import { getErrorMessage } from '../../api/http';
import { lessonsAPI, teacherAPI } from '../../api/services';
import Pagination from '../../components/content/Pagination';
import useDebouncedValue from '../../components/content/useDebouncedValue';
import ActionDialog from '../../components/teacher/ActionDialog';
import LessonModal from '../../components/teacher/LessonModal';
import MediaCard from '../../components/teacher/MediaCard';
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
import useAsync from '../../hooks/useAsync';
import useQueryFilters from '../../hooks/useQueryFilters';
import { countOf } from '../../utils/format';

const PAGE_SIZE = 12;
const SOURCES = ['YouTube link', 'Uploaded video', 'Document', 'Other link'].map((source) => ({
  value: source,
  label: source,
}));

/** Removes the media itself. The lesson it belongs to stays, with its text and student progress. */
function deleteMedia({ Kind, Source, SectionID, LessonID, DocID, URL }) {
  if (Kind === 'document') return lessonsAPI.deleteDocument(SectionID, LessonID, DocID);
  if (Source === 'Uploaded video') return lessonsAPI.deleteVideo(SectionID, LessonID, URL.split('/').pop());
  return lessonsAPI.updateLesson(SectionID, LessonID, { ContentURL: null, VideoURL: null });
}

const loadLesson = async ({ CourseID, LessonID }) => (await lessonsAPI.getLessonById(CourseID, LessonID)).data;

function AddButtons() {
  return (
    <>
      <Button to="/teacher/lessons/new" icon="plus">
        YouTube link
      </Button>
      <Button to="/teacher/lessons/new?video=upload" icon="upload">
        Upload file
      </Button>
    </>
  );
}

export default function MediaLibrary() {
  const toast = useToast();
  const { filters, setFilter, clearFilters } = useQueryFilters(['search', 'source']);
  const [page, setPage] = useState(1);
  const [dialog, setDialog] = useState(null);
  const [openingKey, setOpeningKey] = useState(null);
  const search = useDebouncedValue(filters.search.trim());
  const { source } = filters;
  const { data, loading, error, reload } = useAsync(
    async () => (await teacherAPI.getMedia({ search, source, page, limit: PAGE_SIZE })).data,
    [search, source, page]
  );
  const closeDialog = () => setDialog(null);

  useTour('teacher-media', [
    {
      target: '[data-tour="media-add"]',
      title: 'Add something new',
      text: 'Start a lesson from a YouTube link or from a file on your computer.',
    },
    {
      target: '[data-tour="media-filters"]',
      title: 'Find a file',
      text: 'Search by name, lesson or course, or show only one type.',
    },
    {
      target: '[data-tour="media-list"]',
      title: 'Your files and links',
      text: 'Click a picture to open the item. Edit changes it, and Delete removes it from its lesson.',
    },
  ]);

  const changeFilter = (name) => (event) => {
    setPage(1);
    setFilter(name, event.target.value);
  };

  const edit = async (item) => {
    if (item.Kind === 'document') {
      setDialog({ type: 'rename', item });
      return;
    }
    setOpeningKey(item.Key);
    try {
      setDialog({ type: 'lesson', item, lesson: await loadLesson(item) });
    } catch (loadError) {
      toast.error(getErrorMessage(loadError, 'Could not open the lesson'));
    } finally {
      setOpeningKey(null);
    }
  };

  const refreshLesson = async () => {
    const [lesson] = await Promise.all([loadLesson(dialog.item), reload()]);
    setDialog((current) => (current?.type === 'lesson' ? { ...current, lesson } : current));
  };

  const confirmDelete = async () => {
    await deleteMedia(dialog.item);
    // The last item of the last page leaves that page empty.
    if (data.items.length === 1 && page > 1) setPage(page - 1);
    else await reload();
  };

  const isFiltered = Boolean(search || source);

  return (
    <>
      <PageHeader
        title="Media library"
        subtitle="The videos, links and documents in your own courses"
        actions={
          <div data-tour="media-add" className="flex flex-wrap gap-3">
            <AddButtons />
          </div>
        }
      />
      <Card className="mb-6">
        <div data-tour="media-filters" className="grid gap-4 sm:grid-cols-[1fr_14rem]">
          <Input
            label="Search"
            type="search"
            placeholder="File, lesson or course"
            className=""
            value={filters.search}
            onChange={changeFilter('search')}
          />
          <Select
            label="Type"
            placeholder="All"
            options={SOURCES}
            className=""
            value={source}
            onChange={changeFilter('source')}
          />
        </div>
      </Card>

      {loading && <Spinner size="lg" centered />}
      {error && <ErrorState message={getErrorMessage(error)} onRetry={reload} />}
      {data && !error && data.total === 0 && (
        <EmptyState
          icon={isFiltered ? 'search' : 'folder'}
          title={isFiltered ? 'Nothing matches your search' : 'Your library is empty'}
          description={
            isFiltered
              ? 'Try another word or type.'
              : 'Add a lesson with a YouTube link or a file, and it will appear here.'
          }
          action={
            isFiltered ? (
              <Button variant="outline" onClick={clearFilters}>
                Clear search
              </Button>
            ) : (
              <div className="flex flex-wrap justify-center gap-3">
                <AddButtons />
              </div>
            )
          }
        />
      )}
      {data && !error && data.total > 0 && (
        <>
          <p className="mb-3 text-sm text-text-muted">{countOf(data.total, 'item')}</p>
          <ul data-tour="media-list" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {data.items.map((item) => (
              <li key={item.Key}>
                <MediaCard
                  item={item}
                  opening={openingKey === item.Key}
                  onEdit={() => edit(item)}
                  onDelete={() => setDialog({ type: 'delete', item })}
                />
              </li>
            ))}
          </ul>
          <Pagination page={page} limit={PAGE_SIZE} total={data.total} onChange={setPage} />
        </>
      )}

      {dialog?.type === 'rename' && (
        <RenameDocumentModal item={dialog.item} onSaved={reload} onClose={closeDialog} />
      )}
      {dialog?.type === 'lesson' && (
        <LessonModal
          section={{ SectionID: dialog.item.SectionID, Title: dialog.item.SectionTitle }}
          lesson={dialog.lesson}
          onChanged={refreshLesson}
          onClose={closeDialog}
        />
      )}
      {dialog?.type === 'delete' && (
        <ActionDialog
          title={`Delete ${dialog.item.Source === 'Document' ? 'document' : 'video or link'}?`}
          message={`"${dialog.item.FileName ?? dialog.item.LessonTitle}" is removed from ${dialog.item.CourseTitle}. The lesson itself stays, with its text and student progress.`}
          confirmLabel="Delete"
          successMessage="Deleted from your library"
          action={confirmDelete}
          onClose={closeDialog}
        />
      )}
    </>
  );
}

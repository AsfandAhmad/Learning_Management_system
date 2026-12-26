import { useState } from 'react';
import { lessonsAPI } from '../../api/services';
import { getErrorMessage } from '../../api/http';
import { useToast } from '../../context/ToastContext';
import Button from '../ui/Button';
import Card, { CardTitle } from '../ui/Card';
import ConfirmDialog from '../ui/ConfirmDialog';
import Textarea from '../ui/Textarea';
import { formatClock, formatDateTime } from '../../utils/format';

function NoteForm({ label, initialContent = '', submitLabel, onSave, onCancel }) {
  const [content, setContent] = useState(initialContent);
  const [error, setError] = useState('');
  const [isSaving, setIsSaving] = useState(false);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!content.trim()) {
      setError('Write something first.');
      return;
    }
    setError('');
    setIsSaving(true);
    try {
      await onSave(content.trim());
      setContent('');
    } catch (err) {
      setError(getErrorMessage(err, 'Could not save the note.'));
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate>
      <Textarea
        label={label}
        value={content}
        onChange={(event) => setContent(event.target.value)}
        error={error}
        rows={3}
        className="mb-3"
      />
      <div className="flex gap-3">
        <Button type="submit" size="sm" loading={isSaving}>
          {submitLabel}
        </Button>
        {onCancel && (
          <Button variant="secondary" size="sm" onClick={onCancel} disabled={isSaving}>
            Cancel
          </Button>
        )}
      </div>
    </form>
  );
}

function Note({ note, onSeek, onSave, onDelete }) {
  const [isEditing, setIsEditing] = useState(false);

  if (isEditing) {
    return (
      <NoteForm
        label="Edit note"
        initialContent={note.Content}
        submitLabel="Save note"
        onCancel={() => setIsEditing(false)}
        onSave={async (content) => {
          await onSave(content);
          setIsEditing(false);
        }}
      />
    );
  }

  return (
    <>
      <p className="whitespace-pre-wrap break-words text-text-dark">{note.Content}</p>
      <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm text-text-muted">
        <span>{formatDateTime(note.CreatedAt)}</span>
        {note.VideoTimestamp !== null && onSeek && (
          <button
            type="button"
            onClick={() => onSeek(note.VideoTimestamp)}
            className="rounded px-1 py-1.5 font-medium text-primary hover:underline"
          >
            Go to {formatClock(note.VideoTimestamp)}
          </button>
        )}
        <button
          type="button"
          onClick={() => setIsEditing(true)}
          className="rounded px-1 py-1.5 font-medium text-primary hover:underline"
        >
          Edit
        </button>
        <button type="button" onClick={onDelete} className="rounded px-1 py-1.5 font-medium text-danger hover:underline">
          Delete
        </button>
      </div>
    </>
  );
}

/** With a `videoRef`, new notes remember the moment of the video they were written at. */
export default function LessonNotes({ courseId, lessonId, notes, videoRef, onChange }) {
  const toast = useToast();
  const [noteToDelete, setNoteToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);

  const createNote = async (Content) => {
    const VideoTimestamp = videoRef ? Math.floor(videoRef.current?.currentTime ?? 0) : null;
    await lessonsAPI.createNote(courseId, lessonId, { Content, VideoTimestamp });
    onChange();
  };

  const updateNote = async (note, Content) => {
    await lessonsAPI.updateNote(courseId, lessonId, note.NoteID, { Content });
    onChange();
  };

  const deleteNote = async () => {
    setIsDeleting(true);
    try {
      await lessonsAPI.deleteNote(courseId, lessonId, noteToDelete.NoteID);
      onChange();
    } catch (error) {
      toast.error(getErrorMessage(error, 'Could not delete the note.'));
    } finally {
      setIsDeleting(false);
      setNoteToDelete(null);
    }
  };

  const seek = (seconds) => {
    if (!videoRef.current) return;
    videoRef.current.currentTime = seconds;
    videoRef.current.scrollIntoView({ block: 'center' });
  };

  return (
    <Card>
      <CardTitle className="mb-3">My notes</CardTitle>
      <NoteForm label="New note" submitLabel="Add note" onSave={createNote} />
      {notes.length > 0 ? (
        <ul className="mt-6 divide-y divide-border border-t border-border">
          {notes.map((note) => (
            <li key={note.NoteID} className="py-4">
              <Note
                note={note}
                onSeek={videoRef && seek}
                onSave={(content) => updateNote(note, content)}
                onDelete={() => setNoteToDelete(note)}
              />
            </li>
          ))}
        </ul>
      ) : (
        <p className="mt-4 text-sm text-text-muted">Only you can see the notes you add here.</p>
      )}
      <ConfirmDialog
        isOpen={noteToDelete !== null}
        title="Delete note?"
        message="This note will be removed permanently."
        confirmLabel="Delete note"
        onConfirm={deleteNote}
        onClose={() => setNoteToDelete(null)}
        loading={isDeleting}
      />
    </Card>
  );
}

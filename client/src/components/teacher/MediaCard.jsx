import { useState } from 'react';
import { fileUrl } from '../../api/http';
import { formatDate } from '../../utils/format';
import { parseYouTubeId, youTubeThumbnailUrl } from '../../utils/youtube';
import Badge from '../ui/Badge';
import Button from '../ui/Button';
import Icon from '../ui/Icon';

const SOURCE_ICONS = { 'YouTube link': 'play', 'Uploaded video': 'video', Document: 'file', 'Other link': 'link' };

function MediaImage({ item }) {
  const [failed, setFailed] = useState(false);
  const videoId = item.Source === 'YouTube link' && parseYouTubeId(item.URL);

  return (
    <>
      {videoId && !failed && (
        <img
          src={youTubeThumbnailUrl(videoId)}
          alt=""
          loading="lazy"
          onError={() => setFailed(true)}
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <span className="neon-border relative rounded-full bg-surface-card p-4 text-link">
        <Icon name={SOURCE_ICONS[item.Source]} className="h-7 w-7" />
      </span>
    </>
  );
}

/** `item` is a lesson video or link, or a document, from teacherAPI.getMedia(). */
export default function MediaCard({ item, opening, onEdit, onDelete }) {
  const name = item.FileName ?? item.LessonTitle;

  return (
    <article className="glass hover-lift flex h-full flex-col overflow-hidden rounded-xl">
      <a
        href={fileUrl(item.URL)}
        target="_blank"
        rel="noreferrer"
        aria-label={`Open ${name} in a new tab`}
        className="relative flex aspect-video items-center justify-center overflow-hidden bg-linear-to-br from-primary-dark via-primary to-chart-2 focus-visible:-outline-offset-4"
      >
        <MediaImage key={item.URL} item={item} />
      </a>
      <div className="flex flex-1 flex-col p-4 sm:p-5">
        <div className="mb-2 flex flex-wrap gap-2">
          <Badge size="sm" variant="primary">
            {item.Source}
          </Badge>
          {item.HiddenBy && (
            <Badge size="sm" variant="warning">
              {item.HiddenBy === 'Admin' ? 'Hidden by an admin' : 'Hidden'}
            </Badge>
          )}
        </div>
        <h2 className="break-words text-lg font-semibold text-text-dark">{name}</h2>
        <p className="mt-1 break-words text-sm text-text-muted">
          {item.CourseTitle}, {item.Kind === 'document' ? item.LessonTitle : item.SectionTitle}
        </p>
        <p className="text-sm text-text-muted">Added {formatDate(item.CreatedAt)}</p>
        <div className="mt-auto flex flex-wrap gap-2 pt-4">
          <Button variant="outline" size="sm" icon="edit" loading={opening} aria-label={`Edit ${name}`} onClick={onEdit}>
            Edit
          </Button>
          <Button variant="danger" size="sm" icon="trash" aria-label={`Delete ${name}`} onClick={onDelete}>
            Delete
          </Button>
        </div>
      </div>
    </article>
  );
}

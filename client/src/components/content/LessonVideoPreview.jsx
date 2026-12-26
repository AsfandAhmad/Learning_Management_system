import { useEffect, useRef } from 'react';
import Icon from '../ui/Icon';
import YouTubePreview from './YouTubePreview';

function FilePreview({ file, onDuration }) {
  const video = useRef(null);

  useEffect(() => {
    const url = URL.createObjectURL(file);
    video.current.src = url;
    return () => URL.revokeObjectURL(url);
  }, [file]);

  return (
    <video
      ref={video}
      controls
      playsInline
      preload="metadata"
      aria-label={`Preview of ${file.name}`}
      onLoadedMetadata={({ target }) => onDuration(target.duration)}
      className="aspect-video w-full rounded-xl border border-border bg-black"
    />
  );
}

const PLACEHOLDERS = {
  youtube: 'Paste a YouTube link and press "Check link" to see the video here.',
  upload: 'Choose a video file to see it here.',
  none: 'This lesson has no video.',
};

/** `onDuration(seconds)` runs when the length of a chosen file is known. */
export default function LessonVideoPreview({ source, videoId, file, onDuration }) {
  if (source === 'youtube' && videoId) return <YouTubePreview videoId={videoId} />;
  if (source === 'upload' && file) return <FilePreview file={file} onDuration={onDuration} />;

  return (
    <div className="flex aspect-video flex-col items-center justify-center gap-3 rounded-xl border border-border bg-surface-input p-4 text-center">
      <span className="rounded-full bg-primary-light p-4 text-link">
        <Icon name={source === 'none' ? 'file' : 'play'} className="h-8 w-8" />
      </span>
      <p className="max-w-xs text-sm text-text-muted">{PLACEHOLDERS[source]}</p>
    </div>
  );
}

import Icon from '../ui/Icon';

function OpenLink({ url, children }) {
  return (
    <a
      href={url}
      target="_blank"
      rel="noreferrer"
      className="inline-flex items-center gap-2 rounded text-sm font-medium text-primary hover:underline"
    >
      <Icon name="external" className="h-4 w-4 shrink-0" />
      {children}
      <span className="sr-only">(opens in a new tab)</span>
    </a>
  );
}

function VideoPlayer({ url, title, player, resumeAt }) {
  const resume = ({ target }) => {
    if (resumeAt > 0 && resumeAt < target.duration - 5) target.currentTime = resumeAt;
  };

  return (
    <video
      ref={player.videoRef}
      src={url}
      controls
      playsInline
      preload="metadata"
      aria-label={title}
      onLoadedMetadata={resume}
      onTimeUpdate={({ target }) => player.setPosition(target.currentTime)}
      onEnded={() => player.setPosition(0)}
      className="neon-border max-h-[70vh] w-full rounded-xl bg-black"
    />
  );
}

/** `player` comes from useLessonTracking; `resumeAt` is where the student stopped, in seconds. */
export default function LessonMedia({ media, title, player, resumeAt }) {
  const { kind, url, embedUrl } = media;

  if (kind === 'video') return <VideoPlayer url={url} title={title} player={player} resumeAt={resumeAt} />;

  if (kind === 'embed') {
    return (
      <div className="space-y-2">
        <iframe
          src={embedUrl}
          title={`Video: ${title}`}
          allow="accelerometer; clipboard-write; encrypted-media; gyroscope; picture-in-picture; fullscreen"
          // YouTube refuses to play in a page that hides where the request comes from.
          referrerPolicy="strict-origin-when-cross-origin"
          className="neon-border aspect-video w-full rounded-xl bg-black"
        />
        <OpenLink url={url}>Open the video in a new tab</OpenLink>
      </div>
    );
  }

  if (kind === 'pdf') {
    return (
      <div className="space-y-2">
        <iframe
          src={url}
          title={`Document: ${title}`}
          className="neon-border h-[70vh] w-full rounded-xl bg-surface-card"
        />
        <OpenLink url={url}>Open the document in a new tab</OpenLink>
      </div>
    );
  }

  return (
    <div className="glass rounded-xl p-4 sm:p-6">
      <OpenLink url={url}>Open the lesson resource</OpenLink>
    </div>
  );
}

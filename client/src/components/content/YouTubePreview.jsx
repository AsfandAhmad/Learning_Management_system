import { youTubeEmbedUrl } from '../../utils/youtube';

export default function YouTubePreview({ videoId }) {
  return (
    <figure>
      <iframe
        key={videoId}
        src={youTubeEmbedUrl(videoId)}
        title="YouTube video preview"
        // YouTube refuses to play a video that does not say which site embeds it.
        referrerPolicy="strict-origin-when-cross-origin"
        allow="accelerometer; encrypted-media; gyroscope; picture-in-picture; fullscreen"
        className="aspect-video w-full rounded-xl border border-border bg-black"
      />
      <figcaption className="mt-2 text-sm text-text-muted">
        Press play to test it. If it does not play here, students cannot watch it either.
      </figcaption>
    </figure>
  );
}

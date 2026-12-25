import { fileUrl } from '../../api/http';

const VIDEO_FILE = /\.(mp4|m4v|webm|ogv|ogg|mov)$/i;
const YOUTUBE_ID = /(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|embed\/|shorts\/|live\/)|youtu\.be\/)([\w-]{6,})/i;
const VIMEO_ID = /vimeo\.com\/(?:video\/)?(\d+)/i;
const DRIVE_ID = /drive\.google\.com\/file\/d\/([\w-]+)/i;

function toEmbedUrl(url) {
  const youtube = url.match(YOUTUBE_ID);
  if (youtube) return `https://www.youtube.com/embed/${youtube[1]}`;
  const vimeo = url.match(VIMEO_ID);
  if (vimeo) return `https://player.vimeo.com/video/${vimeo[1]}`;
  const drive = url.match(DRIVE_ID);
  if (drive) return `https://drive.google.com/file/d/${drive[1]}/preview`;
  return url.includes('/embed/') ? url : null;
}

function classify(storedUrl, contentType) {
  const url = fileUrl(storedUrl);
  const path = url.split(/[?#]/)[0];
  if (VIDEO_FILE.test(path)) return { kind: 'video', url };
  if (/\.pdf$/i.test(path)) return { kind: 'pdf', url };

  const embedUrl = toEmbedUrl(url);
  if (embedUrl) return { kind: 'embed', url, embedUrl };
  // Most sites refuse to be framed, so anything unrecognised is offered as a link.
  return { kind: contentType === 'PDF' ? 'pdf' : 'link', url };
}

/** What to show for a lesson. Uploads store the same file in both columns. */
export function getLessonMedia({ VideoURL, ContentURL, ContentType }) {
  return [...new Set([VideoURL, ContentURL])].filter(Boolean).map((url) => classify(url, ContentType));
}

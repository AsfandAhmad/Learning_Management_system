const HOSTS = /^((www|m|music)\.)?youtube\.com$|^(www\.)?youtube-nocookie\.com$/;
const VIDEO_ID = /^[\w-]{11}$/;

function readVideoId({ hostname, pathname, searchParams }) {
  if (hostname === 'youtu.be') return pathname.slice(1).replace(/\/$/, '');
  if (!HOSTS.test(hostname)) return null;
  if (/^\/watch\/?$/.test(pathname)) return searchParams.get('v');
  return /^\/(?:embed|shorts|live|v)\/([^/]+)\/?$/.exec(pathname)?.[1];
}

function toUrl(text) {
  try {
    return new URL(text);
  } catch {
    return null;
  }
}

/** The video id in a YouTube link, or null. Accepts the same links as server/src/utils/youtube.js. */
export function parseYouTubeId(link) {
  const text = (link ?? '').trim();
  const url = /[\s\\]/.test(text) ? null : toUrl(text);
  if (url?.protocol !== 'https:' || url.port || url.username || url.password) return null;
  const id = readVideoId(url);
  return VIDEO_ID.test(id ?? '') ? id : null;
}

/** True for any address on YouTube, including ones that are not a video. */
export const isYouTubeAddress = (link) =>
  /^(https?:\/\/)?([\w-]+\.)*(youtube(-nocookie)?\.com|youtu\.be)(\/|$)/i.test(link.trim());

export const youTubeEmbedUrl = (id) => `https://www.youtube-nocookie.com/embed/${id}`;

export const youTubeThumbnailUrl = (id) => `https://i.ytimg.com/vi/${id}/mqdefault.jpg`;

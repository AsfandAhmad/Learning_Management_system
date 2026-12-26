import { badRequest } from "./validate.js";

const HOSTS = /^((www|m|music)\.)?youtube\.com$|^(www\.)?youtube-nocookie\.com$/;
const VIDEO_ID = /^[\w-]{11}$/;

const readVideoId = ({ hostname, pathname, searchParams }) => {
  if (hostname === "youtu.be") return pathname.slice(1).replace(/\/$/, "");
  if (!HOSTS.test(hostname)) return null;
  if (/^\/watch\/?$/.test(pathname)) return searchParams.get("v");
  return /^\/(?:embed|shorts|live|v)\/([^/]+)\/?$/.exec(pathname)?.[1];
};

const parseVideoId = (value) => {
  if (typeof value !== "string" || value.length > 2000) return null;
  const link = value.trim();
  // The URL parser silently drops tabs and newlines and turns "\" into "/", so those are refused first.
  if (/[\s\\]/.test(link) || !URL.canParse(link)) return null;
  const url = new URL(link);
  if (url.protocol !== "https:" || url.port || url.username || url.password) return null;
  const id = readVideoId(url);
  return VIDEO_ID.test(id || "") ? id : null;
};

// Accepts any form of a YouTube video link and returns the one form that is stored.
export const parseYouTubeUrl = (value) => {
  if (value === undefined) return undefined;
  const id = parseVideoId(value);
  if (!id) throw badRequest("Enter a valid YouTube link");
  return `https://www.youtube.com/watch?v=${id}`;
};

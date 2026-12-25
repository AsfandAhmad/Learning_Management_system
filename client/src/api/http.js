import axios from 'axios';

export const TOKEN_KEY = 'token';
export const SESSION_EXPIRED_EVENT = 'session-expired';

function normalizeApiBaseUrl(input) {
  if (!input) return null;

  let value = input.trim();
  if (!/^https?:\/\//i.test(value)) {
    value = `https://${value}`;
  }

  const url = new URL(value);
  const pathname = url.pathname.replace(/\/+$/, '');
  url.pathname = pathname.endsWith('/api') ? pathname : `${pathname}/api`;

  return url.toString().replace(/\/+$/, '');
}

const baseURL = normalizeApiBaseUrl(import.meta.env.VITE_API_URL) || '/api';
const fileOrigin = baseURL.replace(/\/api$/, '');

if (import.meta.env.PROD && !import.meta.env.VITE_API_URL) {
  console.warn('VITE_API_URL is not set in production. API calls will use /api and may fail without a rewrite.');
}

// No default Content-Type: axios picks JSON for objects and multipart (with its boundary) for FormData.
const http = axios.create({ baseURL });

http.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// A 401 from these means the submitted password was wrong, not that the session ended.
const isCredentialCheck = (url = '') => /\/(login|password)$/.test(url);

http.interceptors.response.use(
  (response) => response,
  (error) => {
    const { config, response } = error;
    const token = localStorage.getItem(TOKEN_KEY);
    // Ignore late responses to requests that were sent with a previous session's token.
    const sentWithCurrentToken = token && config?.headers?.Authorization === `Bearer ${token}`;

    if (response?.status === 401 && sentWithCurrentToken && !isCredentialCheck(config.url)) {
      window.dispatchEvent(new Event(SESSION_EXPIRED_EVENT));
    }
    return Promise.reject(error);
  }
);

/** Turns a stored file path into a URL the browser can load. */
export function fileUrl(path) {
  if (!path) return '';
  if (/^(https?:)?\/\//i.test(path)) return path;
  if (/^\/?uploads\//.test(path)) return `${fileOrigin}/${path.replace(/^\//, '')}`;
  return path;
}

export function getErrorMessage(err, fallback = 'Something went wrong. Please try again.') {
  if (err?.response) return err.response.data?.message || fallback;
  if (err?.request) return 'Could not reach the server. Check your connection and try again.';
  return fallback;
}

/** Saves the body of a `responseType: 'blob'` response as a file. */
export function saveFile(response, fileName) {
  const url = URL.createObjectURL(response.data);
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  // Revoking synchronously can cancel the download in some browsers.
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export default http;

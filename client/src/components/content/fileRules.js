const MB = 1024 * 1024;

// The same types and sizes as server/src/utils/fileUpload.js.
export const VIDEO_FILES = {
  extensions: ['.mp4', '.m4v', '.webm', '.ogv', '.ogg', '.mov'],
  maxSizeMb: 500,
  hint: 'MP4, WebM, OGG or MOV, up to 500 MB',
};

export const DOCUMENT_FILES = {
  extensions: [
    '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx', '.zip', '.txt', '.md', '.jpg', '.jpeg', '.png', '.webp',
  ],
  maxSizeMb: 100,
  hint: 'PDF, Office, text, ZIP or image files, up to 100 MB each',
};

/** A message about the first file that cannot be uploaded, or ''. */
export function findFileProblem(files, { extensions, maxSizeMb }) {
  for (const { name, size } of files) {
    const dot = name.lastIndexOf('.');
    if (dot < 0 || !extensions.includes(name.slice(dot).toLowerCase())) return `${name}: this file type is not accepted`;
    if (size > maxSizeMb * MB) return `${name}: the file is larger than ${maxSizeMb} MB`;
  }
  return '';
}

export function formatFileSize(bytes) {
  return bytes < MB ? `${Math.max(1, Math.round(bytes / 1024))} KB` : `${(bytes / MB).toFixed(1)} MB`;
}

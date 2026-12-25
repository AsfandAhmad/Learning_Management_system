import { useState } from 'react';
import { fileUrl } from '../api/http';
import Icon from './ui/Icon';

/** Decorative: the course title is always printed beside it. */
export default function CourseThumbnail({ url, className = 'aspect-video w-full' }) {
  const [failedUrl, setFailedUrl] = useState(null);

  if (!url || failedUrl === url) {
    return (
      <div className={`flex items-center justify-center rounded-lg bg-primary-light text-primary ${className}`}>
        <Icon name="book" className="h-10 w-10" />
      </div>
    );
  }
  return (
    <img
      src={fileUrl(url)}
      alt=""
      loading="lazy"
      onError={() => setFailedUrl(url)}
      className={`rounded-lg object-cover ${className}`}
    />
  );
}

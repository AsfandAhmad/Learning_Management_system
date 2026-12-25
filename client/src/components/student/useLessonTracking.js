import { useEffect, useRef } from 'react';
import { lessonsAPI } from '../../api/services';

const SAVE_INTERVAL = 60 * 1000;

/**
 * Records that the lesson was opened, how long it stayed visible, and the video position.
 * Returns the `player` handle LessonMedia needs.
 */
export default function useLessonTracking(courseId, lessonId) {
  const videoRef = useRef(null);
  const position = useRef(null);

  useEffect(() => {
    let visibleSince = document.hidden ? null : Date.now();
    let savedPosition = null;

    // Losing a few seconds of tracking is not worth interrupting the student for.
    const save = (progress) => lessonsAPI.updateProgress(courseId, lessonId, progress).catch(() => {});

    const flush = () => {
      const seconds = visibleSince === null ? 0 : Math.round((Date.now() - visibleSince) / 1000);
      visibleSince = document.hidden ? null : Date.now();
      const moved = position.current !== savedPosition;
      if (seconds === 0 && !moved) return;

      // The server adds TimeSpent to its total and keeps any field that is left out.
      save({ TimeSpent: seconds, ...(moved && { LastPosition: position.current }) });
      savedPosition = position.current;
    };

    save({});
    const timer = setInterval(flush, SAVE_INTERVAL);
    document.addEventListener('visibilitychange', flush);
    return () => {
      clearInterval(timer);
      document.removeEventListener('visibilitychange', flush);
      flush();
    };
  }, [courseId, lessonId]);

  return {
    videoRef,
    setPosition: (seconds) => {
      position.current = Math.floor(seconds);
    },
  };
}

import { usePageVisible, usePrefersReducedMotion } from '../../hooks/useMotion';

/** Value for `data-motion`, which art.css uses to stop or pause every animation inside the element. */
export default function useArtMotion() {
  const reducedMotion = usePrefersReducedMotion();
  const visible = usePageVisible();
  if (reducedMotion) return 'off';
  return visible ? 'on' : 'paused';
}

import { useLayoutEffect, useRef } from 'react';
import { usePrefersReducedMotion } from '../../hooks/useMotion';

/**
 * Fades its content in when it is scrolled into view. Content that is already on screen, or that
 * cannot be observed, is never hidden. `delay` in ms staggers neighbours.
 */
export default function Reveal({ as = 'div', delay = 0, className = '', children, ...props }) {
  const Element = as;
  const ref = useRef(null);
  const reducedMotion = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const element = ref.current;
    const isBelowScreen = element.getBoundingClientRect().top > window.innerHeight;
    if (reducedMotion || !isBelowScreen || !('IntersectionObserver' in window)) return undefined;

    element.classList.add('reveal');
    const observer = new IntersectionObserver(
      ([entry]) => {
        // An element that was jumped past is above the screen, not in it.
        if (!entry.isIntersecting && entry.boundingClientRect.top > 0) return;
        element.classList.add('reveal-shown');
        observer.disconnect();
      },
      { rootMargin: '0px 0px -8% 0px' }
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      element.classList.remove('reveal', 'reveal-shown');
    };
  }, [reducedMotion]);

  return (
    <Element
      ref={ref}
      className={className}
      style={delay ? { transitionDelay: `${delay}ms` } : undefined}
      {...props}
    >
      {children}
    </Element>
  );
}

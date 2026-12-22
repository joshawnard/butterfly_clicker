import { useEffect, useRef } from 'react';

/**
 * Keeps a CSS variable on the page root equal to an element's height, for
 * things that stick underneath it. The height changes with the text size.
 */
export const useHeightVar = <T extends HTMLElement>(name: string) => {
  const ref = useRef<T>(null);
  useEffect(() => {
    const el = ref.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() =>
      document.documentElement.style.setProperty(
        name,
        `${el.getBoundingClientRect().height}px`
      )
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [name]);
  return ref;
};

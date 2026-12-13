import { useEffect, useState, type DependencyList, type RefObject } from 'react';

/**
 * Höchster `data-index` + 1 der Elemente unter `rootRef`, die mindestens zur Hälfte sichtbar sind (design.md D13).
 * Gemeinsame Sichtbarkeitslogik für Chat (gelesen) und Pinnwand (gesehen, D18). Ohne IntersectionObserver (ältere
 * Browser, Tests) gilt alles Gerenderte als sichtbar: `Infinity`. `scrollRoot`: true = `rootRef` ist der
 * Scroll-Container, false = Sichtbarkeit im Viewport (Clipping durch Fenster wird mitgerechnet).
 */
export function useVisibleUpTo(rootRef: RefObject<HTMLElement | null>, selector: string, deps: DependencyList, scrollRoot = true): number {
  const [upTo, setUpTo] = useState(() => (typeof IntersectionObserver === 'undefined' ? Infinity : 0));
  useEffect(() => {
    const root = rootRef.current;
    if (!root || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = Number((e.target as HTMLElement).dataset.index);
          if (e.isIntersecting && e.intersectionRatio >= 0.5) seen.add(i);
          else seen.delete(i);
        }
        setUpTo(seen.size ? Math.max(...seen) + 1 : 0);
      },
      { root: scrollRoot ? root : null, threshold: 0.5 },
    );
    root.querySelectorAll(selector).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, deps);
  return upTo;
}

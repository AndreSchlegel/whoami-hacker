import { useEffect, useState, type DependencyList, type RefObject } from 'react';

/**
 * Höchster `data-index` + 1 der Elemente unter `rootRef`, die als gesehen gelten (design.md D13, siehe `isSeen`).
 * Gemeinsame Sichtbarkeitslogik für Chat (gelesen) und Pinnwand (gesehen, D18). Ohne IntersectionObserver (ältere
 * Browser, Tests) gilt alles Gerenderte als sichtbar: `Infinity`. `scrollRoot`: true = `rootRef` ist der
 * Scroll-Container, false = Sichtbarkeit im Viewport (Clipping durch Fenster wird mitgerechnet).
 */
/** Feine Schwellen, damit auch sehr hohe Elemente (Verhältnis bleibt unter 0,5) Meldungen auslösen. */
const THRESHOLDS = Array.from({ length: 21 }, (_, i) => i / 20);

/**
 * Gesehen: mindestens zur Hälfte sichtbar, oder – bei Elementen, die höher sind als der halbe sichtbare Bereich
 * (z. B. eine Karte „Kurz erklärt“ bei Schrift „Sehr groß“) – der sichtbare Teil füllt mindestens die Hälfte des
 * Bereichs. Sonst bliebe so ein Element trotz Lesen für immer ungelesen.
 */
export function isSeen(e: Pick<IntersectionObserverEntry, 'isIntersecting' | 'intersectionRatio'> & Partial<Pick<IntersectionObserverEntry, 'intersectionRect' | 'rootBounds'>>): boolean {
  if (!e.isIntersecting) return false;
  if (e.intersectionRatio >= 0.5) return true;
  const rootH = e.rootBounds?.height ?? (typeof window !== 'undefined' ? window.innerHeight : 0);
  return !!e.intersectionRect && rootH > 0 && e.intersectionRect.height >= rootH / 2;
}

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
          if (isSeen(e)) seen.add(i);
          else seen.delete(i);
        }
        setUpTo(seen.size ? Math.max(...seen) + 1 : 0);
      },
      { root: scrollRoot ? root : null, threshold: THRESHOLDS },
    );
    root.querySelectorAll(selector).forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, deps);
  return upTo;
}

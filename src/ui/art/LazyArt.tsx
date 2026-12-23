import { useEffect, useState, type ReactNode } from 'react';

type Pictures = typeof import('./pictures');

let loaded: Pictures | null = null;
let pending: Promise<Pictures | null> | null = null;

/** Lädt den Bilder-Chunk einmal für alle. Scheitert es, kommt `null`, und der nächste Aufruf versucht es neu. */
export function loadPictures(): Promise<Pictures | null> {
  pending ??= import('./pictures').then(
    (m) => (loaded = m),
    () => {
      pending = null;
      return null;
    },
  );
  return pending;
}

/** Zeichnet ein nachgeladenes Bild. Bis dahin bleibt die Stelle leer; den Platz hält das umgebende Element frei. */
export function LazyArt({ children }: { children: (pictures: Pictures) => ReactNode }) {
  const [mod, setMod] = useState<Pictures | null>(loaded);
  useEffect(() => {
    if (mod) return;
    let alive = true;
    void loadPictures().then((m) => alive && m && setMod(m));
    return () => {
      alive = false;
    };
  }, [mod]);
  return mod ? children(mod) : null;
}

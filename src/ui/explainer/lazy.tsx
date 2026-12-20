import { useEffect, useState } from 'react';
import type { ScenePicture, VideoDef } from '../../content/de/videos';
import { ui } from '../../logic/text';
import { STAGE_H, STAGE_W } from './stage';

type Chunk = typeof import('./chunk');

let chunk: Chunk | null = null;
let pending: Promise<Chunk> | null = null;

/**
 * Lädt Player und Szenen als eigenen Chunk (dynamischer `import()`, gleicher Host). Mehrfache Aufrufe teilen sich eine
 * Anfrage; danach steht der Chunk sofort bereit.
 */
export function loadExplainer(): Promise<Chunk> {
  pending ??= import('./chunk').then((m) => (chunk = m));
  return pending;
}

/**
 * Der geladene Chunk für diese Komponente. Bewusst über Zustand statt `React.lazy`: Ist der Chunk schon da, zeichnet
 * die Komponente sofort (ohne Suspense-Zwischenbild), und ein einmal gezeigter Player wird nie neu aufgebaut, sein
 * Taktgeber behält also Zeit und Szene.
 */
function useChunk(): Chunk | null {
  const [mod, setMod] = useState(chunk);
  useEffect(() => {
    if (mod) return;
    let alive = true;
    void loadExplainer().then((m) => alive && setMod(m));
    return () => {
      alive = false;
    };
  }, [mod]);
  return mod;
}

type PlayerProps = { video: VideoDef; focusPlay?: boolean; active?: boolean };

/** Player der Erklärvideos, nachgeladen; bis dahin ein kurzer Hinweis an seiner Stelle. */
export function VideoPlayer(props: PlayerProps) {
  const mod = useChunk();
  if (!mod) return <p className="video-loading muted">{ui('video.loading')}</p>;
  return <mod.Player {...props} />;
}

/** Ruhiges Endbild einer Szene (Einführungskarten, Task 9.1), nachgeladen; bis dahin ein leerer Rahmen gleicher Größe. */
export function StillPicture({ picture, className }: { picture: ScenePicture; className: string }) {
  const mod = useChunk();
  return (
    <svg className={className} viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false">
      {mod && <mod.Picture picture={picture} progress={1} />}
    </svg>
  );
}

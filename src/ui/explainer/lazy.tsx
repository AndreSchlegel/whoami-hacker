import { useEffect, useState } from 'react';
import type { ScenePicture, VideoDef } from '../../content/de/videos';
import { ui } from '../../logic/text';
import { STAGE_H, STAGE_W } from './stage';
import { Transcript } from './Transcript';

type Chunk = typeof import('./chunk');

let chunk: Chunk | null = null;
let pending: Promise<Chunk | null> | null = null;

/** So lange bleibt der Platz des Players still, bevor „Video wird geladen …“ erscheint (kein Flackern bei schnellem Laden). */
export const LOADING_HINT_MS = 300;

/**
 * Lädt Player und Szenen als eigenen Chunk (dynamischer `import()`, gleicher Host). Mehrfache Aufrufe teilen sich eine
 * Anfrage; danach steht der Chunk sofort bereit. Scheitert das Laden (etwa nach einem neuen Deploy, wenn der alte
 * Chunk fehlt), liefert das Versprechen `null` statt einer Ablehnung, und der nächste Aufruf versucht es neu.
 */
export function loadExplainer(): Promise<Chunk | null> {
  pending ??= import('./chunk').then(
    (m) => (chunk = m),
    () => {
      pending = null;
      return null;
    },
  );
  return pending;
}

type ChunkState = { mod: Chunk | null; failed: boolean };

/**
 * Der geladene Chunk für diese Komponente. Bewusst über Zustand statt `React.lazy`: Ist der Chunk schon da, zeichnet
 * die Komponente sofort (ohne Suspense-Zwischenbild), und ein einmal gezeigter Player wird nie neu aufgebaut, sein
 * Taktgeber behält also Zeit und Szene.
 */
function useChunk(): ChunkState {
  const [st, setSt] = useState<ChunkState>({ mod: chunk, failed: false });
  useEffect(() => {
    if (st.mod || st.failed) return;
    let alive = true;
    void loadExplainer().then((m) => alive && setSt(m ? { mod: m, failed: false } : { mod: null, failed: true }));
    return () => {
      alive = false;
    };
  }, [st]);
  return st;
}

/** Wahr, sobald `ms` vergangen sind (für den verzögerten Ladehinweis). */
function useAfter(ms: number): boolean {
  const [done, setDone] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setDone(true), ms);
    return () => clearTimeout(id);
  }, [ms]);
  return done;
}

type PlayerProps = { video: VideoDef; focusPlay?: boolean; active?: boolean };

/**
 * Player der Erklärvideos, nachgeladen. Bis dahin steht an seiner Stelle nach kurzer Zeit „Video wird geladen …“;
 * scheitert das Laden, ein Hinweis zum Neuladen und die Textfassung des Videos.
 */
export function VideoPlayer(props: PlayerProps) {
  const { mod, failed } = useChunk();
  const slow = useAfter(LOADING_HINT_MS);
  if (mod) return <mod.Player {...props} />;
  if (failed)
    return (
      <div className="video-failed">
        <p role="status">{ui('video.loadFailed')}</p>
        <Transcript video={props.video} open />
      </div>
    );
  return <p className="video-loading muted">{slow ? ui('video.loading') : ''}</p>;
}

/**
 * Ruhiges Endbild einer Szene (Einführungskarten, Task 9.1), nachgeladen; bis dahin ein leerer Rahmen gleicher Größe.
 * Scheitert das Laden, zeigt die Karte kein Bild. `viewBox` wählt einen Ausschnitt der Bühne (Kopfbilder).
 */
export function StillPicture({ picture, className, viewBox = `0 0 ${STAGE_W} ${STAGE_H}` }: { picture: ScenePicture; className: string; viewBox?: string }) {
  const { mod, failed } = useChunk();
  if (failed) return null;
  return (
    <svg className={className} viewBox={viewBox} aria-hidden="true" focusable="false">
      {mod && <mod.Picture picture={picture} progress={1} />}
    </svg>
  );
}

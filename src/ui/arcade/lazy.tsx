import { useEffect, useState } from 'react';
import { ui } from '../../logic/text';
import type { ArcadeGameProps, ArcadeReplayProps } from './props';

type Chunk = typeof import('./chunk');

let chunk: Chunk | null = null;
let pending: Promise<Chunk | null> | null = null;

/** So lange bleibt der Platz still, bevor „Spiel wird geladen …“ erscheint. */
export const LOADING_HINT_MS = 300;

/**
 * Lädt das Spielfeld als eigenen Chunk (Muster `ui/explainer/lazy.tsx`). Mehrfache Aufrufe teilen sich eine Anfrage;
 * ein Fehler liefert `null`, und der nächste Aufruf versucht es neu.
 */
export function loadArcade(): Promise<Chunk | null> {
  pending ??= import('./chunk').then(
    (m) => (chunk = m),
    () => {
      pending = null;
      return null;
    },
  );
  return pending;
}

/** Der geladene Chunk; ist er schon da, zeichnet das Spiel sofort. */
function useChunk() {
  const [st, setSt] = useState<{ mod: Chunk | null; failed: boolean }>({ mod: chunk, failed: false });
  useEffect(() => {
    if (st.mod || st.failed) return;
    let alive = true;
    void loadArcade().then((m) => alive && setSt({ mod: m, failed: !m }));
    return () => {
      alive = false;
    };
  }, [st]);
  return st;
}

function Waiting({ failed, level }: { failed: boolean; level: string }) {
  const [slow, setSlow] = useState(false);
  useEffect(() => {
    const id = setTimeout(() => setSlow(true), LOADING_HINT_MS);
    return () => clearTimeout(id);
  }, []);
  if (failed)
    return (
      <div className="dk-failed">
        <p role="status">{ui('arcade.loadFailed')}</p>
        <button type="button" className="btn" onClick={() => window.location.reload()}>
          {ui('arcade.reload')}
        </button>
      </div>
    );
  return <p className={`dk-waiting dk-${level} muted`}>{slow ? ui('arcade.loading') : ''}</p>;
}

/** Spielbares Feld, nachgeladen. */
export function ArcadeGame(props: ArcadeGameProps) {
  const { mod, failed } = useChunk();
  return mod ? <mod.ArcadeGame {...props} /> : <Waiting failed={failed} level={props.level.id} />;
}

/** Feld zum Zusehen, nachgeladen. */
export function ArcadeReplay(props: ArcadeReplayProps) {
  const { mod, failed } = useChunk();
  return mod ? <mod.ArcadeReplay {...props} /> : <Waiting failed={failed} level={props.level.id} />;
}

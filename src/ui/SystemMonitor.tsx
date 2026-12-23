import { useEffect, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { ui } from '../logic/text';
import { HOSTS } from '../content/de/agpc';
import { cpuLoad } from '../logic/processes';
import { Svg } from './AppIcon';
import { useReducedMotion } from './backgroundStatus';

/** Ab dieser Last gilt der Lüfter als laut. */
const LOUD = 50;
/** So viele Werbefenster gehen von allein auf; Anklicken macht mehr daraus, nie mehr als `POPUP_MAX`. */
const POPUP_START = 3;
const POPUP_MAX = 5;
/** Dauer des Moments nach `kill`: Die Last fällt sichtbar, die Werbefenster klappen nacheinander zu. */
const CALM_MS = 1600;

const LineIcon = ({ d }: { d: string }) => (
  <Svg className="app-icon app-icon--ui">
    <path d={d} fill="none" stroke="currentColor" strokeWidth={2} strokeLinejoin="round" />
  </Svg>
);

/** Angezeigte Last: springt beim ersten Bild auf den Wert und läuft bei jeder Änderung weich dorthin. */
function useSinking(load: number, motion: boolean): number {
  const [shown, setShown] = useState(load);
  const from = useRef(load);
  useEffect(() => {
    if (from.current === load) return;
    const start = from.current;
    from.current = load;
    if (!motion) return setShown(load);
    const t0 = performance.now();
    let raf = 0;
    const step = (t: number) => {
      const k = Math.min(1, (t - t0) / CALM_MS);
      setShown(Math.round(start + (load - start) * k));
      if (k < 1) raf = requestAnimationFrame(step);
    };
    raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [load, motion]);
  return motion ? shown : load;
}

/**
 * Systemanzeige des verbundenen Rechners (fake-desktop), immer sichtbar im Fenster „Fernwartung“: CPU in Prozent und
 * Lüfter als Text, zusätzlich zur Farbe. Solange der getarnte Prozess läuft, gehen „Gratis-Skins!“-Fenster auf; wer
 * darauf klickt, bekommt mehr davon. Nach `kill` fällt die Last, und zwei Zeilen zeigen, was bleibt: Der Prozess ist
 * beendet, seine Datei liegt noch da. Bewegung nur mit Effekten, kein Ton (O5).
 */
export function SystemMonitor() {
  const { state } = useGame();
  const remote = state.remote;
  const host = remote ? HOSTS[remote.host] : undefined;
  const load = remote && host ? cpuLoad(host, remote.killed) : 0;
  const loud = load >= LOUD;
  const motion = !useReducedMotion() && state.settings.effects;
  const shown = useSinking(load, motion);
  const [popups, setPopups] = useState(() => Array.from({ length: POPUP_START }, (_, i) => i));
  const nextId = useRef(POPUP_START);
  // Das angeklickte Fenster verschwindet: Der Fokus geht auf das neueste, sonst fiele er aus der Leiste.
  const lastPopup = useRef<HTMLButtonElement>(null);
  const clicks = useRef(0);
  useEffect(() => {
    if (clicks.current > 0) lastPopup.current?.focus();
  }, [popups]);
  const [clicked, setClicked] = useState(false);
  // Gerade beendet: Die Werbefenster klappen noch zu.
  const wasLoud = useRef(loud);
  const [closing, setClosing] = useState(false);
  useEffect(() => {
    const calmed = wasLoud.current && !loud;
    wasLoud.current = loud;
    if (!motion) return setClosing(false);
    if (!calmed) return;
    setClosing(true);
    const id = setTimeout(() => setClosing(false), CALM_MS);
    return () => clearTimeout(id);
  }, [loud, motion]);

  // Ein Smartphone hat keinen Lüfter und hier keine Prozesse: Dort gibt es nichts anzuzeigen.
  if (!remote || !host || host.processes.length === 0) return null;
  const stopped = host.processes.filter((p) => p.kind === 'target' && remote.killed.includes(p.id));
  const click = (id: number) => {
    setClicked(true);
    clicks.current++;
    // Eines zerplatzt, zwei neue kommen: genau das machen solche Fenster.
    setPopups((ps) => [...ps.filter((p) => p !== id), nextId.current++, nextId.current++].slice(-POPUP_MAX));
  };
  return (
    <>
      <section className={`sysmon remote ${loud ? 'loud' : 'quiet'} ${motion && loud ? 'anim' : ''}`} aria-label={ui('sysmon.title', { host: host.id })}>
        <strong className="mono">{host.id}</strong>
        <span>{ui('sysmon.cpu', { load: String(shown) })}</span>
        <span className="sysmon-bar" aria-hidden="true">
          <span style={{ width: `${shown}%` }} />
        </span>
        <span className="sysmon-fan">
          <svg viewBox="0 0 24 24" aria-hidden="true" focusable="false">
            <circle cx="12" cy="12" r="10" />
            <path className="blades" d="M12 12c-3-2-3-6 0-7 2 1 2 5 0 7c3-2 7 0 7 3-2 2-6 0-7-3c0 4-3 6-6 5-1-3 3-5 6-5" />
          </svg>
          {loud ? ui('sysmon.fanLoud') : ui('sysmon.fanQuiet')}
        </span>
        {stopped.map((p) => (
          <span key={p.id} className="sysmon-left">
            <span>
              <LineIcon d="M8 8h8v8H8zM12 2.5a9.5 9.5 0 1 1 0 19a9.5 9.5 0 0 1 0-19z" /> {ui('sysmon.stopped')}
            </span>
            <span>
              <LineIcon d="M6 3h8l5 5v13H6zM14 3v5h5" /> {ui('sysmon.fileLeft')}
            </span>
          </span>
        ))}
      </section>
      {(loud || closing) && (
        <div className="skins-popups" role="group" aria-label={ui('sysmon.popups', { host: host.id })}>
          {popups.map((id, i) => (
            <button
              key={id}
              ref={i === popups.length - 1 ? lastPopup : undefined}
              type="button"
              className={`skins-popup p${i} ${closing ? 'closing' : ''} ${motion && !closing ? 'anim' : ''}`}
              disabled={!loud}
              onClick={() => click(id)}
            >
              {ui('sysmon.popup')}
            </button>
          ))}
          <p className="skins-note" role="status">
            {clicked && loud ? ui('sysmon.popupMore') : ''}
          </p>
        </div>
      )}
    </>
  );
}

import { useGame } from '../engine/GameContext';
import { ui } from '../logic/text';
import { HOSTS } from '../content/de/agpc';
import { cpuLoad } from '../logic/processes';

/** Ab dieser Last gilt der Lüfter als laut. */
const LOUD = 50;

/**
 * Systemanzeige des verbundenen Rechners (fake-desktop): CPU in Prozent und Lüfterstatus als Text, zusätzlich zur
 * Farbe. Solange der getarnte Prozess läuft, gehen „Gratis-Skins!“-Fenster auf. Bewegung nur mit Effekten, kein Ton (O5).
 */
export function SystemMonitor() {
  const { state } = useGame();
  const remote = state.remote;
  const host = remote ? HOSTS[remote.host] : undefined;
  if (!remote || !host) return null;
  const load = cpuLoad(host, remote.killed);
  const loud = load >= LOUD;
  const anim = state.settings.effects && loud;
  return (
    <>
      <section className={`sysmon remote ${loud ? 'loud' : 'quiet'} ${anim ? 'anim' : ''}`} aria-label={ui('sysmon.title', { host: host.id })}>
        <strong className="mono">{host.id}</strong>
        <span>{ui('sysmon.cpu', { load: String(load) })}</span>
        <span className="sysmon-bar" aria-hidden="true">
          <span style={{ width: `${load}%` }} />
        </span>
        <span>{loud ? ui('sysmon.fanLoud') : ui('sysmon.fanQuiet')}</span>
      </section>
      {loud && (
        <div className="skins-popups" aria-hidden="true">
          {[0, 1, 2].map((i) => (
            <div key={i} className={`skins-popup p${i} ${state.settings.effects ? 'anim' : ''}`}>
              {ui('sysmon.popup')}
            </div>
          ))}
        </div>
      )}
    </>
  );
}

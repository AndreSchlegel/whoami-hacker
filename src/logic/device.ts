import { HOSTS } from '../content/de/agpc';
import { KISTE_INBOX } from '../content/de/postfach';
import type { AppId, GameState, HostId } from '../engine/types';
import { activeHost } from './login';

/**
 * Eigenes Notebook oder fremder Rechner per Fernwartung (device-context, design.md D16).
 *
 * Schnittstelle für andere Changes (u. a. `add-anmeldung-fremde-geraete`): Die Oberfläche liest den
 * Verbindungszustand nur über `currentDevice` und `REMOTE_APPS`, nie direkt über `state.remote`. Wer ändert, *wann*
 * eine Verbindung beginnt oder endet (Anmelden, Abmelden am Missionsende), muss hier nichts anpassen. Neue
 * Zwischenzustände (etwa `{ kind: 'connecting'; host }`) ergänzt man im Typ `Device`, dazu Texte in `ui.ts`
 * (`device.*`) und die Darstellung in `Desktop.tsx`. Solange `own` und `remote` bleiben, stimmt die Anzeige weiter.
 * Kein eigenes Speicherfeld: Nach dem Neuladen und beim Direkteinstieg folgt die Anzeige allein `state.remote`.
 */
export type Device = { kind: 'own' } | { kind: 'connecting'; host: HostId } | { kind: 'remote'; host: HostId };

/** Apps, die auf dem verbundenen Rechner arbeiten; ihre Fenster tragen dann den Akzent `remote`. */
export const REMOTE_APPS: readonly AppId[] = ['terminal', 'dateien', 'netzkarte', 'kryptolabor', 'postfach'];

/** Apps, die es nur auf fremden Rechnern gibt: Auf dem eigenen Desktop haben sie kein Symbol, nur im Fenster „Fernwartung“. */
export const REMOTE_ONLY_APPS: readonly AppId[] = REMOTE_APPS.filter((a) => a !== 'terminal');

/** Läuft diese App gerade im Fenster „Fernwartung“? Das Terminal nur während einer Sitzung, sonst ist es das eigene. */
export const opensRemotely = (state: Pick<GameState, 'remote'>, app: AppId): boolean =>
  REMOTE_ONLY_APPS.includes(app) || (app === 'terminal' && currentDevice(state).kind === 'remote');

/** Gibt es das Symbol „Fernwartung“ schon? Ab dem ersten Auftrag auf einem fremden Rechner. */
export const hasRemoteDesk = (state: Pick<GameState, 'remote' | 'apps' | 'access'>): boolean =>
  !!state.remote || activeHost(state.access) !== null || state.apps.some((a) => REMOTE_ONLY_APPS.includes(a));

/** Ist die App freigeschaltet? Das Postfach der Kiste hängt am Story-Flag, nicht an `apps`. */
export const hasApp = (state: Pick<GameState, 'apps' | 'flags'>, app: AppId): boolean =>
  app === 'postfach' ? state.flags.includes(KISTE_INBOX.flag) : state.apps.includes(app);

/** Freigeschaltete Apps auf dem verbundenen Rechner. Karte und Kryptolabor gibt es nur, wo ein Netz zu sehen ist. */
export function remoteDeskApps(state: Pick<GameState, 'remote' | 'apps' | 'flags'>): AppId[] {
  const d = currentDevice(state);
  if (d.kind !== 'remote') return [];
  const net = !!HOSTS[d.host].net;
  return REMOTE_APPS.filter((a) => hasApp(state, a) && (a === 'postfach' ? d.host === 'kiste-pc' : net || a === 'terminal' || a === 'dateien'));
}

/**
 * Angemeldet (`remote`), Anmeldung läuft (`connecting`, remote-login: das Terminal wartet auf den Zugang) oder eigenes
 * Notebook. `login` wird nie gespeichert: Nach dem Neuladen gibt es nur `own` oder `remote`.
 */
export function currentDevice(state: Pick<GameState, 'remote'> & Partial<Pick<GameState, 'login'>>): Device {
  if (state.remote) return { kind: 'remote', host: state.remote.host };
  return state.login ? { kind: 'connecting', host: state.login } : { kind: 'own' };
}

/** Rechnername, auf dem die App gerade arbeitet, oder `null` (eigenes Notebook bzw. eigene App). */
export function remoteHostFor(state: Pick<GameState, 'remote'>, app: AppId): HostId | null {
  const d = currentDevice(state);
  return d.kind === 'remote' && REMOTE_APPS.includes(app) ? d.host : null;
}

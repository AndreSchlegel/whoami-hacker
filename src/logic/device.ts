import type { AppId, GameState, HostId } from '../engine/types';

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
export const REMOTE_APPS: readonly AppId[] = ['terminal', 'dateien', 'netzkarte', 'kryptolabor'];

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

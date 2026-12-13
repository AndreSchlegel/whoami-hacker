/** Anmelde-Helfer für Tests (remote-login): `verbinde`, dann Zugang aus dem Passwort-Manager einfügen. */
import { accessById } from '../content/de/zugaenge';
import type { Action } from '../engine/reducer';
import type { GameState } from '../engine/types';

const T = 1_000;
type R = (s: GameState, a: Action) => GameState;

/** Meldet mit dem Zugang `accessId` an (wie Spieler:innen: Befehl, dann „Anmelden“ im Passwort-Manager). */
export function loginWith(reducer: R, s: GameState, accessId: string): GameState {
  const host = accessById(accessId)!.host;
  // Test-Storys ohne `unlockCommand`: Befehle nur für die Anmeldung ergänzen (die echte Story schaltet sie selbst frei).
  const withCmds = s.commands.includes('verbinde') ? s : { ...s, commands: [...s.commands, 'verbinde', 'trennen'] };
  const waiting = reducer(withCmds, { type: 'terminalRun', raw: `verbinde ${host}`, now: T });
  if (waiting.login !== host) throw new Error(`Anmeldung an ${host} startet nicht: ${JSON.stringify(waiting.terminal.lines.at(-1))}`);
  const done = reducer(waiting, { type: 'loginInsert', access: accessId, now: T });
  if (done.remote?.host !== host) throw new Error(`Anmeldung an ${host} fehlgeschlagen`);
  return done;
}

/** Meldet im Terminal ab. */
export const logout = (reducer: R, s: GameState): GameState => reducer(s, { type: 'terminalRun', raw: 'trennen', now: T });

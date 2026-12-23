/**
 * Eigener Laptop: Wann ist die Übungskiste offen, und was liegt darin? Rein und allein abgeleitet aus Beat, Flags,
 * freigeschalteten Befehlen und Zugängen; im Spielstand steht davon nichts.
 */
import { BEATS } from '../content/de/story';
import { MISSIONS } from '../content/de/missions';
import { MO_LOG_FLAG } from '../content/de/feed';
import { OWN_HOME, OWN_ROOT } from '../content/de/ownFiles';
import { BOX_DIR, BOX_M2, BOX_M4 } from '../content/de/uebungskiste';
import { HASH_OPEN_FLAG } from '../content/de/uebergabe';
import { MISSION_CLOSED_EVENT, type AccessState, type GameState, type RemoteState } from '../engine/types';
import { findNode, isDir, visiblePath } from './fs';
import { activeHost } from './login';
import { beatsOfMission } from './missions';

export interface OwnState {
  /** Kennung des laufenden Beats. Ohne sie bleibt die Kiste zu. */
  beat?: string | null;
  flags: readonly string[];
  commands: readonly string[];
  access?: AccessState[];
  remote?: RemoteState | null;
  /** Aktueller Ordner auf dem eigenen Laptop, nur zur Laufzeit. */
  ownCwd?: string;
}

/** Der eigene Laptop, wie ihn Dateibefehle sehen: Ordner und die geltenden Flags des Dateibaums. */
export interface OwnView {
  cwd: string;
  flags: string[];
}

/** Heikle Missionen (7 und 8) samt Tor: Dort bleibt die Kiste zu, und das Terminal scherzt nicht. */
export function isQuietBeat(beat: string | null | undefined, flags: readonly string[]): boolean {
  return MISSIONS.some((m) => m.sensitive && !flags.includes(MISSION_CLOSED_EVENT(m.id)) && beatsOfMission(BEATS, MISSIONS, m.id).some((b) => b.id === beat));
}

/** Liegt der Beat hinter dem Ende der Mission? Gilt auch nach dem Direkteinstieg in eine spätere Mission. */
function isAfter(beat: string, id: 'm2' | 'm4'): boolean {
  const last = beatsOfMission(BEATS, MISSIONS, id).at(-1);
  return BEATS.findIndex((b) => b.id === beat) > BEATS.findIndex((b) => b.id === last?.id);
}

const has = (s: OwnState, ...cmds: string[]) => cmds.every((c) => s.commands.includes(c));

/** Offene Übungskiste oder `null`. Läuft ein Auftrag auf einem Gerät, hat die Anmeldung dort Vorrang. */
export function ownView(s: OwnState): OwnView | null {
  if (!s.beat || s.remote || activeHost(s.access ?? []) || isQuietBeat(s.beat, s.flags)) return null;
  // Nur Knobeleien, für die man die Befehle schon hat (der Direkteinstieg in Mission 5 kennt z. B. kein `caesar`).
  if (!isAfter(s.beat, 'm2') || !has(s, 'ls', 'cd', 'cat', 'grep')) return null;
  const flags = [BOX_M2];
  if (isAfter(s.beat, 'm4') && has(s, 'caesar', 'haeufigkeit', 'pruefsumme')) flags.push(BOX_M4, HASH_OPEN_FLAG);
  if (s.flags.includes(MO_LOG_FLAG)) flags.push(MO_LOG_FLAG);
  const node = s.ownCwd ? findNode(OWN_ROOT, s.ownCwd) : undefined;
  return { cwd: node && isDir(node) && visiblePath(OWN_ROOT, s.ownCwd!, flags) ? s.ownCwd! : OWN_HOME, flags };
}

/** Steht man schon in der Kiste? Dann hilft `cd uebungskiste` nicht weiter. */
export const insideBox = (v: OwnView): boolean => `${v.cwd}/`.startsWith(`${OWN_HOME}/${BOX_DIR}/`);

/** Der Befehl, der von hier aus zur Kiste führt. */
export const boxCommand = (v: OwnView): string => (insideBox(v) ? 'ls' : v.cwd === OWN_HOME ? `cd ${BOX_DIR}` : `cd ~/${BOX_DIR}`);

/** Dasselbe aus dem Spielstand (Oberfläche). */
export const ownStateOf = (s: GameState): OwnState => ({ beat: BEATS[s.beat]?.id, flags: s.flags, commands: s.commands, access: s.access, remote: s.remote, ownCwd: s.ownCwd });

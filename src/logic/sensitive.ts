/**
 * Schutzrahmen für heikle Missionen (prepare-social-missionen, „Schnittstelle für heikle Missionen“). Solange eine heikle
 * Mission läuft, bleibt der dauerhafte Spielstand am Tor eingefroren (T); gespielt wird in einer Kopie (R), die nur im
 * sessionStorage dieses Tabs liegt. Der Endstand (E) entsteht auf jedem Weg allein aus T.
 */
import { BEATS } from '../content/de/story';
import { MISSIONS } from '../content/de/missions';
import { advance } from '../engine/reducer';
import { restoreRun, restoreState, serialize, STORAGE_KEY, TAB_KEY } from '../engine/persistence';
import { GATE_PLAY_EVENT, MISSION_CLOSED_EVENT, type GameState, type MissionDef, type MissionId, type SensitiveDef } from '../engine/types';

/** Laufende heikle Mission. Steht nie in `GameState`; „in einer heiklen Mission“ heißt immer `session !== null`. */
export interface Session {
  id: MissionId;
  gate: GameState;
}

export type SensitiveMission = MissionDef & { sensitive: SensitiveDef };

export const gateBeat = (id: MissionId) => `${id}-tor`;
export const endBeat = (id: MissionId) => `${id}-ende`;

export function sensitiveMission(id: string): SensitiveMission | undefined {
  const m = MISSIONS.find((x) => x.id === id);
  return m?.sensitive ? (m as SensitiveMission) : undefined;
}

/** Heikle Mission, die am Tor auf die Spieler:in wartet, sonst `null`. */
export function waitingGate(state: Pick<GameState, 'beat' | 'flags'>): SensitiveMission | null {
  const beat = BEATS[state.beat]?.id;
  const m = MISSIONS.find((x) => x.sensitive && gateBeat(x.id) === beat);
  return m && !state.flags.includes(GATE_PLAY_EVENT(m.id)) ? (m as SensitiveMission) : null;
}

/** T → R: „Spielen“ in der Vorwarnung. */
export function openSensitive(gate: GameState, id: MissionId, now: number = Date.now()): GameState {
  return advance({ ...gate, flags: [...gate.flags, GATE_PLAY_EVENT(id)] }, BEATS, now);
}

/**
 * T → E, gleich ob gespielt, gelesen oder übersprungen. Der laufende Stand ist mit Absicht kein Parameter: So kann der Weg
 * das Ergebnis nicht beeinflussen. `enter` von `<id>-ende` läuft nicht.
 */
export function closeSensitive(gate: GameState, id: MissionId, now: number = Date.now()): GameState {
  const add = (sensitiveMission(id)?.sensitive.handbook ?? []).filter((h) => !gate.handbook.includes(h));
  const beat = BEATS.findIndex((b) => b.id === endBeat(id));
  return advance(
    { ...gate, beat, handbook: [...gate.handbook, ...add], newHandbook: [...gate.newHandbook, ...add], flags: [...gate.flags, MISSION_CLOSED_EVENT(id)] },
    BEATS,
    now,
  );
}

/** Was gespeichert und exportiert wird: das Tor, solange eine heikle Mission läuft. */
export const durable = (state: GameState, session: Session | null): GameState => session?.gate ?? state;

/**
 * Aktueller Torstand T im localStorage: Er kann aus einem anderen Tab stammen, in dem jemand etwas verändert hat.
 * `null` heißt: Der gespeicherte Stand steht nicht mehr an diesem Tor oder fehlt, ein anderer Tab hat weitergespielt oder
 * gelöscht. Ist der Speicher gesperrt, gilt der eigene Stand.
 */
export function storedGate(id: MissionId, own: GameState): GameState | null {
  let raw: string | null;
  try {
    raw = localStorage.getItem(STORAGE_KEY);
  } catch {
    return own;
  }
  if (!raw) return null;
  try {
    const stored = restoreState(JSON.parse(raw));
    return waitingGate(stored)?.id === id ? stored : null;
  } catch {
    return null;
  }
}

/** Hat der gespeicherte Stand diese Mission schon hinter sich? */
export function storedClosed(id: MissionId): boolean {
  try {
    const flags = (JSON.parse(localStorage.getItem(STORAGE_KEY) ?? 'null') as { flags?: unknown } | null)?.flags;
    return Array.isArray(flags) && flags.includes(MISSION_CLOSED_EVENT(id));
  } catch {
    return false;
  }
}

/** Schreibt den laufenden Stand in diesen Tab. `false`: Speicher gesperrt oder voll. */
export function saveTab(session: Session, run: GameState): boolean {
  try {
    sessionStorage.setItem(TAB_KEY, JSON.stringify({ id: session.id, gate: serialize(session.gate), run: serialize(run) }));
    return true;
  } catch {
    // Kein veralteter Stand soll zurückbleiben.
    clearTab();
    return false;
  }
}

export function clearTab(): void {
  try {
    sessionStorage.removeItem(TAB_KEY);
  } catch {
    // Gesperrter Speicher: nichts zu löschen.
  }
}

/**
 * Laufende Mission nach dem Neuladen. Sie gilt nur, wenn sie lesbar ist, wirklich mitten in der Mission steht und der
 * gespeicherte Stand noch an ihrem Tor steht; der ist dann T. `'moved'`: Ein anderer Tab hat weitergespielt oder gelöscht.
 * Beschädigtes wird ohne Meldung verworfen.
 */
export function loadTab(saved: GameState | null, now: number = Date.now()): { session: Session; run: GameState } | 'moved' | null {
  let raw: string | null = null;
  try {
    raw = sessionStorage.getItem(TAB_KEY);
  } catch {
    return null;
  }
  if (!raw) return null;
  let result: 'moved' | null = null;
  try {
    const tab = JSON.parse(raw) as { id: string; run: unknown };
    const mission = sensitiveMission(tab.id);
    if (mission) {
      const run = restoreRun(tab.run, now);
      const at = (id: string) => BEATS.findIndex((b) => b.id === id);
      if (run.flags.includes(GATE_PLAY_EVENT(mission.id)) && run.beat > at(gateBeat(mission.id)) && run.beat < at(endBeat(mission.id))) {
        // Einstellungen gelten sofort dauerhaft: Der gespeicherte Stand hat die neuesten.
        if (saved && waitingGate(saved)?.id === mission.id) return { session: { id: mission.id, gate: saved }, run: { ...run, settings: saved.settings } };
        result = 'moved';
      }
    }
  } catch {
    // Beschädigt oder aus einer alten Fassung: verwerfen.
  }
  clearTab();
  return result;
}

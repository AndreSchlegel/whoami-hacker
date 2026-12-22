import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BEATS } from '../content/de/story';
import { clearTab, closeSensitive, durable, endBeat, gateStored, loadTab, openSensitive, saveTab, type Session } from '../logic/sensitive';
import { createReducer, initialState, type Action } from './reducer';
import { loadLocal, loadLocalResult, saveLocal } from './persistence';
import type { GameState, MissionId, Settings } from './types';

type Payload<T> = T extends { now: number } ? Omit<T, 'now'> : T;
export type GameAction = Payload<Action>;

interface GameApi {
  state: GameState;
  /** Dispatch; die aktuelle Zeit wird automatisch ergänzt. */
  act: (a: GameAction) => void;
  emit: (event: string) => void;
  /** true, wenn beim Start ein gespeicherter Stand nicht gelesen werden konnte (Rohdaten liegen unter `BACKUP_KEY`). */
  loadRejected: boolean;
  /** Blendet den Hinweis aus (nur Anzeige, der Rohstand bleibt gesichert). */
  dismissLoadRejected: () => void;

  // ── Heikle Missionen (`logic/sensitive.ts`) ──
  /** Laufende heikle Mission oder `null`. `state` ist dann der laufende Stand, `saved` das Tor. */
  session: Session | null;
  /** Was gespeichert und exportiert wird. Export-Codes entstehen nur hieraus, nie aus `state`. */
  saved: GameState;
  /** Konnte der laufende Stand im Tab gesichert werden? Sonst beginnt die Mission nach dem Neuladen von vorn. */
  tabStored: boolean;
  /** Gerade gespielte und schon gespeicherte heikle Mission: Ihr Abschlussfenster ist offen. */
  ended: MissionId | null;
  closeEnded: () => void;
  /** Wechselt bei Beginn und Ende einer heiklen Mission: Die Oberfläche beginnt neu, offene Fenster schließen. */
  epoch: number;
  /** „Spielen“. `gate`: Torstand eines Direkteinstiegs, der erst jetzt den Spielstand ersetzt. */
  playSensitive: (id: MissionId, gate?: GameState) => void;
  /** Lesen oder Überspringen, auch mitten in der Mission. `gate`: Direkteinstieg ohne vorhandenen Spielstand. */
  finishSensitive: (id: MissionId, gate?: GameState) => void;
  /** Vor dem Fortsetzen: Hat ein anderer Tab weitergespielt, gilt dessen Stand. `true`, wenn die Mission weitergeht. */
  resumeSensitive: () => boolean;
}

interface Root {
  state: GameState;
  session: Session | null;
  tabStored: boolean;
  ended: MissionId | null;
  epoch: number;
}

const Ctx = createContext<GameApi | null>(null);

export const gameReducer = createReducer(BEATS);

export function defaultSettings(): Settings {
  const reduce =
    typeof window !== 'undefined' &&
    typeof window.matchMedia === 'function' &&
    window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  return { style: 'admin', fontSize: 'normal', effects: !reduce, frame: true, background: 'raster', avatar: 'initial', color: 'minze' };
}

/** Aktionen, die den Spielstand als Ganzes ersetzen: Eine laufende heikle Mission endet damit. */
const REPLACES: ReadonlySet<Action['type']> = new Set<Action['type']>(['newGame', 'startMission', 'load', 'reset']);

export function GameProvider({ children, initial }: { children: ReactNode; initial?: GameState }) {
  // Einmal beim Start laden; das Ergebnis liefert auch, ob ein vorhandener Stand verworfen wurde.
  const [loaded] = useState(() => {
    if (initial) return { state: null, rejected: false, tab: null };
    const result = loadLocalResult();
    return { ...result, tab: loadTab(result.state) };
  });
  const [root, setRoot] = useState<Root>(() => ({
    state: loaded.tab?.run ?? initial ?? loaded.state ?? initialState(defaultSettings()),
    session: loaded.tab?.session ?? null,
    tabStored: loaded.tab !== null,
    ended: null,
    epoch: 0,
  }));
  const [loadRejected, setLoadRejected] = useState(loaded.rejected);
  const dismissLoadRejected = useCallback(() => setLoadRejected(false), []);

  // Der aktuelle Stand liegt auch in einer Ref: Jede Aktion rechnet, speichert und zeigt in fester Reihenfolge.
  const current = useRef(root);
  /** Ließ sich der letzte Stand speichern? Sonst gibt es im localStorage nichts zu vergleichen. */
  const localOk = useRef(true);

  const api = useMemo(() => {
    const show = (next: Root) => {
      current.current = next;
      setRoot(next);
    };
    const save = (state: GameState) => {
      if (state.beat >= 0) localOk.current = saveLocal(state);
    };
    const conflict = (gate: GameState) => localOk.current && !gateStored(gate);
    /** Der gespeicherte Stand gilt, die laufende Mission wird verworfen. Nichts wird überschrieben. */
    const adoptLocal = (r: Root): Root => {
      clearTab();
      return { ...r, state: loadLocal() ?? initialState(r.state.settings), session: null, tabStored: false, ended: null, epoch: r.epoch + 1 };
    };
    /** E speichern, dann erst anzeigen: Wer danach neu lädt, verliert nichts. */
    const finish = (r: Root, id: MissionId, gate: GameState, played: boolean): Root => {
      const state = closeSensitive(gate, id);
      save(state);
      clearTab();
      return { state, session: null, tabStored: false, ended: played ? id : null, epoch: r.epoch + 1 };
    };

    const act = (a: GameAction) => {
      const r = current.current;
      const action = { ...a, now: Date.now() } as Action;
      const state = gameReducer(r.state, action);
      if (!r.session || REPLACES.has(a.type)) {
        if (state === r.state) return;
        save(state);
        if (r.session) clearTab();
        return show({ ...r, state, session: null, tabStored: false, ended: REPLACES.has(a.type) ? null : r.ended, epoch: r.session ? r.epoch + 1 : r.epoch });
      }
      if (state === r.state) return;
      let session = r.session;
      if (a.type === 'setSettings') {
        if (conflict(session.gate)) return show(adoptLocal(r));
        session = { ...session, gate: { ...session.gate, settings: state.settings } };
        save(session.gate);
      }
      if (BEATS[state.beat]?.id === endBeat(session.id)) {
        return show(conflict(session.gate) ? adoptLocal(r) : finish(r, session.id, session.gate, true));
      }
      show({ ...r, state, session, tabStored: saveTab(session, state) });
    };

    /** Stand am Tor für diesen Schritt; hat ein anderer Tab den Stand verändert, gilt seiner, wenn er noch am selben Tor steht. */
    const gateFor = (r: Root): { root: Root; gate: GameState | null } => {
      const gate = durable(r.state, r.session);
      if (!conflict(gate)) return { root: r, gate };
      const root = adoptLocal(r);
      return { root, gate: !r.session && root.state.beat === gate.beat ? root.state : null };
    };

    return {
      act,
      emit: (event: string) => act({ type: 'emit', event }),
      playSensitive: (id: MissionId, direct?: GameState) => {
        const { root: r, gate } = direct ? { root: current.current, gate: direct } : gateFor(current.current);
        if (!gate) return show(r);
        if (direct) save(direct);
        const session = { id, gate };
        const state = openSensitive(gate, id);
        show({ state, session, tabStored: saveTab(session, state), ended: null, epoch: r.epoch + 1 });
      },
      finishSensitive: (id: MissionId, direct?: GameState) => {
        const { root: r, gate } = direct ? { root: current.current, gate: direct } : gateFor(current.current);
        show(gate ? finish(r, id, gate, false) : r);
      },
      resumeSensitive: () => {
        const r = current.current;
        if (r.session && conflict(r.session.gate)) show(adoptLocal(r));
        return current.current.session !== null;
      },
      closeEnded: () => show({ ...current.current, ended: null }),
    };
  }, []);

  // Beim Start einmal speichern (frische Rätselzeit, bereinigter Stand); danach speichert jede Aktion selbst.
  useEffect(() => {
    const { state, session } = current.current;
    const stored = durable(state, session);
    if (stored.beat >= 0) localOk.current = saveLocal(stored);
  }, []);

  const value = useMemo<GameApi>(
    () => ({ ...root, ...api, saved: durable(root.state, root.session), loadRejected, dismissLoadRejected }),
    [root, api, loadRejected, dismissLoadRejected],
  );
  return <Ctx.Provider value={value}>{children}</Ctx.Provider>;
}

export function useGame(): GameApi {
  const g = useContext(Ctx);
  if (!g) throw new Error('useGame außerhalb von GameProvider');
  return g;
}

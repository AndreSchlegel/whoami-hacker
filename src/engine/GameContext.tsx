import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import { BEATS } from '../content/de/story';
import { clearTab, closeSensitive, durable, endBeat, loadTab, openSensitive, saveTab, storedClosed, storedGate, waitingGate, type Session } from '../logic/sensitive';
import { createReducer, initialState, type Action } from './reducer';
import { loadLocal, loadLocalResult, newGameId, readGameId, readLocalRaw, saveLocal } from './persistence';
import { MISSION_CLOSED_EVENT, type GameState, type MissionId, type Settings } from './types';

type Payload<T> = T extends { now: number } ? Omit<T, 'now'> : T;
export type GameAction = Payload<Action>;

interface GameApi {
  state: GameState;
  /** Dispatch; die aktuelle Zeit wird automatisch ergänzt. */
  act: (a: GameAction) => void;
  emit: (event: string) => void;
  /** Nach dem Direkteinstieg in Mission 9: Mission abschließen, dann den Prolog beginnen und ihr Ergebnis mitnehmen. */
  startStory: () => void;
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
  /** `false`: Der letzte Stand ließ sich nicht im Browser speichern. */
  localStored: boolean;
  /** Ein anderer Tab hat weitergespielt (`moved`) oder den Stand gelöscht (`deleted`), hier gilt jetzt dessen Stand. */
  tabNotice: TabNotice | null;
  dismissTabNotice: () => void;
}

type TabNotice = 'moved' | 'deleted';

interface Root {
  state: GameState;
  session: Session | null;
  tabStored: boolean;
  ended: MissionId | null;
  epoch: number;
  localStored: boolean;
  tabNotice: TabNotice | null;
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
    if (initial) return { state: null, rejected: false, tab: null, notice: null };
    const result = loadLocalResult();
    const tab = loadTab(result.state);
    // Für einen unlesbaren Stand gibt es schon einen eigenen Hinweis.
    const notice: TabNotice | null = tab !== 'moved' || result.rejected ? null : result.state ? 'moved' : 'deleted';
    return { ...result, tab: tab === 'moved' ? null : tab, notice };
  });
  const [root, setRoot] = useState<Root>(() => ({
    state: loaded.tab?.run ?? initial ?? loaded.state ?? initialState(defaultSettings()),
    session: loaded.tab?.session ?? null,
    tabStored: loaded.tab !== null,
    ended: null,
    epoch: 0,
    localStored: true,
    tabNotice: loaded.notice,
  }));
  const [loadRejected, setLoadRejected] = useState(loaded.rejected);
  const dismissLoadRejected = useCallback(() => setLoadRejected(false), []);

  // Der aktuelle Stand liegt auch in einer Ref: Jede Aktion rechnet, speichert und zeigt in fester Reihenfolge.
  const current = useRef(root);
  /**
   * Stammt der gespeicherte Stand aus diesem Spiel? Sonst (Speicher voll oder gesperrt) gibt es nichts zu vergleichen. In
   * einer Sitzung ändert ein gescheitertes Speichern daran nichts: T liegt dann schon dort.
   */
  const localOk = useRef(true);
  /** Zuletzt von diesem Tab gespeicherter Rohstand. Steht dort etwas anderes, hat ein anderer Tab gespeichert. */
  const written = useRef<string | null | undefined>(undefined);
  /** Zu welchem Spiel dieser Tab gehört (`GAME_KEY`). */
  const [startId] = useState(readGameId);
  const gameId = useRef(startId);
  /** Neues Spiel, dessen Kennung noch fehlt: Scheitert das erste Speichern, holt das nächste sie nach. */
  const newGame = useRef(false);
  /** Einstellungen aus der Sitzung, die sich nicht speichern ließen: Sie gelten vor denen des gespeicherten T. */
  const unsavedSettings = useRef(false);

  const api = useMemo(() => {
    const show = (next: Root) => {
      current.current = next;
      setRoot(next);
    };
    /** `false`: Speicher voll oder gesperrt. Vor dem Spielbeginn gibt es nichts zu speichern. */
    const save = (state: GameState) => {
      const ok = state.beat < 0 || saveLocal(state);
      localOk.current = ok;
      if (ok) written.current = readLocalRaw();
      if (ok && newGame.current && state.beat >= 0) {
        gameId.current = newGameId();
        newGame.current = false;
      }
      return ok;
    };
    /** Wie `save`, aber für ein neues Spiel: Andere Tabs merken daran, dass ihres ersetzt wurde. */
    const saveNewGame = (state: GameState) => {
      newGame.current = true;
      return save(state);
    };
    /**
     * Hat ein anderer Tab ein anderes Spiel begonnen, weitergespielt oder den Stand gelöscht? Dann überschreibt dieser Tab
     * nichts. Stehen beide im selben Beat, gilt die letzte Aktion.
     */
    const overtaken = (own: GameState): boolean => {
      if (own.beat < 0 || !localOk.current || written.current === undefined) return false;
      const raw = readLocalRaw();
      if (raw === undefined || raw === written.current) return false;
      if (raw === null || readGameId() !== gameId.current) return true;
      const stored = loadLocal();
      return stored !== null && stored.beat > own.beat;
    };
    /** T für diesen Schritt, auch wenn ein anderer Tab es verändert hat. `null`: Dort steht er nicht mehr an diesem Tor. */
    const currentGate = (id: MissionId, own: GameState): GameState | null => {
      if (!localOk.current) return own;
      const stored = storedGate(id, own);
      return stored && unsavedSettings.current ? { ...stored, settings: own.settings } : stored;
    };
    /** Der gespeicherte Stand gilt, die laufende Mission wird verworfen. Nichts wird überschrieben. */
    const adoptLocal = (r: Root): Root => {
      clearTab();
      unsavedSettings.current = false;
      const stored = loadLocal();
      written.current = readLocalRaw();
      gameId.current = readGameId();
      newGame.current = false;
      return {
        ...r,
        state: stored ?? initialState(r.state.settings),
        session: null,
        tabStored: false,
        ended: null,
        epoch: r.epoch + 1,
        tabNotice: stored ? 'moved' : 'deleted',
      };
    };
    /**
     * E speichern, dann erst anzeigen: Wer danach neu lädt, verliert nichts. Lässt sich E nicht speichern, bleibt die
     * Tab-Sitzung liegen, bis ein späteres Speichern gelingt.
     */
    const finish = (r: Root, id: MissionId, gate: GameState, played: boolean): Root => {
      const state = closeSensitive(gate, id);
      const localStored = save(state);
      if (localStored) clearTab();
      unsavedSettings.current = false;
      return { ...r, state, session: null, tabStored: false, ended: played ? id : null, epoch: r.epoch + 1, localStored };
    };

    const act = (a: GameAction) => {
      const r = current.current;
      const action = { ...a, now: Date.now() } as Action;
      const replaces = REPLACES.has(a.type);
      const state = gameReducer(r.state, action);
      if (state === r.state && !(r.session && replaces)) return;
      if (!r.session || replaces) {
        // Der eigene Stand wartet noch am Tor, ein anderer Tab hat die Mission schon abgeschlossen: Dessen Stand bleibt.
        const own = replaces ? null : waitingGate(r.state);
        if (!replaces && ((own && storedClosed(own.id)) || overtaken(r.state))) {
          const next = adoptLocal(r);
          if (a.type !== 'setSettings' || next.tabNotice === 'deleted') return show(next);
          const changed = gameReducer(next.state, action);
          return show({ ...next, state: changed, localStored: save(changed) });
        }
        const localStored = replaces ? saveNewGame(state) : save(state);
        if (localStored || r.session) clearTab();
        unsavedSettings.current = false;
        return show({
          ...r,
          state,
          session: null,
          tabStored: false,
          ended: replaces ? null : r.ended,
          epoch: r.session ? r.epoch + 1 : r.epoch,
          localStored,
          tabNotice: replaces ? null : r.tabNotice,
        });
      }
      const { id } = r.session;
      if (a.type === 'setSettings') {
        const T = currentGate(id, r.session.gate);
        if (!T) return show(adoptLocal(r));
        const settings = { ...T.settings, ...a.settings };
        const gate = { ...T, settings };
        const localStored = saveLocal(gate);
        if (localStored) written.current = readLocalRaw();
        // Gescheitertes Speichern hebt den Vergleich nicht auf: T liegt weiter im localStorage.
        localOk.current ||= localStored;
        unsavedSettings.current = !localStored;
        const session = { id, gate };
        const run = gameReducer(r.state, { type: 'setSettings', settings, now: Date.now() });
        return show({ ...r, state: run, session, tabStored: saveTab(session, run), localStored });
      }
      if (BEATS[state.beat]?.id === endBeat(id)) {
        const T = currentGate(id, r.session.gate);
        return show(T ? finish(r, id, T, true) : adoptLocal(r));
      }
      show({ ...r, state, tabStored: saveTab(r.session, state) });
    };

    /** T für Beginn und Abschluss, oder der Stand eines anderen Tabs, wenn der nicht mehr an diesem Tor steht. */
    const gateFor = (r: Root, id: MissionId): { root: Root; gate: GameState | null } => {
      const gate = currentGate(id, durable(r.state, r.session));
      return gate ? { root: r, gate } : { root: adoptLocal(r), gate: null };
    };

    return {
      act,
      emit: (event: string) => act({ type: 'emit', event }),
      startStory: () => {
        const { epoch } = current.current;
        act({ type: 'closeOverlay' });
        const { state, epoch: after } = current.current;
        // Hat ein anderer Tab weitergespielt, gilt dessen Stand: Ihn ersetzt niemand ohne Rückfrage.
        if (after !== epoch || !state.flags.includes(MISSION_CLOSED_EVENT('m9'))) return;
        act({ type: 'newGame', settings: state.settings, keep: true });
        // Ohne den Umweg über die Startseite: Fenster und Ansagen des alten Spiels schließen.
        show({ ...current.current, epoch: current.current.epoch + 1 });
      },
      playSensitive: (id: MissionId, direct?: GameState) => {
        const { root: r, gate } = direct ? { root: current.current, gate: direct } : gateFor(current.current, id);
        if (!gate) return show(r);
        if (direct) saveNewGame(direct);
        const session = { id, gate };
        const state = openSensitive(gate, id);
        show({ ...r, state, session, tabStored: saveTab(session, state), ended: null, epoch: r.epoch + 1, tabNotice: null });
      },
      finishSensitive: (id: MissionId, direct?: GameState) => {
        const { root: r, gate } = direct ? { root: current.current, gate: direct } : gateFor(current.current, id);
        if (direct) newGame.current = true;
        show(gate ? finish(r, id, gate, false) : r);
      },
      resumeSensitive: () => {
        const r = current.current;
        if (!r.session) return false;
        const gate = currentGate(r.session.id, r.session.gate);
        show(gate ? { ...r, state: { ...r.state, settings: gate.settings }, session: { ...r.session, gate } } : adoptLocal(r));
        return gate !== null;
      },
      closeEnded: () => show({ ...current.current, ended: null }),
      dismissTabNotice: () => show({ ...current.current, tabNotice: null }),
    };
  }, []);

  // Beim Start einmal speichern (frische Rätselzeit, bereinigter Stand); danach speichert jede Aktion selbst.
  useEffect(() => {
    const { state, session } = current.current;
    const stored = durable(state, session);
    if (stored.beat < 0) return;
    localOk.current = saveLocal(stored);
    if (localOk.current) written.current = readLocalRaw();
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

import { evaluatePassword, attemptKey } from '../logic/password';
import { newPuzzle, registerFail, requestHint, styleSuggestedFlag } from '../logic/hints';
import { runCommand } from '../logic/terminal';
import { buildStartState } from '../logic/missionStart';
import { selectableMissions } from '../logic/missions';
import { MISSIONS } from '../content/de/missions';
import { initialState } from './initial';
import type { TextKey } from '../content/de/texts';
import { HOSTS } from '../content/de/agpc';
import { FLAG_CLUE } from '../content/de/kiste';
import { deviceById, initialNetState, validNetState } from '../logic/net';
import { EMPTY_CRYPTO, isPhishingDone, validCryptoState, visibleInbox } from '../logic/crypto';
import { inboxMailById, KISTE_INBOX } from '../content/de/postfach';
import { CLUES } from '../content/de/clues';
import { REPORTS } from '../content/de/reports';
import { LIMITS } from './limits';
import { messageCount } from './selectors';
import { pruefstandAction, type PruefstandAction } from './pruefstand';
import { arcadeAction, keepArcade, type ArcadeAction } from './arcade';
import { dialOf, validDial, validMarks } from '../logic/registers';
import { allWishes, checkBox, matches, nextTry, withFixed } from '../logic/feed';
import { BOX_SOLUTION, BOX_TASK, brakeDial, ROUND_DIAL, ROUNDS, SIGNAL_TOPIC, TOPICS, triesDial, WEIGHT_IDS, weightDial, type Brakes, type LabId, type TopicId, type Weights } from '../content/de/feed';
import { accessById } from '../content/de/zugaenge';
import { activeAccessFor, activeHost } from '../logic/login';
import { CRYPTO_EVENTS, FEED_EVENTS, GATE_PLAY_EVENT, isCryptoFailEvent, MISSION_CLOSED_EVENT, LOGIN_EVENTS, LOGIN_LEARNED_FLAG, NET_EVENTS, type AccessState, type AppId, type EffectCondition, type HostId, type CryptoState, type Attempt, type Beat, type ChoiceId, type Conditional, type ConvId, type Effect, type GameState, type MissionDef, type MissionId, type DialId, type NetState, type RemoteState, type Settings, type Style, type TaskId } from './types';

export const RANKS = ['Signal', 'Spark', 'Glow', 'Flare', 'Neon'] as const;

export { DEFAULT_SETTINGS, initialState } from './initial';

export type Action =
  /** `keep`: Ergebnis aus Mission 9 und Spielwerkstatt mitnehmen (Weiter in die Geschichte nach dem Direkteinstieg). */
  | { type: 'newGame'; settings: Settings; keep?: boolean; now: number }
  /** Direkteinstieg in eine Mission (Capability `mission-select`). */
  | { type: 'startMission'; mission: MissionId; settings: Settings; name: string; now: number }
  | { type: 'load'; state: GameState }
  | { type: 'reset' }
  /** `now` braucht es nur, wenn ein Stilwechsel ein Rätsel löst (Postfach der Kiste, Mission 4). */
  | { type: 'setSettings'; settings: Partial<Settings>; now: number }
  | { type: 'emit'; event: string; now: number }
  | { type: 'fail'; now: number }
  | { type: 'progress'; now: number }
  | { type: 'collectClue'; id: string; now: number }
  | { type: 'attemptPassword'; candidate: string; now: number }
  | { type: 'choose'; messageId: string; choiceId: ChoiceId; now: number }
  | { type: 'hintRequest'; now: number }
  | { type: 'hintOffered' }
  | { type: 'styleSuggested' }
  | { type: 'setName'; name: string; now: number }
  | { type: 'openedApp'; app: AppId }
  | { type: 'readHandbook'; id: string }
  /** Lesestand: `n` Nachrichten der Unterhaltung wurden gesehen (design.md D13); nur das Maximum zählt. */
  | { type: 'readConv'; conv: ConvId; n: number }
  /** Eine Mail im eigenen Postfach wurde angezeigt (design.md D6). */
  | { type: 'readMail'; id: string }
  /** Pinnwand: die ersten n Karten sind gesehen (nur Maximum, höchstens alle). */
  | { type: 'seeClues'; n: number }
  | { type: 'reportSent'; id: string; options: string[] }
  | { type: 'block'; conv: ConvId }
  | { type: 'closeOverlay'; now: number }
  | { type: 'terminalRun'; raw: string; now: number }
  /** Netzwerkkarte: gescanntes Gerät als auffällig markieren (Notiz, kein Befehl; design.md A7). */
  | { type: 'mapFlag'; id: string; now: number }
  /** Postfach der Kiste: Mail als Phishing markieren (Mission 4, design.md A8). */
  | { type: 'mailMark'; id: string; now: number }
  /**
   * Zugang aus dem Passwort-Manager einfügen (remote-login, design.md D1): gilt nur, wenn das Terminal auf genau
   * dieses Gerät wartet und der Zugang aktiv ist. Danach ist die Spieler:in angemeldet.
   */
  | { type: 'loginInsert'; access: string; now: number }
  /** Eingabe in der Zeile „Zugang:“: wird vor dem Dispatch verworfen, hier kommt nur die Tatsache an (design.md D2). */
  | { type: 'loginTyped' }
  /** Wartende Anmeldung abbrechen (Escape, Strg+C, „Abbrechen“). */
  | { type: 'loginAbort' }
  /** Markierungen einer Aufgabe ersetzen (Register `MARK_TASKS`); Unzulässiges ändert nichts. */
  | { type: 'setMarks'; task: TaskId; items: string[] }
  /** Regler oder Schalter stellen (Register `DIALS`); Unzulässiges ändert nichts. */
  | { type: 'setDial'; dial: DialId; value: number }
  /** Feed-Labor (Mission 5, design.md D17): wirkt nur im passenden Beat; Unzulässiges ändert nichts. */
  | { type: 'feedAnswer'; topic: TopicId; now: number }
  /** „Neu berechnen“ bzw. „Umbau prüfen“. Feste Gewichte des Stils gewinnen; `brakes` gehört nur zum Umbau. */
  | { type: 'feedApply'; lab: LabId; weights: Weights; brakes?: Brakes; now: number }
  | { type: 'feedRound'; now: number }
  /** „Kasten prüfen“: nur mit fünf verschiedenen Karten. */
  | { type: 'boxCheck'; cards: string[]; now: number }
  /** Prüfstand (Mission 6): Karten legen, prüfen, Probelauf, Empfehlung. */
  | PruefstandAction
  /** Dachkatze (Mission 9): Runde, Zettel, Prüfung, Züge schicken. */
  | ArcadeAction
  | { type: 'dismissTip' }
  | { type: 'toast'; text: TextKey | null };

/** Plätze am Ende der Flag-Liste, die nur die Stilwechsel-Merker nutzen dürfen (`style.suggested:<stil>`). */
const RESERVED_FLAGS = 3;

const addUnique = <T,>(list: T[], item: T): T[] => (list.includes(item) ? list : [...list, item]);

/** Overlay-ID des kombinierten Abschlusses einer Mission (`rank` mit `final`, design.md A8). */
export const finalOverlayId = (rank: number) => `mission-${rank}-end`;

/** Overlay-ID am Ende einer Mission ohne Rang (Effekt `missionEnd`, ab Mission 5). */
export const missionEndOverlayId = (mission: MissionId) => `mission-${mission}-end`;

/** Overlay, das ein Effekt öffnet, sonst `null`. */
export function overlayOf(e: Effect): string | null {
  if (e.type === 'overlay') return e.id;
  if (e.type === 'rank') return e.final ? finalOverlayId(e.rank) : `rank-${e.rank}`;
  return e.type === 'missionEnd' ? missionEndOverlayId(e.mission) : null;
}

/** Gilt eine einzelne Bedingung? `session` vergleicht mit dem Gerät der aktiven Sitzung (remote-login, design.md D6). */
function conditionMet(flags: readonly string[], c: EffectCondition, session: HostId | null, style: Style | null): boolean {
  const hit = 'flag' in c ? flags.includes(c.flag) : 'style' in c ? style === c.style : c.session === 'own' ? session === null : session === c.session;
  return hit !== !!c.not;
}

/** Gelten alle Bedingungen eines Effekts? (design.md A1) `session` ist das Gerät der aktiven Sitzung oder `null`, `style` der Spielstil. */
export function conditionsMet(flags: readonly string[], cond: Conditional['if'], session: HostId | null = null, style: Style | null = null): boolean {
  if (!cond) return true;
  return (Array.isArray(cond) ? cond : [cond]).every((c) => conditionMet(flags, c, session, style));
}

const appendLines = (s: GameState, lines: GameState['terminal']['lines']): GameState => ({
  ...s,
  terminal: { ...s.terminal, lines: [...s.terminal.lines, ...lines].slice(-LIMITS.terminalLines) },
});

/**
 * Sitzung beenden (remote-login, design.md D3): Der Stand des Geräts wandert nach `devices`, `net` und `crypto` bleiben.
 * Ohne Sitzung ändert sich nichts. Das Ereignis `logout:<host>` meldet, wer abmeldet (Terminal), nicht diese Funktion.
 */
export function endSession(s: GameState): GameState {
  if (!s.remote) return s;
  const devices = [...s.devices.filter((d) => d.host !== s.remote!.host), s.remote];
  return { ...s, remote: null, devices };
}

/** Tipp beim ersten Warten auf einen Zugang je Anmelde-Schritt (hint-system, design.md D9): genau ein Ziel, der Passwort-Manager. */
const LOGIN_TIP = 'tip.login.manager' satisfies TextKey;

/** Anmelde-Tipp, einmal je Anmelde-Schritt und nur im Rätsel `login-*` (hint-system, design.md D9). */
function loginTip(s: GameState, beats: Beat[]): GameState {
  const tipFlag = `tip.login:${beats[s.beat]?.id ?? ''}`;
  if (!s.puzzle?.id.startsWith('login-') || s.flags.includes(tipFlag)) return s;
  return addFlag({ ...s, tip: LOGIN_TIP }, tipFlag);
}

/**
 * Anmeldung abschließen (design.md D3): Stand aus `devices` (gestoppte Prozesse, Zustimmungen), Pfad im Home-Ordner,
 * Netz nur beim ersten Mal. Danach `login.ok:<host>` und das Flag `login.learned`.
 */
function loginInsert(s: GameState, accessId: string, beats: Beat[], now: number): GameState {
  const def = accessById(accessId);
  const entry = s.access.find((a) => a.id === accessId);
  if (!def || !entry?.active || s.login !== def.host || s.remote) return s;
  const host = HOSTS[def.host];
  const saved = s.devices.find((d) => d.host === host.id);
  const greet = host.greeting.map((_, n) => ({ kind: 'out' as const, key: 'login.greet', params: { host: host.id, n: String(n) } }));
  let next: GameState = appendLines(
    {
      ...s,
      login: null,
      remote: { host: host.id, cwd: host.home, killed: saved?.killed ?? [], granted: saved?.granted ?? [] },
      // Ein Rechner mit Netz bringt sein Netz beim ersten Mal mit (Mission 3); ein repariertes Netz bleibt (Mission 4).
      net: s.net ?? (host.net ? initialNetState(host.net) : null),
      crypto: s.crypto ?? EMPTY_CRYPTO,
      tip: s.tip === LOGIN_TIP ? null : s.tip,
    },
    [{ kind: 'out', key: 'login.inserted' }, ...greet],
  );
  next = addFlag(next, LOGIN_LEARNED_FLAG);
  return emit(next, LOGIN_EVENTS.ok(host.id), beats, now);
}

/**
 * Zustimmung für einen Pfad (Review Anmeldung M1): Gilt für das Gerät des laufenden Auftrags, auch wenn gerade niemand
 * angemeldet ist. Ohne Sitzung landet sie im Gerätestand und kommt mit der nächsten Anmeldung zurück.
 */
function grant(s: GameState, path: string): GameState {
  if (path.length > LIMITS.string) return s;
  const add = (r: RemoteState): RemoteState | null => (r.granted.includes(path) || r.granted.length >= LIMITS.items ? null : { ...r, granted: [...r.granted, path] });
  if (s.remote) {
    const r = add(s.remote);
    return r ? { ...s, remote: r } : s;
  }
  const host = activeHost(s.access);
  if (!host) return s;
  const saved = s.devices.find((d) => d.host === host) ?? { host, cwd: HOSTS[host].home, killed: [], granted: [] };
  const r = add(saved);
  return r ? { ...s, devices: [...s.devices.filter((d) => d.host !== host), r] } : s;
}

/** Zugang teilen (design.md D4): idempotent; ein zweiter aktiver Zugang für dasselbe Gerät wird abgelehnt. */
function shareAccess(s: GameState, id: string): GameState {
  const def = accessById(id);
  if (!def || s.access.some((a) => a.id === id) || activeAccessFor(s.access, def.host) || s.access.length >= LIMITS.items) return s;
  return { ...s, access: [...s.access, { id, active: true }] };
}

/** Freigabe beenden: Eine Sitzung oder wartende Anmeldung auf dem Gerät endet vorher (Sicherheitsnetz, design.md D4). */
function revokeAccess(s: GameState, id: string): GameState {
  const def = accessById(id);
  if (!def || !s.access.some((a) => a.id === id && a.active)) return s;
  let next: GameState = { ...s, access: s.access.map((a): AccessState => (a.id === id ? { id, active: false } : a)) };
  if (next.login === def.host) next = { ...next, login: null };
  if (next.remote?.host === def.host) next = appendLines(endSession(next), [{ kind: 'out', key: 'logout.done', params: { host: def.host } }]);
  return next;
}

/** Setzt ein Flag mit denselben Grenzen wie ein Ereignis (Platz für die Stilwechsel-Merker bleibt frei). */
function addFlag(s: GameState, flag: string): GameState {
  if (s.flags.includes(flag) || flag.length > LIMITS.string || s.flags.length >= LIMITS.items - RESERVED_FLAGS) return s;
  return { ...s, flags: [...s.flags, flag] };
}

/** Übernimmt das Terminal-Ergebnis auf dem fremden Rechner, aber nur innerhalb der Grenzen aus `limits.ts`. */
export function applyRemote(prev: RemoteState | null, next: RemoteState | undefined): RemoteState | null {
  if (!prev || !next || next.host !== prev.host) return prev;
  const fits = (xs: string[]) => xs.length <= LIMITS.items && xs.every((x) => x.length <= LIMITS.string);
  return {
    host: prev.host,
    cwd: next.cwd.length <= LIMITS.string ? next.cwd : prev.cwd,
    killed: fits(next.killed) ? next.killed : prev.killed,
    granted: prev.granted,
  };
}

/**
 * Übernimmt den Netzwerkzustand aus dem Terminal, aber nur, wenn er zu den Inhalten des verbundenen Rechners passt:
 * Listen höchstens so lang wie die Geräte des Netzes, nur bekannte IDs, ein bekannter DNS-Server (design.md A7).
 */
export function applyNet(s: GameState, next: NetState | undefined): NetState | null {
  const net = s.remote ? HOSTS[s.remote.host]?.net : undefined;
  if (!s.net || !next || !net) return s.net;
  return validNetState(net, next) ? next : s.net;
}

/** Übernimmt den Krypto-Zustand aus dem Terminal, nur mit bekannten IDs und in den Grenzen der Inhalte. */
export function applyCrypto(prev: CryptoState | null, next: CryptoState | undefined): CryptoState | null {
  if (!next) return prev;
  return validCryptoState(next) ? next : prev;
}

/** Ist das Postfach der Kiste offen und sind alle im Stil sichtbaren Phishing-Mails markiert? Dann `phish.done`. */
function checkPhishing(s: GameState, beats: Beat[], now: number): GameState {
  if (!s.flags.includes(KISTE_INBOX.flag) || s.flags.includes(CRYPTO_EVENTS.phishDone)) return s;
  return isPhishingDone(s.settings.style, s.crypto?.marked ?? []) ? emit(s, CRYPTO_EVENTS.phishDone, beats, now) : s;
}

/**
 * Postfach der Kiste: nur sichtbare Mails (Stil) bei offenem Postfach. Phishing wird markiert, eine echte Mail bleibt
 * unverändert und ist ein Fehlversuch (Wissensfrage, `CRYPTO_FAIL_EVENTS`).
 */
function mailMark(s: GameState, id: string, beats: Beat[], now: number): GameState {
  const mail = inboxMailById(id);
  if (!mail || !s.flags.includes(KISTE_INBOX.flag) || !visibleInbox(s.settings.style).includes(mail)) return s;
  const crypto = s.crypto ?? EMPTY_CRYPTO;
  if (crypto.marked.includes(mail.id)) return s;
  if (!mail.phishing) {
    const ev = CRYPTO_EVENTS.mailKept(mail.id);
    // Dieselbe echte Mail zählt nur einmal als Fehlversuch (Review Kann 1).
    if (s.flags.includes(ev)) return s;
    const next = emit(s, ev, beats, now);
    return isCryptoFailEvent(ev) ? fail(next) : next;
  }
  const marked = emit({ ...s, crypto: { ...crypto, marked: [...crypto.marked, mail.id] } }, CRYPTO_EVENTS.mailMarked(mail.id), beats, now);
  return checkPhishing(marked, beats, now);
}

/** Markieren in der Netzwerkkarte: nur gescannte Geräte; das Ziel kommt auf die Pinnwand, andere sind ein Fehlversuch. */
function mapFlag(s: GameState, id: string, beats: Beat[], now: number): GameState {
  const net = s.remote ? HOSTS[s.remote.host]?.net : undefined;
  const dev = net ? deviceById(net, id) : undefined;
  if (!s.net || !dev || !s.net.scanned.includes(dev.id) || s.net.flagged.includes(dev.id) || dev.kind === 'guest') return s;
  if (!dev.target) return fail(emit(s, NET_EVENTS.mapKept(dev.id), beats, now));
  const flagged: GameState = {
    ...s,
    net: { ...s.net, flagged: [...s.net.flagged, dev.id] },
    clues: s.clues.includes(FLAG_CLUE) ? s.clues : [...s.clues, FLAG_CLUE],
    toast: 'toast.clue.collected',
  };
  return emit(flagged, NET_EVENTS.mapFlagged(dev.id), beats, now);
}

const setDials = (s: GameState, values: Record<DialId, number>): GameState => ({ ...s, dials: { ...s.dials, ...values } });
const inBeat = (s: GameState, beats: Beat[], id: string) => beats[s.beat]?.id === id;

/** Frage zum Protokoll: falsch ist ein Fehlversuch wie bei jeder Wissensfrage. */
function feedAnswer(s: GameState, topic: TopicId, beats: Beat[], now: number): GameState {
  if (!inBeat(s, beats, 'm5-protokoll') || !TOPICS.some((t) => t.id === topic)) return s;
  return topic === SIGNAL_TOPIC ? emit(s, FEED_EVENTS.signal, beats, now) : fail(emit(s, FEED_EVENTS.signalWrong, beats, now));
}

/**
 * Nachbau oder Umbau berechnen: Gespeichert werden die angewendeten freien Werte; mit der Lösung alle vier, damit der
 * gelöste Schritt auch nach einem Stilwechsel so stehen bleibt. Ohne Lösung zählt jede vierte Berechnung als Fehlversuch.
 */
function feedApply(s: GameState, a: Extract<Action, { type: 'feedApply' }>, beats: Beat[], now: number): GameState {
  const { lab, brakes } = a;
  if ((lab !== 'nachbau' && lab !== 'umbau') || !inBeat(s, beats, `m5-${lab}`)) return s;
  const style = s.settings.style;
  const w = withFixed(lab, style, a.weights);
  if (!WEIGHT_IDS.every((id) => validDial(weightDial(lab, id), w[id]))) return s;
  const values: Record<DialId, number> = {};
  if (lab === 'umbau') {
    if (!brakes) return s;
    for (const b of ['ende', 'autoplay', 'push'] as const) {
      if (!validDial(brakeDial(b), brakes[b])) return s;
      values[brakeDial(b)] = brakes[b];
    }
  }
  const solved = lab === 'nachbau' ? matches(style, w) : allWishes(style, w, brakes!);
  const free = withFixed(lab, style, { look: -1, like: -1, follow: -1, hype: -1 });
  for (const id of WEIGHT_IDS) if (solved || free[id] === -1) values[weightDial(lab, id)] = w[id];
  if (solved) return emit(setDials(s, values), lab === 'nachbau' ? FEED_EVENTS.match : FEED_EVENTS.better, beats, now);
  const next = nextTry(dialOf(s, triesDial(lab)));
  const missed = emit(setDials(s, { ...values, [triesDial(lab)]: next.tries }), lab === 'nachbau' ? FEED_EVENTS.miss : FEED_EVENTS.open, beats, now);
  return next.fail ? fail(missed) : missed;
}

function feedRound(s: GameState, beats: Beat[], now: number): GameState {
  const n = dialOf(s, ROUND_DIAL);
  if (!inBeat(s, beats, 'm5-schleife') || n >= ROUNDS) return s;
  const next = setDials(s, { [ROUND_DIAL]: n + 1 });
  return n + 1 === ROUNDS ? emit(next, FEED_EVENTS.loop, beats, now) : next;
}

function boxCheck(s: GameState, cards: string[], beats: Beat[], now: number): GameState {
  if (!inBeat(s, beats, 'm5-kasten') || !validMarks(BOX_TASK, cards) || cards.length !== BOX_SOLUTION.length) return s;
  const next = { ...s, marks: { ...s.marks, [BOX_TASK]: [...cards] } };
  return checkBox(cards).ok ? emit(next, FEED_EVENTS.kasten, beats, now) : fail(emit(next, FEED_EVENTS.kastenWrong, beats, now));
}

function applyEffect(s: GameState, e: Effect, now: number): GameState {
  if (!conditionsMet(s.flags, e.if, s.remote?.host ?? null, s.settings.style)) return s;
  switch (e.type) {
    case 'scene':
      return { ...s, scene: e.scene };
    case 'unlockApp':
      return s.apps.includes(e.app) ? s : { ...s, apps: [...s.apps, e.app], newApps: addUnique(s.newApps, e.app) };
    case 'unlockCommand':
      return { ...s, commands: addUnique(s.commands, e.cmd) };
    case 'unlockHandbook':
      return s.handbook.includes(e.id)
        ? s
        : { ...s, handbook: [...s.handbook, e.id], newHandbook: addUnique(s.newHandbook, e.id) };
    case 'unlockPage':
      return { ...s, pages: addUnique(s.pages, e.page) };
    case 'addMail':
      return { ...s, mails: addUnique(s.mails, e.id) };
    case 'message': {
      const id = `m${s.counter}`;
      return {
        ...s,
        counter: s.counter + 1,
        messages: [
          ...s.messages,
          { id, conv: e.conv, textId: e.textId, choices: e.choices, link: e.link, ...(e.from ? { from: e.from } : {}) },
        ],
      };
    }
    case 'rank':
      return { ...s, rank: e.rank, overlay: overlayOf(e) };
    case 'overlay':
      return { ...s, overlay: e.id };
    case 'missionEnd':
      // Heikle Mission: kein Overlay im Stand; `GameContext` schließt sie ab, sobald dieser Beat erreicht ist.
      return s.flags.includes(GATE_PLAY_EVENT(e.mission)) ? s : { ...s, overlay: overlayOf(e) };
    case 'tip':
      return { ...s, tip: e.textId };
    case 'puzzle':
      return { ...s, puzzle: newPuzzle(e.id, now) };
    case 'fail':
      return fail(s);
    case 'block':
      return { ...s, blocked: addUnique(s.blocked, e.conv) };
    case 'flag':
      return addFlag(s, e.flag);
    case 'shareAccess':
      return shareAccess(s, e.id);
    case 'revokeAccess':
      return revokeAccess(s, e.id);
    case 'grant':
      return grant(s, e.path);
    case 'report': {
      // Das Formular liegt in der Mail-App (design.md D17): Ein neues Formular macht die Mail-App wieder „Neu“.
      const next = addFlag(s, `report.def:${e.id}`);
      return next.apps.includes('mail') ? { ...next, newApps: addUnique(next.newApps, 'mail') } : next;
    }
    case 'clue':
      // Karte aus den Inhaltsdaten (z. B. der Schlüssel aus dem Telefonat), idempotent; Unbekanntes wird ignoriert.
      if (!Object.hasOwn(CLUES, e.id) || s.clues.includes(e.id) || s.clues.length >= LIMITS.items) return s;
      return { ...s, clues: [...s.clues, e.id], toast: 'toast.clue.collected' };
  }
}

function applyEffects(s: GameState, effects: Effect[] | undefined, now: number): GameState {
  return (effects ?? []).reduce((acc, e) => applyEffect(acc, e, now), s);
}

function enterBeat(s: GameState, index: number, beats: Beat[], now: number): GameState {
  const beat = beats[index];
  if (!beat) return s;
  return applyEffects({ ...s, beat: index, puzzle: null }, beat.enter, now);
}

/** Schaltet weiter, solange der aktive Beat seine Bedingungen erfüllt. */
export function advance(s: GameState, beats: Beat[], now: number): GameState {
  let state = s;
  for (let guard = 0; guard < beats.length; guard++) {
    const beat = beats[state.beat];
    if (!beat || beat.until.length === 0) return state;
    if (!beat.until.every((f) => state.flags.includes(f))) return state;
    if (state.beat + 1 >= beats.length) return state;
    const next = beats[state.beat + 1].id;
    // Schon als Direkteinstieg gespielt (Mission 9): nicht noch einmal anbieten, der Stand rückt still an ihr Ende.
    const played = MISSIONS.find((m) => m.firstBeat === next && state.flags.includes(MISSION_CLOSED_EVENT(m.id)));
    const end = played ? beats.findIndex((b) => b.id === `${played.id}-ende`) : -1;
    state = end >= 0 ? { ...state, beat: end, puzzle: null } : enterBeat(state, state.beat + 1, beats, now);
  }
  return state;
}

function emit(s: GameState, event: string, beats: Beat[], now: number): GameState {
  // Flags sind begrenzt, damit der Stand sich immer wieder laden lässt; die Ereignis-Wirkungen laufen trotzdem.
  const storable = event.length <= LIMITS.string && (s.flags.length < LIMITS.items - RESERVED_FLAGS || s.flags.includes(event));
  let state: GameState = { ...s, flags: storable ? addUnique(s.flags, event) : s.flags };
  const beat = beats[state.beat];
  if (beat?.on?.[event]) state = applyEffects(state, beat.on[event], now);
  // Nur ein neues, für den Beat bedeutsames Ereignis ist Fortschritt; Wiederholungen und Nebenereignisse nicht.
  const fresh = !s.flags.includes(event);
  const relevant = !!beat && (beat.until.includes(event) || !!beat.on?.[event]);
  if (state.puzzle && fresh && relevant) state = { ...state, puzzle: { ...state.puzzle, lastProgressAt: now } };
  return advance(state, beats, now);
}

function fail(s: GameState): GameState {
  // In einer heiklen Mission wird kein Versuch gezählt (hint-system „Keine Leistungsmessung“).
  if (s.flags.some((f) => f.startsWith('gate.play:'))) return s;
  return s.puzzle ? { ...s, puzzle: registerFail(s.puzzle) } : s;
}

/**
 * Direkteinstieg (design.md D7): Startprofil über den Anfangszustand legen und den ersten Beat der Mission betreten.
 * Der Prolog (ohne Profil) startet wie „Neues Spiel“. Unbekannte oder nicht auswählbare Missionen ändern nichts.
 */
function startMission(s: GameState, a: Extract<Action, { type: 'startMission' }>, beats: Beat[], missions: readonly MissionDef[]): GameState {
  const mission = selectableMissions(missions, beats).find((m) => m.id === a.mission);
  if (!mission) return s;
  const index = beats.findIndex((b) => b.id === mission.firstBeat);
  const base = mission.start ? buildStartState(mission.start, a.settings, a.name) : initialState(a.settings);
  return enterBeat(a.mission === 'm9' ? base : keepArcade(s, base), index, beats, a.now);
}

export function createReducer(beats: Beat[], missions: readonly MissionDef[] = MISSIONS) {
  return function reducer(s: GameState, a: Action): GameState {
    switch (a.type) {
      case 'newGame':
        return enterBeat(a.keep ? keepArcade(s, initialState(a.settings)) : initialState(a.settings), 0, beats, a.now);
      case 'startMission':
        return startMission(s, a, beats, missions);
      case 'load':
        return a.state;
      case 'reset':
        return initialState(s.settings);
      case 'setSettings': {
        const next = { ...s, settings: { ...s.settings, ...a.settings } };
        // Nach einem Stilwechsel zählt das Postfach im neuen Stil (Mission 4).
        return next.settings.style !== s.settings.style ? checkPhishing(next, beats, a.now) : next;
      }
      case 'emit':
        return emit(s, a.event, beats, a.now);
      case 'fail':
        return fail(s);
      case 'progress':
        return s.puzzle ? { ...s, puzzle: { ...s.puzzle, lastProgressAt: a.now } } : s;
      case 'collectClue': {
        if (s.clues.includes(a.id)) return { ...s, toast: 'toast.clue.duplicate' as const satisfies TextKey };
        const collected = {
          ...s,
          clues: [...s.clues, a.id],
          toast: 'toast.clue.collected' as const satisfies TextKey,
          puzzle: s.puzzle ? { ...s.puzzle, lastProgressAt: a.now } : s.puzzle,
        };
        return emit(emit(collected, 'clue.collected', beats, a.now), `clue.collected:${a.id}`, beats, a.now);
      }
      case 'attemptPassword': {
        const key = attemptKey(a.candidate).slice(0, LIMITS.candidate);
        const keep = (list: Attempt[]) => list.slice(-LIMITS.attempts);
        if (s.attempts.some((t) => t.key === key && t.result !== 'repeat')) {
          return { ...s, attempts: keep([...s.attempts, { key, result: 'repeat', code: 'repeat' }]) };
        }
        const r = evaluatePassword(a.candidate);
        const next = { ...s, attempts: keep([...s.attempts, { key, result: r.result, code: r.code }]) };
        if (r.result === 'success') return emit(next, 'login.success', beats, a.now);
        return fail(next);
      }
      case 'choose': {
        if (s.chosen[a.messageId]) return s;
        const chosen = { ...s, chosen: { ...s.chosen, [a.messageId]: a.choiceId } };
        return emit(chosen, `choice:${a.choiceId}`, beats, a.now);
      }
      case 'hintRequest':
        return s.puzzle ? { ...s, puzzle: requestHint(s.puzzle, a.now) } : s;
      case 'hintOffered':
        return s.puzzle ? { ...s, puzzle: { ...s.puzzle, offeredAtLevel: s.puzzle.level } } : s;
      case 'styleSuggested': {
        if (!s.puzzle) return s;
        const flag = styleSuggestedFlag(s.settings.style);
        const flags = s.flags.length < LIMITS.items ? addUnique(s.flags, flag) : s.flags; // Platz ist reserviert
        return { ...s, flags, puzzle: { ...s.puzzle, styleSuggested: true } };
      }
      case 'setName':
        return emit({ ...s, name: a.name.slice(0, LIMITS.name), overlay: s.overlay === 'name' ? null : s.overlay }, 'name.chosen', beats, a.now);
      case 'openedApp':
        return { ...s, newApps: s.newApps.filter((x) => x !== a.app) };
      case 'readHandbook':
        return { ...s, newHandbook: s.newHandbook.filter((x) => x !== a.id) };
      case 'readConv': {
        // Nie zurück und nie über die Zahl der Nachrichten hinaus (design.md D6/D13).
        const old = Object.hasOwn(s.readUpTo, a.conv) ? (s.readUpTo[a.conv] ?? 0) : 0;
        const n = Math.min(Math.max(old, Math.floor(Number.isFinite(a.n) ? a.n : 0)), messageCount(s, a.conv));
        return n === old ? s : { ...s, readUpTo: { ...s.readUpTo, [a.conv]: n } };
      }
      case 'reportSent': {
        // Nur bekannte Berichte und Optionen, jeder Bericht höchstens einmal (design.md D17).
        const def = Object.hasOwn(REPORTS, a.id) ? REPORTS[a.id] : undefined;
        if (!def || s.sentReports.some((r) => r.id === a.id) || s.sentReports.length >= LIMITS.items) return s;
        // Nur ein freigegebenes Formular (Review Kann 11); Mission 1 kennt kein `report.def:mika` aus alten Ständen.
        if (a.id !== 'mika' && !s.flags.includes(`report.def:${a.id}`)) return s;
        const known = new Set(def.sections.flatMap((sec) => sec.options.map((o) => o.id)));
        const options = [...new Set(a.options)].filter((o) => known.has(o));
        return { ...s, sentReports: [...s.sentReports, { id: a.id, options }] };
      }
      case 'readMail':
        if (!s.mails.includes(a.id) || s.readMails.includes(a.id) || s.readMails.length >= LIMITS.items) return s;
        return { ...s, readMails: [...s.readMails, a.id] };
      case 'seeClues': {
        const n = Math.min(Math.floor(a.n), s.clues.length);
        return Number.isFinite(n) && n > s.cluesSeen ? { ...s, cluesSeen: n } : s;
      }
      case 'block':
        return { ...s, blocked: addUnique(s.blocked, a.conv) };
      case 'closeOverlay': {
        if (!s.overlay) return s;
        const id = s.overlay;
        const closed = emit({ ...s, overlay: null }, `overlay.closed:${id}`, beats, a.now);
        const mission = /^mission-(m\d+)-end$/.exec(id)?.[1];
        return mission ? emit(closed, MISSION_CLOSED_EVENT(mission as MissionId), beats, a.now) : closed;
      }
      case 'terminalRun': {
        // Wartet das Terminal auf einen Zugang, endet das Warten still: Eine Eingabe hier ist nie ein Zugang (design.md D2).
        const s0: GameState = s.login ? { ...s, login: null } : s;
        const r = runCommand(a.raw, s0.terminal, {
          commands: s.commands,
          flags: s.flags,
          name: s.name,
          style: s.settings.style,
          remote: s.remote,
          net: s.net,
          crypto: s.crypto,
          clues: s.clues,
          access: s.access,
          handbook: s.handbook,
          beat: beats[s.beat]?.id,
          ownCwd: s.ownCwd,
        });
        let next: GameState = { ...s0, terminal: r.terminal, remote: applyRemote(s.remote, r.remote), net: applyNet(s, r.net), crypto: applyCrypto(s.crypto, r.crypto) };
        if (r.logout) next = endSession(next);
        // Eigener Laptop: `cd` in der Übungskiste; mit einer Anmeldung geht es wieder im Home-Ordner los.
        if (r.ownCwd) next = { ...next, ownCwd: r.ownCwd };
        if (r.login) next = { ...next, ownCwd: undefined };
        if (r.login && !next.remote) {
          // Erster Wartezustand in einem Anmelde-Schritt: ein Tipp auf den Passwort-Manager (hint-system, design.md D9).
          next = { ...next, login: r.login };
          // Ein laufender Tipp (etwa der Chat-Tipp nach dem Annehmen) bleibt, bis er gesehen ist; danach folgt der
          // Anmelde-Tipp (Review S1, Vorrangregel aus attention-highlight).
          if (!next.tip) next = loginTip(next, beats);
        }
        // Höchstens ein Fehlversuch je Eingabe (unbekannter Befehl oder Pfad, falscher Schlüssel).
        if (r.failed || r.events.some(isCryptoFailEvent)) next = fail(next);
        return r.events.reduce((acc, ev) => emit(acc, ev, beats, a.now), next);
      }
      case 'mapFlag':
        return mapFlag(s, a.id, beats, a.now);
      case 'mailMark':
        return mailMark(s, a.id, beats, a.now);
      case 'loginInsert':
        return loginInsert(s, a.access, beats, a.now);
      case 'loginTyped':
        // Nur die Antwort, nie der Text: Er kam gar nicht erst hier an (design.md D2). Kein Fehlversuch.
        return s.login ? appendLines(s, [{ kind: 'err', key: 'login.typed' }]) : s;
      case 'loginAbort':
        return s.login ? appendLines({ ...s, login: null, tip: s.tip === LOGIN_TIP ? null : s.tip }, [{ kind: 'out', key: 'login.aborted' }]) : s;
      case 'setMarks':
        return validMarks(a.task, a.items) ? { ...s, marks: { ...s.marks, [a.task]: [...a.items] } } : s;
      case 'setDial':
        return validDial(a.dial, a.value) ? { ...s, dials: { ...s.dials, [a.dial]: a.value } } : s;
      case 'feedAnswer':
        return feedAnswer(s, a.topic, beats, a.now);
      case 'feedApply':
        return feedApply(s, a, beats, a.now);
      case 'feedRound':
        return feedRound(s, beats, a.now);
      case 'boxCheck':
        return boxCheck(s, a.cards, beats, a.now);
      case 'pruefPlace':
      case 'pruefCheck':
      case 'probelauf':
      case 'pruefWahl':
        return pruefstandAction(s, a, { emit: (x, event) => emit(x, event, beats, 'now' in a ? a.now : 0), fail });
      case 'arcadePlayed':
      case 'arcadeClaim':
      case 'arcadePlace':
      case 'arcadeLimit':
      case 'arcadeMoves':
      case 'arcadeSend':
        return arcadeAction(s, a, beats[s.beat]?.id, (x, event) => emit(x, event, beats, a.now));
      case 'dismissTip':
        // Wartet das Terminal noch, kommt nach dem gesehenen Tipp der Anmelde-Tipp (Review S1).
        return s.login && s.tip !== LOGIN_TIP ? loginTip({ ...s, tip: null }, beats) : { ...s, tip: null };
      case 'toast':
        return { ...s, toast: a.text };
    }
  };
}

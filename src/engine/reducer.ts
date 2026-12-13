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
import { CRYPTO_EVENTS, isCryptoFailEvent, NET_EVENTS, type AppId, type CryptoState, type Attempt, type Beat, type ChoiceId, type Conditional, type ConvId, type Effect, type GameState, type MissionDef, type MissionId, type NetState, type RemoteState, type Settings } from './types';

export const RANKS = ['Signal', 'Spark', 'Glow', 'Flare', 'Neon'] as const;

export { DEFAULT_SETTINGS, initialState } from './initial';

export type Action =
  | { type: 'newGame'; settings: Settings; now: number }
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
  | { type: 'dismissTip' }
  | { type: 'toast'; text: TextKey | null };

/** Plätze am Ende der Flag-Liste, die nur die Stilwechsel-Merker nutzen dürfen (`style.suggested:<stil>`). */
const RESERVED_FLAGS = 3;

const addUnique = <T,>(list: T[], item: T): T[] => (list.includes(item) ? list : [...list, item]);

/** Overlay-ID des kombinierten Abschlusses einer Mission (`rank` mit `final`, design.md A8). */
export const finalOverlayId = (rank: number) => `mission-${rank}-end`;

/** Gelten alle Bedingungen eines Effekts? (design.md A1) */
export function conditionsMet(flags: readonly string[], cond: Conditional['if']): boolean {
  if (!cond) return true;
  return (Array.isArray(cond) ? cond : [cond]).every((c) => flags.includes(c.flag) !== !!c.not);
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

function applyEffect(s: GameState, e: Effect, now: number): GameState {
  if (!conditionsMet(s.flags, e.if)) return s;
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
      return { ...s, rank: e.rank, overlay: e.final ? finalOverlayId(e.rank) : `rank-${e.rank}` };
    case 'overlay':
      return { ...s, overlay: e.id };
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
    case 'connect': {
      const host = HOSTS[e.host];
      if (!host) return s;
      const crypto = s.crypto ?? EMPTY_CRYPTO;
      // Schon verbunden: nichts ändern (Pfad, Prozesse, repariertes Netz bleiben; Mission 4, design.md A2).
      if (s.remote?.host === e.host) return { ...s, crypto };
      const lines = [...s.terminal.lines, { kind: 'out' as const, key: 'connected', params: { host: e.host } }].slice(-LIMITS.terminalLines);
      return {
        ...s,
        remote: { host: e.host, cwd: host.home, killed: [], granted: [] },
        // Ein Rechner mit Netz bringt sein Netz mit (Mission 3); sonst gibt es keins.
        net: host.net ? initialNetState(host.net) : null,
        crypto,
        terminal: { ...s.terminal, lines },
      };
    }
    case 'grant':
      if (!s.remote || s.remote.granted.includes(e.path) || s.remote.granted.length >= LIMITS.items || e.path.length > LIMITS.string) return s;
      return { ...s, remote: { ...s.remote, granted: [...s.remote.granted, e.path] } };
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
    state = enterBeat(state, state.beat + 1, beats, now);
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
  return enterBeat(base, index, beats, a.now);
}

export function createReducer(beats: Beat[], missions: readonly MissionDef[] = MISSIONS) {
  return function reducer(s: GameState, a: Action): GameState {
    switch (a.type) {
      case 'newGame':
        return enterBeat(initialState(a.settings), 0, beats, a.now);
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
        return emit({ ...s, overlay: null }, `overlay.closed:${id}`, beats, a.now);
      }
      case 'terminalRun': {
        const r = runCommand(a.raw, s.terminal, {
          commands: s.commands,
          flags: s.flags,
          name: s.name,
          style: s.settings.style,
          remote: s.remote,
          net: s.net,
          crypto: s.crypto,
          clues: s.clues,
        });
        let next: GameState = { ...s, terminal: r.terminal, remote: applyRemote(s.remote, r.remote), net: applyNet(s, r.net), crypto: applyCrypto(s.crypto, r.crypto) };
        // Höchstens ein Fehlversuch je Eingabe (unbekannter Befehl oder Pfad, falscher Schlüssel).
        if (r.failed || r.events.some(isCryptoFailEvent)) next = fail(next);
        return r.events.reduce((acc, ev) => emit(acc, ev, beats, a.now), next);
      }
      case 'mapFlag':
        return mapFlag(s, a.id, beats, a.now);
      case 'mailMark':
        return mailMark(s, a.id, beats, a.now);
      case 'dismissTip':
        return { ...s, tip: null };
      case 'toast':
        return { ...s, toast: a.text };
    }
  };
}

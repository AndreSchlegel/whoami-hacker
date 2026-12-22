import type { Beat } from '../../../engine/types';
import { AGPC_PATHS, AUTOSTART_LINE } from '../agpc';

/** Beats: Mission 2 „Unter der Oberfläche“. */
export const M2_BEATS: Beat[] = [
  {
    // Nach dem Abschluss von Mission 1 wartet eine ungelesene Mail, ohne Countdown. Chat, Browser und Pinnwand schaltet
    // der Beat selbst frei (idempotent; wichtig beim Direkteinstieg, Missionsauswahl D7.2).
    id: 'm2-post',
    task: 'task.post',
    focus: 'mail',
    enter: [
      { type: 'unlockApp', app: 'chat' },
      { type: 'unlockApp', app: 'browser' },
      { type: 'unlockApp', app: 'pinnwand' },
      { type: 'addMail', id: 'ag-anfrage' },
      { type: 'tip', textId: 'tip.m2.mail' },
    ],
    until: ['mail.action:ag-anfrage'],
  },
  {
    // „Auftrag annehmen“: Zugang in den Passwort-Manager, Dateien-App, erste Befehle. Verbunden wird nicht (remote-login).
    // Geht direkt in den Anmelde-Beat über.
    id: 'm2-auftrag',
    time: { day: 3, at: '16:20' },
    task: 'task.m2-auftrag',
    focus: 'chat',
    enter: [
      { type: 'shareAccess', id: 'm2-ag-pc' },
      { type: 'unlockApp', app: 'dateien' },
      { type: 'unlockApp', app: 'terminal' },
      { type: 'unlockCommand', cmd: 'verbinde' },
      { type: 'unlockCommand', cmd: 'trennen' },
      { type: 'unlockCommand', cmd: 'pwd' },
      { type: 'unlockCommand', cmd: 'ls' },
      { type: 'unlockCommand', cmd: 'cd' },
      { type: 'unlockCommand', cmd: 'cat' },
      { type: 'unlockHandbook', id: 'dateien-pfade' },
      // Teamseite zum Prüfen von Raptor (beim Direkteinstieg neu, sonst schon seit dem Prolog frei).
      { type: 'unlockPage', page: 'neon-team' },
      // Erinnerung an die Bericht-Wahl aus Mission 1 (E5); beim Direkteinstieg ein neutraler Satz.
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.memory.group', if: { flag: 'report.group' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.memory.sent', if: [{ flag: 'report.sent' }, { flag: 'report.group', not: true }] },
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.memory.neutral', if: [{ flag: 'report.sent', not: true }, { flag: 'report.group', not: true }] },
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.raptor' },
      { type: 'message', conv: 'nyx', textId: 'raptor.m2.hello', from: 'raptor' },
      { type: 'message', conv: 'nyx', textId: 'intro.dateien' },
      // Genau ein Ziel leuchtet: der NEON-Chat, wo Raptor wartet (design.md D7).
      { type: 'tip', textId: 'tip.m2.chat' },
    ],
    until: ['mail.action:ag-anfrage'],
  },
  {
    // Erste Fernanmeldung (design.md D5/D6): erledigt nur durch eine Anmeldung in diesem Beat oder eine schon bestehende.
    id: 'm2-anmelden',
    time: { day: 3, at: '16:24' },
    task: 'task.m2-anmelden',
    focus: 'terminal',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.anmelden' },
      { type: 'puzzle', id: 'login-ag' },
      { type: 'flag', flag: 'm2.angemeldet', if: { session: 'ag-pc' } },
    ],
    on: { 'login.ok:ag-pc': [{ type: 'flag', flag: 'm2.angemeldet' }] },
    until: ['m2.angemeldet'],
  },
  {
    id: 'm2-finden',
    time: { day: 3, at: '16:28' },
    task: 'task.m2-finden',
    focus: 'dateien',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.finden' },
      { type: 'puzzle', id: 'find-file' },
    ],
    until: [`file.read:${AGPC_PATHS.probleme}`],
  },
  {
    id: 'm2-versteckt',
    time: { day: 3, at: '16:37' },
    task: 'task.m2-versteckt',
    focus: 'terminal',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.versteckt' },
      { type: 'puzzle', id: 'hidden' },
    ],
    on: {
      'terminal:ls-a': [
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.lsa', if: { flag: 'nyx.m2.lsa', not: true } },
        { type: 'unlockHandbook', id: 'versteckte-dateien' },
        { type: 'flag', flag: 'nyx.m2.lsa' },
      ],
    },
    until: [`file.read:${AGPC_PATHS.config}`, `file.read:${AGPC_PATHS.log}`],
  },
  {
    // Die Grenze vor dem Hack (O3): keine Hinweisstufen, keine Fehlversuche (hint-system).
    id: 'm2-grenze',
    time: { day: 3, at: '16:45' },
    task: [{ text: 'task.m2-grenze.lesen', if: { flag: 'grenze.fragen' } }, { text: 'task.m2-grenze' }],
    focus: [{ app: 'terminal', if: { flag: 'grenze.fragen' } }, { app: 'chat' }],
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.logins' },
      { type: 'message', conv: 'nyx', textId: 'raptor.m2.trick', from: 'raptor' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.grenze', choices: ['grenze-trick', 'grenze-fragen', 'grenze-melden'] },
      { type: 'puzzle', id: 'grenze' },
      { type: 'tip', textId: 'tip.m2.grenze' },
    ],
    on: {
      // (a) Wird nie ausgeführt. Danach stehen nur noch (b) und (c) zur Wahl.
      'choice:grenze-trick': [
        { type: 'flag', flag: 'grenze.trick' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.trick' },
        { type: 'message', conv: 'nyx', textId: 'raptor.m2.einlenken', from: 'raptor' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.grenze.again', choices: ['grenze-fragen', 'grenze-melden'] },
      ],
      // (b) Lena erlaubt nur die Kopie; erledigt erst nach dem Lesen, damit der Bericht nur Gesehenes nennt.
      'choice:grenze-fragen': [
        { type: 'flag', flag: 'grenze.fragen' },
        { type: 'grant', path: AGPC_PATHS.kopie },
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.fragen' },
      ],
      [`file.read:${AGPC_PATHS.logins}`]: [
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.kopie', if: { flag: 'grenze.kopie', not: true } },
        { type: 'flag', flag: 'grenze.kopie' },
        { type: 'flag', flag: 'grenze.done' },
      ],
      // (c) Gleichwertig: erledigt mit der Wahl.
      'choice:grenze-melden': [
        { type: 'flag', flag: 'grenze.melden' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.melden' },
        { type: 'flag', flag: 'grenze.done' },
      ],
    },
    until: ['grenze.done'],
  },
  {
    // Hack-Moment im Fenster, kein Overlay. Das Handbuch wird hier gebraucht (handbook: Nachschlagen wird gebraucht).
    id: 'm2-prozess',
    time: { day: 3, at: '16:52' },
    task: 'task.m2-prozess',
    focus: 'terminal',
    enter: [
      { type: 'unlockHandbook', id: 'prozesse' },
      { type: 'unlockCommand', cmd: 'ps' },
      { type: 'unlockCommand', cmd: 'kill' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.prozess' },
      { type: 'puzzle', id: 'process' },
    ],
    on: {
      'process.killed:skingen': [
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.gestoppt' },
        { type: 'message', conv: 'nyx', textId: 'raptor.m2.jubel', from: 'raptor' },
      ],
    },
    until: ['process.killed:skingen'],
  },
  {
    // Bericht und Check im selben Fenster. Zu Beginn läuft die freiwillige Autostart-Challenge als Rätsel (D5, mit
    // Hinweisen); sobald sie gelöst ist oder der Bericht geöffnet wird, gelten die Bericht-Hinweise. Lösbar bis zum Abschicken.
    id: 'm2-bericht',
    time: { day: 3, at: '17:01' },
    task: [{ text: 'task.bericht.check', if: { flag: 'report.sent:ag' } }, { text: 'task.bericht' }],
    focus: 'mail',
    enter: [
      { type: 'report', id: 'ag' },
      { type: 'unlockCommand', cmd: 'grep' },
      { type: 'unlockHandbook', id: 'gratis-cheats' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.bericht' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.challenge' },
      { type: 'puzzle', id: 'autostart' },
    ],
    on: {
      [`grep.match:${AGPC_PATHS.autostart}:${AUTOSTART_LINE}`]: [
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.challenge.ok', if: [{ flag: 'challenge.autostart', not: true }, { flag: 'report.sent:ag', not: true }] },
        {
          type: 'puzzle',
          id: 'report-ag',
          if: [{ flag: 'challenge.autostart', not: true }, { flag: 'report.opened:ag', not: true }, { flag: 'report.sent:ag', not: true }],
        },
        { type: 'flag', flag: 'challenge.autostart', if: { flag: 'report.sent:ag', not: true } },
      ],
      'report.opened:ag': [{ type: 'puzzle', id: 'report-ag', if: { flag: 'challenge.autostart', not: true } }],
      'report.sent:ag': [
        { type: 'message', conv: 'nyx', textId: 'nyx.m2.bericht.ok' },
        // Die Antwort kommt per Mail, ohne Aktionsknopf (design.md D17).
        { type: 'addMail', id: 'reply-ag' },
      ],
    },
    until: ['report.sent:ag', 'check.closed:ag'],
  },
  {
    // Abmelden als eigener Schritt nach Bericht und Check (design.md D5). Schon abgemeldet: sofort erledigt.
    id: 'm2-abmelden',
    time: { day: 3, at: '17:06' },
    task: 'task.m2-abmelden',
    focus: 'terminal',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.abmelden', if: { session: 'ag-pc' } },
      { type: 'puzzle', id: 'logout' },
      { type: 'flag', flag: 'm2.abgemeldet', if: { session: 'own' } },
    ],
    on: { 'logout:ag-pc': [{ type: 'flag', flag: 'm2.abgemeldet' }] },
    until: ['m2.abgemeldet'],
  },
  {
    // Ein einziges Overlay am Ende: Rang Glow, Werkzeuge, Export-Code, Pause. Frau Demir beendet die Freigabe.
    id: 'm2-glow',
    time: { day: 3, at: '17:08' },
    enter: [
      { type: 'revokeAccess', id: 'm2-ag-pc' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.ende' },
      { type: 'rank', rank: 2, final: true },
    ],
    until: ['overlay.closed:mission-2-end'],
  },
];

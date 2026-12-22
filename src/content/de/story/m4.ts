import type { Beat } from '../../../engine/types';
import { CHALLENGE_FLAG, CLUE_KEY, HASH_OPEN_FLAG, KEY_OPEN_FLAG, UEBERGABE_FLAG } from '../uebergabe';
import { KISTE_INBOX } from '../postfach';

/** Beats: Mission 4 „Geheimbotschaften“. */
export const M4_BEATS: Beat[] = [
  {
    // Kein Zeitdruck: Die Mail wartet. Chat, Browser, Pinnwand und Dateien idempotent (Direkteinstieg); Bericht erst in Beat 7.
    id: 'm4-post',
    task: 'task.post',
    focus: 'mail',
    enter: [
      { type: 'unlockApp', app: 'chat' },
      { type: 'unlockApp', app: 'browser' },
      { type: 'unlockApp', app: 'pinnwand' },
      { type: 'unlockApp', app: 'dateien' },
      { type: 'addMail', id: 'kiste-uebergabe' },
      { type: 'tip', textId: 'tip.m4.mail' },
    ],
    until: ['mail.action:kiste-uebergabe'],
  },
  {
    // „Auftrag annehmen“: neuer Zugang zum kiste-pc (das reparierte Netz bleibt), Übergabe sichtbar, Kryptolabor mit Caesar.
    id: 'm4-auftrag',
    time: { day: 7, at: '15:10' },
    task: 'task.m4-auftrag',
    focus: 'chat',
    enter: [
      { type: 'shareAccess', id: 'm4-kiste-ag' },
      { type: 'unlockCommand', cmd: 'verbinde' },
      { type: 'unlockCommand', cmd: 'trennen' },
      { type: 'flag', flag: UEBERGABE_FLAG },
      { type: 'unlockApp', app: 'terminal' },
      { type: 'unlockApp', app: 'kryptolabor' },
      { type: 'unlockCommand', cmd: 'caesar' },
      { type: 'unlockCommand', cmd: 'haeufigkeit' },
      { type: 'unlockHandbook', id: 'caesar' },
      // Teamseite zum Prüfen von Kiwi (beim Direkteinstieg neu, sonst schon frei).
      { type: 'unlockPage', page: 'neon-team' },
      // Erinnerung an die Grenz-Wahl aus Mission 3 (D9, E5); ohne Wahl (Direkteinstieg) entfällt sie.
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.memory.scan', if: { flag: 'm3.grenze.scan' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.memory.aushang', if: [{ flag: 'm3.grenze.aushang' }, { flag: 'm3.grenze.scan', not: true }] },
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.memory.melden', if: [{ flag: 'm3.grenze.melden' }, { flag: 'm3.grenze.scan', not: true }] },
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.kiwi' },
      { type: 'message', conv: 'nyx', textId: 'kiwi.m4.hello', from: 'kiwi' },
      { type: 'message', conv: 'nyx', textId: 'pixel.m4.hello', from: 'pixel' },
      // Einführungskarte nach beiden Grüßen, damit sie nicht zwischen Kiwi und Pixel steht (topic-intros).
      { type: 'message', conv: 'nyx', textId: 'intro.verschluesselung' },
      // Genau ein Ziel leuchtet: der NEON-Chat; das Kryptolabor trägt nur „Neu“.
      { type: 'tip', textId: 'tip.m4.chat' },
    ],
    until: ['mail.action:kiste-uebergabe'],
  },
  {
    // Anmelden mit dem neuen Zugang: Die Anmeldung aus Mission 3 zählt nicht (eigenes Flag, design.md D6).
    id: 'm4-anmelden',
    time: { day: 7, at: '15:14' },
    task: 'task.m4-anmelden',
    focus: 'terminal',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.anmelden', if: { flag: 'login.learned' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.anmelden.kiste.m4', if: { flag: 'login.learned', not: true } },
      { type: 'puzzle', id: 'login-kiste' },
      { type: 'flag', flag: 'm4.angemeldet', if: { session: 'kiste-pc' } },
    ],
    on: { 'login.ok:kiste-pc': [{ type: 'flag', flag: 'm4.angemeldet' }] },
    until: ['m4.angemeldet'],
  },
  {
    id: 'm4-notiz',
    time: { day: 7, at: '15:18' },
    task: 'task.m4-notiz',
    focus: 'kryptolabor',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'kiwi.m4.notiz', from: 'kiwi' },
      { type: 'puzzle', id: 'caesar' },
    ],
    until: ['caesar.read:notiz'],
  },
  {
    // Vergleichen erst jetzt (Flag zusätzlich zum Befehl, falls ein Spielstand ihn früher kennt).
    id: 'm4-pruefsumme',
    time: { day: 7, at: '15:27' },
    task: 'task.m4-pruefsumme',
    focus: 'kryptolabor',
    enter: [
      { type: 'flag', flag: HASH_OPEN_FLAG },
      { type: 'unlockCommand', cmd: 'pruefsumme' },
      { type: 'unlockHandbook', id: 'pruefsummen' },
      { type: 'message', conv: 'nyx', textId: 'kiwi.m4.pruefsumme', from: 'kiwi' },
      { type: 'puzzle', id: 'pruefsumme' },
    ],
    until: ['hash.match:backup', 'hash.diff:backup-neu'],
  },
  {
    // Postfach der Kiste als zweite Ansicht der Mail-App; Kiwis Satz zu gehashten Passwörtern (D7).
    id: 'm4-postfach',
    time: { day: 7, at: '15:36' },
    task: 'task.m4-postfach',
    focus: 'mail',
    enter: [
      { type: 'flag', flag: KISTE_INBOX.flag },
      { type: 'unlockHandbook', id: 'phishing' },
      { type: 'message', conv: 'nyx', textId: 'kiwi.m4.postfach', from: 'kiwi' },
      { type: 'message', conv: 'nyx', textId: 'kiwi.m4.hashpw', from: 'kiwi' },
      { type: 'puzzle', id: 'phishing' },
      { type: 'tip', textId: 'tip.m4.postfach' },
    ],
    until: ['phish.done'],
  },
  {
    // Raptors Grenz-Moment (D8): keine Hinweisstufen, keine Fehlversuche.
    id: 'm4-grenze',
    time: { day: 7, at: '15:44' },
    task: 'task.m4-grenze',
    focus: 'chat',
    enter: [
      { type: 'addMail', id: 'kiste-frage' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.grenze', choices: ['m4-grenze-lahmlegen', 'm4-grenze-melden', 'm4-grenze-warnen'] },
      { type: 'puzzle', id: 'grenze-m4' },
      { type: 'tip', textId: 'tip.m4.grenze' },
    ],
    on: {
      // (a) Wird nie ausgeführt. Raptor zieht selbst die Grenze; danach nur noch (b) und (c). Das Flag bleibt (E5).
      'choice:m4-grenze-lahmlegen': [
        { type: 'flag', flag: 'm4.grenze.lahmlegen' },
        { type: 'message', conv: 'nyx', textId: 'raptor.m4.stopp', from: 'raptor' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.lahmlegen' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.grenze.again', choices: ['m4-grenze-melden', 'm4-grenze-warnen'] },
      ],
      'choice:m4-grenze-melden': [
        { type: 'flag', flag: 'm4.grenze.melden' },
        { type: 'message', conv: 'nyx', textId: 'raptor.m4.melden', from: 'raptor' },
        { type: 'flag', flag: 'm4.grenze.done' },
      ],
      'choice:m4-grenze-warnen': [
        { type: 'flag', flag: 'm4.grenze.warnen' },
        { type: 'message', conv: 'nyx', textId: 'raptor.m4.warnen', from: 'raptor' },
        { type: 'flag', flag: 'm4.grenze.done' },
      ],
    },
    until: ['m4.grenze.done'],
  },
  {
    // Hack-Moment im Fenster („ENTSCHLÜSSELT“), kein Overlay. Wissensfragen (a) und (c) zählen als Fehlversuch.
    id: 'm4-schluessel',
    time: { day: 7, at: '15:53' },
    task: [{ text: 'task.m4-schluessel.backup', if: { flag: 'choice:m4-schluessel-telefon' } }, { text: 'task.m4-schluessel' }],
    focus: [{ app: 'kryptolabor', if: { flag: 'choice:m4-schluessel-telefon' } }, { app: 'chat' }],
    enter: [
      { type: 'flag', flag: KEY_OPEN_FLAG },
      { type: 'unlockCommand', cmd: 'entschluessele' },
      { type: 'unlockHandbook', id: 'schluessel' },
      { type: 'message', conv: 'nyx', textId: 'kiwi.m4.schluessel', from: 'kiwi' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.schluessel', choices: ['m4-schluessel-mail', 'm4-schluessel-telefon', 'm4-schluessel-alle'] },
      { type: 'puzzle', id: 'schluessel' },
    ],
    on: {
      'choice:m4-schluessel-mail': [
        { type: 'fail' },
        { type: 'message', conv: 'nyx', textId: 'kiwi.m4.schluessel.mail', from: 'kiwi' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.schluessel.again', choices: ['m4-schluessel-telefon', 'm4-schluessel-alle'], if: { flag: 'choice:m4-schluessel-alle', not: true } },
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.schluessel.again', choices: ['m4-schluessel-telefon'], if: { flag: 'choice:m4-schluessel-alle' } },
      ],
      'choice:m4-schluessel-alle': [
        { type: 'fail' },
        { type: 'message', conv: 'nyx', textId: 'kiwi.m4.schluessel.alle', from: 'kiwi' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.schluessel.again', choices: ['m4-schluessel-mail', 'm4-schluessel-telefon'], if: { flag: 'choice:m4-schluessel-mail', not: true } },
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.schluessel.again', choices: ['m4-schluessel-telefon'], if: { flag: 'choice:m4-schluessel-mail' } },
      ],
      'choice:m4-schluessel-telefon': [
        { type: 'clue', id: CLUE_KEY },
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.telefon' },
      ],
      'decrypt.ok:backup': [
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.decrypt' },
        { type: 'message', conv: 'nyx', textId: 'kiwi.m4.decrypt', from: 'kiwi' },
      ],
    },
    until: ['decrypt.ok:backup'],
  },
  {
    // Bericht und Check im selben Fenster. Die freiwillige Challenge `gruss` wirkt nur hier und nur bis zum Abschicken.
    id: 'm4-bericht',
    time: { day: 7, at: '16:05' },
    task: [{ text: 'task.bericht.check', if: { flag: 'report.sent:botschaften' } }, { text: 'task.bericht' }],
    focus: 'mail',
    enter: [
      { type: 'report', id: 'botschaften' },
      { type: 'flag', flag: CHALLENGE_FLAG },
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.bericht' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.challenge' },
      { type: 'puzzle', id: 'gruss' },
    ],
    on: {
      'caesar.read:gruss': [
        { type: 'message', conv: 'nyx', textId: 'kiwi.m4.gruss', from: 'kiwi', if: [{ flag: 'challenge.gruss', not: true }, { flag: 'report.sent:botschaften', not: true }] },
        {
          type: 'puzzle',
          id: 'report-botschaften',
          if: [{ flag: 'challenge.gruss', not: true }, { flag: 'report.opened:botschaften', not: true }, { flag: 'report.sent:botschaften', not: true }],
        },
        { type: 'flag', flag: 'challenge.gruss', if: { flag: 'report.sent:botschaften', not: true } },
      ],
      'report.opened:botschaften': [{ type: 'puzzle', id: 'report-botschaften', if: { flag: 'challenge.gruss', not: true } }],
      'report.sent:botschaften': [
        { type: 'message', conv: 'nyx', textId: 'nyx.m4.bericht.ok' },
        { type: 'addMail', id: 'reply-botschaften' },
      ],
    },
    until: ['report.sent:botschaften', 'check.closed:botschaften'],
  },
  {
    id: 'm4-abmelden',
    time: { day: 7, at: '16:10' },
    task: 'task.m4-abmelden',
    focus: 'terminal',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.abmelden', if: { session: 'kiste-pc' } },
      { type: 'puzzle', id: 'logout' },
      { type: 'flag', flag: 'm4.abgemeldet', if: { session: 'own' } },
    ],
    on: { 'logout:kiste-pc': [{ type: 'flag', flag: 'm4.abgemeldet' }] },
    until: ['m4.abgemeldet'],
  },
  {
    // Ein einziges Overlay am Ende: Rang Neon, Werkzeuge, Rückblick, Export-Code, Pause, Ausblick ohne Druck (D12).
    // Herr Okafor beendet die Freigabe.
    id: 'm4-neon',
    time: { day: 7, at: '16:12' },
    enter: [
      { type: 'revokeAccess', id: 'm4-kiste-ag' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.ende' },
      { type: 'rank', rank: 4, final: true },
    ],
    until: ['overlay.closed:mission-4-end'],
  },
];

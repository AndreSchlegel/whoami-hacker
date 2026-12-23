import type { Beat } from '../../../engine/types';
import { DNS_CHANGE_FLAG, KISTE } from '../kiste';

/** Beats: Mission 3 „Wege durchs Netz“. */
export const M3_BEATS: Beat[] = [
  {
    // Nach dem Abschluss von Mission 2 wartet eine ungelesene Mail, ohne Countdown. Chat, Browser und Pinnwand schaltet
    // der Beat selbst frei (idempotent, Direkteinstieg). Den Bericht schaltet erst Beat 6 frei, zusammen mit `kiste`.
    id: 'm3-post',
    task: 'task.post',
    focus: 'mail',
    enter: [
      { type: 'unlockApp', app: 'chat' },
      { type: 'unlockApp', app: 'browser' },
      { type: 'unlockApp', app: 'pinnwand' },
      { type: 'addMail', id: 'kiste-anfrage' },
      { type: 'tip', textId: 'tip.m3.mail' },
    ],
    until: ['mail.action:kiste-anfrage'],
  },
  {
    // „Auftrag annehmen“: Zugang zum kiste-pc, Netzwerkkarte, erste Netz-Befehle. Geht direkt in den Anmelde-Beat über.
    id: 'm3-auftrag',
    time: { day: 5, at: '15:30' },
    task: 'task.m3-auftrag',
    focus: 'chat',
    enter: [
      { type: 'shareAccess', id: 'm3-kiste-netz' },
      // Idempotent; beim Direkteinstieg in Mission 3 sind sie schon im Startprofil.
      { type: 'unlockCommand', cmd: 'verbinde' },
      { type: 'unlockCommand', cmd: 'trennen' },
      { type: 'unlockApp', app: 'netzkarte' },
      { type: 'unlockApp', app: 'terminal' },
      { type: 'unlockApp', app: 'dateien' },
      { type: 'unlockCommand', cmd: 'ipconfig' },
      { type: 'unlockCommand', cmd: 'ping' },
      { type: 'unlockHandbook', id: 'ip-router' },
      // Teamseite zum Prüfen von Pixel (beim Direkteinstieg neu, sonst schon seit dem Prolog frei).
      { type: 'unlockPage', page: 'neon-team' },
      // Erinnerung an die Grenz-Wahl aus Mission 2 (D9, E5); ohne Wahl (Direkteinstieg) entfällt sie.
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.memory.trick', if: { flag: 'grenze.trick' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.memory.fragen', if: [{ flag: 'grenze.fragen' }, { flag: 'grenze.trick', not: true }] },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.memory.melden', if: [{ flag: 'grenze.melden' }, { flag: 'grenze.trick', not: true }, { flag: 'grenze.fragen', not: true }] },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.pixel' },
      { type: 'message', conv: 'nyx', textId: 'pixel.m3.hello', from: 'pixel' },
      { type: 'message', conv: 'nyx', textId: 'intro.netzwerk' },
      // Genau ein Ziel leuchtet: der NEON-Chat, wo Pixel wartet; die anderen neuen Apps tragen nur „Neu“.
      { type: 'tip', textId: 'tip.m3.chat' },
    ],
    until: ['mail.action:kiste-anfrage'],
  },
  {
    // Anmelden am kiste-pc: Wer es aus Mission 2 kennt, bekommt einen Satz, sonst die Erklärung (design.md D5).
    id: 'm3-anmelden',
    time: { day: 5, at: '15:34' },
    task: 'task.m3-anmelden',
    focus: 'terminal',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.anmelden', if: { flag: 'login.learned' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.anmelden.kiste.m3', if: { flag: 'login.learned', not: true } },
      { type: 'puzzle', id: 'login-kiste' },
      { type: 'flag', flag: 'm3.angemeldet', if: { session: 'kiste-pc' } },
    ],
    on: { 'login.ok:kiste-pc': [{ type: 'flag', flag: 'm3.angemeldet' }] },
    until: ['m3.angemeldet'],
  },
  {
    id: 'm3-orientieren',
    time: { day: 5, at: '15:38' },
    task: 'task.m3-orientieren',
    focus: 'terminal',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'pixel.m3.where', from: 'pixel' },
      { type: 'puzzle', id: 'where' },
    ],
    until: [`ping.ok:${KISTE.router}`],
  },
  {
    // Port-Rätsel: Das Handbuch „Ports“ wird hier gebraucht, „Scannen nur mit Erlaubnis“ kommt zusammen mit scan (R4).
    id: 'm3-geraete',
    time: { day: 5, at: '15:47' },
    task: 'task.m3-geraete',
    focus: 'netzkarte',
    enter: [
      { type: 'unlockHandbook', id: 'ports' },
      { type: 'unlockHandbook', id: 'scannen' },
      { type: 'unlockCommand', cmd: 'router' },
      { type: 'unlockCommand', cmd: 'scan' },
      { type: 'message', conv: 'nyx', textId: 'pixel.m3.geraete', from: 'pixel' },
      { type: 'puzzle', id: 'ports' },
    ],
    until: [`map.flagged:${KISTE.target}`],
  },
  {
    // Die Grenze vor dem Hack (D7): keine Hinweisstufen, keine Fehlversuche.
    id: 'm3-grenze',
    time: { day: 5, at: '15:55' },
    task: 'task.m3-grenze',
    focus: 'chat',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.cam' },
      { type: 'message', conv: 'nyx', textId: 'raptor.m3.scan', from: 'raptor' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.grenze', choices: ['m3-grenze-scan', 'm3-grenze-aushang', 'm3-grenze-melden'] },
      { type: 'puzzle', id: 'grenze-m3' },
      { type: 'tip', textId: 'tip.m3.grenze' },
    ],
    on: {
      // (a) Wird nie ausgeführt. Danach stehen nur noch (b) und (c) zur Wahl; das Flag bleibt stehen (E5).
      'choice:m3-grenze-scan': [
        { type: 'flag', flag: 'm3.grenze.scan' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m3.scan' },
        { type: 'message', conv: 'nyx', textId: 'raptor.m3.einlenken', from: 'raptor' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m3.grenze.again', choices: ['m3-grenze-aushang', 'm3-grenze-melden'] },
      ],
      // (b) und (c) sind gleichwertig und erledigen die Grenze mit der Wahl.
      'choice:m3-grenze-aushang': [
        { type: 'flag', flag: 'm3.grenze.aushang' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m3.aushang' },
        { type: 'flag', flag: 'm3.grenze.done' },
      ],
      'choice:m3-grenze-melden': [
        { type: 'flag', flag: 'm3.grenze.melden' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m3.melden' },
        { type: 'flag', flag: 'm3.grenze.done' },
      ],
    },
    until: ['m3.grenze.done'],
  },
  {
    // Hack-Moment im Fenster (Terminal „NAMEN WERDEN ÜBERSETZT“, Lichtpunkt im Streifen „Weg eines Namens“ über der Karte), kein Overlay.
    id: 'm3-dns',
    time: { day: 5, at: '16:04' },
    task: 'task.m3-dns',
    focus: 'terminal',
    enter: [
      { type: 'flag', flag: DNS_CHANGE_FLAG },
      { type: 'unlockHandbook', id: 'dns' },
      { type: 'unlockCommand', cmd: 'nslookup' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.dns', if: { flag: 'dns.fixed', not: true } },
      { type: 'puzzle', id: 'dns', if: { flag: 'dns.fixed', not: true } },
      // Schon repariert (z. B. alter Spielstand vor der Sperre): Wirkungen von `dns.fixed` idempotent nachholen.
      { type: 'unlockPage', page: 'kiste-home', if: { flag: 'dns.fixed' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.fixed', link: 'kiste-home', if: { flag: 'dns.fixed' } },
      { type: 'message', conv: 'nyx', textId: 'pixel.m3.fixed', from: 'pixel', if: { flag: 'dns.fixed' } },
    ],
    on: {
      [`dns.timeout:${KISTE.deadDns}`]: [
        { type: 'message', conv: 'nyx', textId: 'pixel.m3.timeout', from: 'pixel', if: { flag: 'pixel.m3.timeout', not: true } },
        { type: 'flag', flag: 'pixel.m3.timeout' },
      ],
      'dns.fixed': [
        { type: 'unlockPage', page: 'kiste-home' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m3.fixed', link: 'kiste-home' },
        { type: 'message', conv: 'nyx', textId: 'pixel.m3.fixed', from: 'pixel' },
      ],
    },
    until: ['dns.fixed'],
  },
  {
    // Bericht und Check im selben Fenster. Zu Beginn läuft die freiwillige Challenge `weg` (D5); sobald sie gelöst ist
    // oder der Bericht geöffnet wird, gelten die Bericht-Hinweise. Lösbar bis zum Abschicken, `until` hängt nicht an ihr.
    id: 'm3-bericht',
    time: { day: 5, at: '16:15' },
    task: [{ text: 'task.bericht.check', if: { flag: 'report.sent:kiste' } }, { text: 'task.bericht' }],
    focus: 'mail',
    enter: [
      { type: 'report', id: 'kiste' },
      { type: 'unlockCommand', cmd: 'traceroute' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.bericht' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.challenge' },
      { type: 'puzzle', id: 'weg' },
    ],
    on: {
      [`trace.done:${KISTE.web}`]: [
        { type: 'message', conv: 'nyx', textId: 'nyx.m3.challenge.ok', if: [{ flag: 'challenge.weg', not: true }, { flag: 'report.sent:kiste', not: true }] },
        {
          type: 'puzzle',
          id: 'report-kiste',
          if: [{ flag: 'challenge.weg', not: true }, { flag: 'report.opened:kiste', not: true }, { flag: 'report.sent:kiste', not: true }],
        },
        { type: 'flag', flag: 'challenge.weg', if: { flag: 'report.sent:kiste', not: true } },
      ],
      'report.opened:kiste': [{ type: 'puzzle', id: 'report-kiste', if: { flag: 'challenge.weg', not: true } }],
      'report.sent:kiste': [
        { type: 'message', conv: 'nyx', textId: 'nyx.m3.bericht.ok' },
        { type: 'addMail', id: 'reply-kiste' },
      ],
    },
    until: ['report.sent:kiste', 'check.closed:kiste'],
  },
  {
    id: 'm3-abmelden',
    time: { day: 5, at: '16:20' },
    task: 'task.m3-abmelden',
    focus: 'terminal',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.abmelden', if: { session: 'kiste-pc' } },
      { type: 'puzzle', id: 'logout' },
      { type: 'flag', flag: 'm3.abgemeldet', if: { session: 'own' } },
    ],
    on: { 'logout:kiste-pc': [{ type: 'flag', flag: 'm3.abgemeldet' }] },
    until: ['m3.abgemeldet'],
  },
  {
    // Ein einziges Overlay am Ende: Rang Flare, Werkzeuge, Export-Code, Pause. Herr Okafor beendet die Freigabe.
    id: 'm3-flare',
    time: { day: 5, at: '16:22' },
    enter: [
      { type: 'revokeAccess', id: 'm3-kiste-netz' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.ende' },
      { type: 'rank', rank: 3, final: true },
    ],
    until: ['overlay.closed:mission-3-end'],
  },
];

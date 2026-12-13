import type { Beat } from '../../engine/types';
import { AGPC_PATHS, AUTOSTART_LINE } from './agpc';
import { DNS_CHANGE_FLAG, KISTE } from './kiste';
import { CHALLENGE_FLAG, CLUE_KEY, HASH_OPEN_FLAG, KEY_OPEN_FLAG, UEBERGABE_FLAG } from './uebergabe';
import { KISTE_INBOX } from './postfach';

/**
 * Story von Prolog und Mission 1 bis 4 als Folge von Beats (siehe design.md, D4 Storyboard).
 * Texte stehen in `texts.ts` und werden über ihren Schlüssel angesprochen.
 */
export const BEATS: Beat[] = [
  // ───────────── Prolog „Die Nachricht“ ─────────────
  {
    id: 'p2-phone',
    time: { day: 1, at: '19:02' },
    task: 'task.p2-phone',
    focus: 'messages',
    enter: [
      { type: 'scene', scene: 'phone' },
      { type: 'unlockApp', app: 'messages' },
      { type: 'unlockApp', app: 'phoneBrowser' },
      { type: 'unlockPage', page: 'neon-home' },
      { type: 'unlockPage', page: 'neon-team' },
      { type: 'message', conv: 'ayla', textId: 'ayla.1' },
      { type: 'message', conv: 'ayla', textId: 'ayla.2', link: 'neon-home' },
      { type: 'tip', textId: 'tip.phone' },
    ],
    until: ['browser.visit:neon-home'],
  },
  {
    id: 'p3-hidden',
    task: 'task.p3-hidden',
    focus: 'phoneBrowser',
    enter: [{ type: 'puzzle', id: 'hidden-word' }],
    until: ['puzzle.solved:hidden-word'],
  },
  {
    id: 'p4-name',
    task: 'task.p4-name',
    enter: [{ type: 'overlay', id: 'name' }],
    until: ['name.chosen'],
  },
  {
    id: 'p5-nyx',
    time: { day: 1, at: '19:10' },
    task: [{ text: 'task.p5-nyx.andere', if: [{ flag: 'choice:verify-match' }, { flag: 'choice:fake-block', not: true }] }, { text: 'task.p5-nyx' }],
    focus: 'neon',
    enter: [
      { type: 'unlockApp', app: 'neon' },
      { type: 'message', conv: 'nyx', textId: 'nyx.hello' },
      { type: 'message', conv: 'nyx', textId: 'nyx.verify', choices: ['verify-match', 'verify-mismatch'] },
      { type: 'message', conv: 'fake', textId: 'fake.1' },
      { type: 'message', conv: 'fake', textId: 'fake.2', choices: ['fake-reply', 'fake-block'] },
      { type: 'puzzle', id: 'verify-nyx' },
    ],
    on: {
      'choice:verify-mismatch': [
        { type: 'fail' },
        { type: 'message', conv: 'nyx', textId: 'nyx.verify.retry', choices: ['verify-match', 'verify-mismatch'] },
      ],
      'choice:verify-match': [{ type: 'message', conv: 'nyx', textId: 'nyx.verify.ok' }],
      'choice:fake-reply': [
        { type: 'message', conv: 'nyx', textId: 'nyx.fake.intervene' },
        { type: 'message', conv: 'fake', textId: 'fake.3', choices: ['fake-block'] },
      ],
      'choice:fake-block': [
        { type: 'block', conv: 'fake' },
        { type: 'message', conv: 'nyx', textId: 'nyx.fake.explain' },
      ],
    },
    until: ['choice:verify-match', 'choice:fake-block'],
  },
  {
    id: 'p7-reallife',
    enter: [{ type: 'overlay', id: 'reallife' }],
    until: ['overlay.closed:reallife'],
  },
  {
    id: 'p8-kodex',
    time: { day: 1, at: '19:24' },
    task: 'task.p8-kodex',
    focus: 'neon',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.kodex.1' },
      { type: 'message', conv: 'nyx', textId: 'nyx.kodex.2' },
      { type: 'message', conv: 'nyx', textId: 'nyx.kodex.3', choices: ['kodex-accept'] },
    ],
    until: ['choice:kodex-accept'],
  },
  {
    id: 'p9-signal',
    time: { day: 1, at: '19:31' },
    enter: [
      { type: 'unlockHandbook', id: 'kodex' },
      { type: 'unlockHandbook', id: 'fake-kontakte' },
      { type: 'message', conv: 'nyx', textId: 'nyx.laptop' },
      { type: 'rank', rank: 0 },
    ],
    until: ['overlay.closed:rank-0'],
  },

  // ───────────── Mission 1 „Der Test“ ─────────────
  {
    id: 'm1-desktop',
    task: 'task.m1-desktop',
    focus: 'mail',
    enter: [
      { type: 'scene', scene: 'desktop' },
      { type: 'unlockApp', app: 'mail' },
      { type: 'unlockApp', app: 'handbook' },
      { type: 'addMail', id: 'auftrag' },
      { type: 'tip', textId: 'tip.desktop' },
    ],
    until: ['mail.action:auftrag'],
  },
  {
    id: 'm3-profile',
    time: { day: 2, at: '15:40' },
    task: 'task.m3-profile',
    focus: 'browser',
    enter: [
      { type: 'unlockApp', app: 'browser' },
      { type: 'unlockApp', app: 'chat' },
      { type: 'unlockPage', page: 'fotobox-mika' },
      { type: 'unlockPage', page: 'fotobox-login' },
      // Prüfweg aus dem Einstieg beim Direkteinstieg (Teamseite); im normalen Spiel schon seit p2-phone frei (idempotent).
      { type: 'unlockPage', page: 'neon-team' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m1.start' },
      { type: 'puzzle', id: 'profile' },
    ],
    until: ['clue.collected'],
  },
  {
    id: 'm4-board',
    time: { day: 2, at: '15:52' },
    task: 'task.m4-board',
    focus: 'pinnwand',
    enter: [
      { type: 'unlockApp', app: 'pinnwand' },
      { type: 'message', conv: 'nyx', textId: 'nyx.pinnwand' },
      { type: 'puzzle', id: 'password' },
    ],
    until: ['login.success'],
  },
  {
    id: 'm7-hack',
    time: { day: 2, at: '16:05' },
    enter: [
      { type: 'unlockHandbook', id: 'passwoerter' },
      { type: 'unlockHandbook', id: 'osint' },
      { type: 'message', conv: 'nyx', textId: 'nyx.hack' },
      { type: 'overlay', id: 'hack' },
    ],
    until: ['overlay.closed:hack'],
  },
  {
    id: 'm7-reallife',
    enter: [{ type: 'overlay', id: 'reallife-hack' }],
    until: ['overlay.closed:reallife-hack'],
  },
  {
    id: 'm8-workshop',
    time: { day: 2, at: '16:12' },
    task: 'task.m8-workshop',
    focus: 'werkstatt',
    enter: [
      { type: 'unlockApp', app: 'werkstatt' },
      { type: 'message', conv: 'nyx', textId: 'nyx.werkstatt' },
      { type: 'puzzle', id: 'workshop' },
    ],
    until: ['workshop.sorted', 'workshop.passphrase'],
  },
  {
    id: 'm10-report',
    time: { day: 2, at: '16:25' },
    task: 'task.bericht',
    focus: 'mail',
    enter: [
      // Das Formular liegt in der Mail-App unter „Bericht verfassen“ (design.md D17).
      { type: 'report', id: 'mika' },
      { type: 'message', conv: 'nyx', textId: 'nyx.bericht' },
      { type: 'puzzle', id: 'report' },
    ],
    on: {
      // Ethik-Wahl (E5): kein Fehlversuch. Das Ereignis bleibt als Flag `report.group` gespeichert; Mission 2 kann daran erinnern.
      'report.group': [{ type: 'message', conv: 'nyx', textId: 'nyx.bericht.group' }],
      'report.sent': [{ type: 'message', conv: 'nyx', textId: 'nyx.bericht.ok' }],
    },
    until: ['report.sent'],
  },
  {
    id: 'm11-check',
    task: 'task.m11-check',
    enter: [{ type: 'overlay', id: 'check' }],
    until: ['overlay.closed:check'],
  },
  {
    id: 'm12-whoami',
    time: { day: 2, at: '16:34' },
    task: 'task.m12-whoami',
    focus: 'terminal',
    enter: [
      { type: 'unlockApp', app: 'terminal' },
      { type: 'unlockCommand', cmd: 'help' },
      { type: 'unlockCommand', cmd: 'whoami' },
      { type: 'unlockCommand', cmd: 'clear' },
      { type: 'message', conv: 'nyx', textId: 'nyx.terminal' },
      { type: 'puzzle', id: 'whoami' },
    ],
    until: ['terminal:whoami'],
  },
  {
    // Ein einziges Abschluss-Overlay (Rang, Freischaltungen, Export-Code, Pause). Kein Sackgassen-Beat:
    // Wer hier steht, rückt weiter, sobald es neue Beats gibt.
    id: 'm13-spark',
    time: { day: 2, at: '16:40' },
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.ende' },
      { type: 'rank', rank: 1 },
    ],
    until: ['overlay.closed:rank-1'],
  },

  // ───────────── Mission 2 „Unter der Oberfläche“ (design.md D4) ─────────────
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
    // „Auftrag annehmen“: Verbindung zum ag-pc, Dateien-App, erste Befehle. Geht direkt in Beat 2 über.
    id: 'm2-auftrag',
    time: { day: 3, at: '16:20' },
    task: 'task.m2-auftrag',
    focus: 'chat',
    enter: [
      { type: 'connect', host: 'ag-pc' },
      { type: 'unlockApp', app: 'dateien' },
      { type: 'unlockApp', app: 'terminal' },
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
      // Genau ein Ziel leuchtet: der NEON-Chat, wo Raptor wartet (design.md D7).
      { type: 'tip', textId: 'tip.m2.chat' },
    ],
    until: ['mail.action:ag-anfrage'],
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
    task: 'task.bericht',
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
    // Ein einziges Overlay am Ende: Rang Glow, Werkzeuge, Export-Code, Pause.
    id: 'm2-glow',
    time: { day: 3, at: '17:08' },
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m2.ende' },
      { type: 'rank', rank: 2, final: true },
    ],
    until: ['overlay.closed:mission-2-end'],
  },

  // ───────────── Mission 3 „Wege durchs Netz“ (design.md D4) ─────────────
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
    // „Auftrag annehmen“: Fernwartung zum kiste-pc, Netzwerkkarte, erste Netz-Befehle. Geht direkt in Beat 2 über.
    id: 'm3-auftrag',
    time: { day: 5, at: '15:30' },
    task: 'task.m3-auftrag',
    focus: 'chat',
    enter: [
      { type: 'connect', host: 'kiste-pc' },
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
      // Genau ein Ziel leuchtet: der NEON-Chat, wo Pixel wartet; die anderen neuen Apps tragen nur „Neu“.
      { type: 'tip', textId: 'tip.m3.chat' },
    ],
    until: ['mail.action:kiste-anfrage'],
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
    // Hack-Moment im Fenster (Terminal „VERBINDUNG STEHT“, leuchtender Weg in der Karte), kein Overlay.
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
    task: 'task.bericht',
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
    // Ein einziges Overlay am Ende: Rang Flare, Werkzeuge, Export-Code, Pause.
    id: 'm3-flare',
    time: { day: 5, at: '16:22' },
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m3.ende' },
      { type: 'rank', rank: 3, final: true },
    ],
    until: ['overlay.closed:mission-3-end'],
  },

  // ───────────── Mission 4 „Geheimbotschaften“ (design.md D4) ─────────────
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
    // „Auftrag annehmen“: kiste-pc (idempotent, das reparierte Netz bleibt), Übergabe sichtbar, Kryptolabor mit Caesar.
    id: 'm4-auftrag',
    time: { day: 7, at: '15:10' },
    task: 'task.m4-auftrag',
    focus: 'chat',
    enter: [
      { type: 'connect', host: 'kiste-pc' },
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
      // Genau ein Ziel leuchtet: der NEON-Chat; das Kryptolabor trägt nur „Neu“.
      { type: 'tip', textId: 'tip.m4.chat' },
    ],
    until: ['mail.action:kiste-uebergabe'],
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
    task: 'task.bericht',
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
    // Ein einziges Overlay am Ende: Rang Neon, Werkzeuge, Rückblick, Export-Code, Pause, Ausblick ohne Druck (D12).
    id: 'm4-neon',
    time: { day: 7, at: '16:12' },
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m4.ende' },
      { type: 'rank', rank: 4, final: true },
    ],
    until: ['overlay.closed:mission-4-end'],
  },
];

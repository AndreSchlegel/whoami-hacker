import type { Beat } from '../../../engine/types';

/** Beats: Mission 1 „Der Test“. */
export const M1_BEATS: Beat[] = [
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
    // Passwort-Manager einrichten (Entscheidung A2, design.md D14): erst nach der Werkstatt. Das eigene Flag entsteht
    // nur in `on`, ein früheres Ereignis `pwmanager.setup` erledigt den Schritt nicht (design.md D6).
    id: 'm9-pwmanager',
    time: { day: 2, at: '16:20' },
    task: 'task.m9-pwmanager',
    focus: 'pwmanager',
    enter: [
      { type: 'unlockApp', app: 'pwmanager' },
      { type: 'unlockHandbook', id: 'passwort-manager' },
      { type: 'message', conv: 'nyx', textId: 'nyx.pwmanager' },
      { type: 'puzzle', id: 'pwsetup' },
      { type: 'tip', textId: 'tip.pwmanager' },
    ],
    on: { 'pwmanager.setup': [{ type: 'flag', flag: 'm1.pwmanager' }] },
    until: ['m1.pwmanager'],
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
      { type: 'unlockHandbook', id: 'terminal' },
      { type: 'message', conv: 'nyx', textId: 'nyx.terminal' },
      // Einführungskarte „Kurz erklärt“ (topic-intros, design.md D3): eine gewöhnliche Nachricht, `until` bleibt.
      { type: 'message', conv: 'nyx', textId: 'intro.terminal' },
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
];

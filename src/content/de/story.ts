import type { Beat } from '../../engine/types';

/**
 * Story von Prolog und Mission 1 als Folge von Beats (siehe design.md, D4 Storyboard).
 * Texte stehen in `texts.ts` und werden über ihren Schlüssel angesprochen.
 */
export const BEATS: Beat[] = [
  // ───────────── Prolog „Die Nachricht“ ─────────────
  {
    id: 'p2-phone',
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
    enter: [{ type: 'puzzle', id: 'hidden-word' }],
    until: ['puzzle.solved:hidden-word'],
  },
  {
    id: 'p4-name',
    enter: [{ type: 'overlay', id: 'name' }],
    until: ['name.chosen'],
  },
  {
    id: 'p5-nyx',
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
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.kodex.1' },
      { type: 'message', conv: 'nyx', textId: 'nyx.kodex.2' },
      { type: 'message', conv: 'nyx', textId: 'nyx.kodex.3', choices: ['kodex-accept'] },
    ],
    until: ['choice:kodex-accept'],
  },
  {
    id: 'p9-signal',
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
    enter: [
      { type: 'unlockApp', app: 'browser' },
      { type: 'unlockApp', app: 'chat' },
      { type: 'unlockPage', page: 'fotobox-mika' },
      { type: 'unlockPage', page: 'fotobox-login' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m1.start' },
      { type: 'puzzle', id: 'profile' },
    ],
    until: ['clue.collected'],
  },
  {
    id: 'm4-board',
    enter: [
      { type: 'unlockApp', app: 'pinnwand' },
      { type: 'message', conv: 'nyx', textId: 'nyx.pinnwand' },
      { type: 'puzzle', id: 'password' },
    ],
    until: ['login.success'],
  },
  {
    id: 'm7-hack',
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
    enter: [
      { type: 'unlockApp', app: 'werkstatt' },
      { type: 'message', conv: 'nyx', textId: 'nyx.werkstatt' },
      { type: 'puzzle', id: 'workshop' },
    ],
    until: ['workshop.sorted', 'workshop.passphrase'],
  },
  {
    id: 'm10-report',
    enter: [
      { type: 'unlockApp', app: 'bericht' },
      { type: 'message', conv: 'nyx', textId: 'nyx.bericht' },
      { type: 'puzzle', id: 'report' },
    ],
    on: {
      // Ethik-Wahl (E5): kein Fehlversuch. Die Wahl bleibt als Flag gespeichert; Mission 2 kann daran erinnern.
      'report.group': [{ type: 'flag', flag: 'ethik:bericht-direkt' }, { type: 'message', conv: 'nyx', textId: 'nyx.bericht.group' }],
      'report.sent': [{ type: 'message', conv: 'nyx', textId: 'nyx.bericht.ok' }],
    },
    until: ['report.sent'],
  },
  {
    id: 'm11-check',
    enter: [{ type: 'overlay', id: 'check' }],
    until: ['overlay.closed:check'],
  },
  {
    id: 'm12-whoami',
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
    id: 'm13-spark',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.ende' },
      { type: 'rank', rank: 1 },
    ],
    until: ['overlay.closed:rank-1'],
  },
  {
    id: 'm13-export',
    enter: [{ type: 'overlay', id: 'export' }],
    until: ['overlay.closed:export'],
  },
  {
    id: 'ende',
    enter: [{ type: 'overlay', id: 'end' }],
    // Kein Sackgassen-Beat: Wer hier steht, rückt weiter, sobald es neue Beats gibt.
    until: ['overlay.closed:end'],
  },
];

/** Was ein Rang freischaltet (für die Aufstiegs-Zeremonie). */
export const RANK_UNLOCKS: Record<number, string[]> = {
  0: ['Dein Übungs-Laptop', 'Das Handbuch mit dem NEON-Kodex'],
  1: ['Das Terminal mit den Befehlen help, whoami und clear', 'Mission 2 kommt bald'],
};

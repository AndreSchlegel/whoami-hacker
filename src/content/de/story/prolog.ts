import type { Beat } from '../../../engine/types';

/** Beats: Prolog „Die Nachricht“. */
export const PROLOG_BEATS: Beat[] = [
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
];

import type { Beat, Effect } from '../../../engine/types';
import type { TextKey } from '../texts';
import { M9 } from '../arcade';

type Msg = Extract<Effect, { type: 'message' }>;
const say = (textId: TextKey, more: Partial<Pick<Msg, 'from' | 'choices' | 'if'>> = {}): Msg => ({ type: 'message', conv: 'nyx', textId, ...more });
/** Direkteinstieg: Wer die Geschichte nicht kennt, bekommt jede Figur mit einem Satz vorgestellt. */
const NEU = { flag: 'start.direct:m9' };

/**
 * Beats: Mission 9 „Der Cheat“ (add-mission-9-der-cheat). Sie beginnt leise mit einer Mail: Davor liegt für manche Mission 8.
 * Fehlversuche gibt es nicht; die falschen Wege (Prüfung im Spiel, zu strenge Grenze) gehören zum Verstehen.
 * Der letzte Beat heißt `m9-ende`: Wer die Mission schon als Direkteinstieg gespielt hat, landet nach Mission 8 still dort.
 */
export const M9_BEATS: Beat[] = [
  {
    id: 'm9-post',
    task: 'task.m9-post',
    focus: 'mail',
    enter: [{ type: 'unlockApp', app: 'mail' }, { type: 'unlockApp', app: 'handbook' }, { type: 'addMail', id: 'lampen-anfrage' }],
    until: ['mail.action:lampen-anfrage'],
  },
  {
    id: 'm9-spielen',
    time: { day: 14, at: '15:10' },
    task: 'task.m9-spielen',
    focus: 'dachkatze',
    enter: [
      { type: 'unlockApp', app: 'dachkatze' },
      { type: 'unlockApp', app: 'chat' },
      { type: 'unlockApp', app: 'browser' },
      { type: 'unlockPage', page: 'neon-team' },
      say('raptor.m9.neu', { from: 'raptor', if: NEU }),
      say('raptor.m9.start', { from: 'raptor' }),
      { type: 'tip', textId: 'tip.m9.spiel' },
      { type: 'puzzle', id: 'm9-spielen' },
    ],
    until: [M9.gespielt],
  },
  {
    id: 'm9-zettel',
    task: 'task.m9-zettel',
    focus: 'dachkatze',
    enter: [{ type: 'puzzle', id: 'm9-zettel' }],
    until: [M9.gefaelscht],
  },
  {
    id: 'm9-wohin',
    time: { day: 14, at: '15:18' },
    task: [{ text: 'task.m9-wohin.server', if: { flag: M9.imSpiel } }, { text: 'task.m9-wohin' }],
    focus: 'dachkatze',
    enter: [
      { type: 'unlockHandbook', id: 'rechner-server' },
      say('pixel.m9.neu', { from: 'pixel', if: NEU }),
      say('pixel.m9.folge', { from: 'pixel' }),
      say('raptor.m9.zugeben', { from: 'raptor' }),
      { type: 'puzzle', id: 'm9-wohin' },
    ],
    until: [M9.amServer],
  },
  {
    id: 'm9-grenze',
    task: 'task.m9-grenze',
    focus: 'dachkatze',
    enter: [{ type: 'puzzle', id: 'm9-grenze' }],
    until: [M9.grenze],
  },
  {
    id: 'm9-nachspielen',
    time: { day: 14, at: '15:27' },
    task: [{ text: 'task.m9-gegenprobe', if: { flag: M9.zuege } }, { text: 'task.m9-nachspielen' }],
    focus: 'dachkatze',
    enter: [say('nyx.m9.neu', { if: NEU }), say('nyx.m9.zuege'), { type: 'puzzle', id: 'm9-nachspielen' }],
    until: [M9.zuege, M9.gegenprobe],
  },
  {
    id: 'm9-lampen',
    time: { day: 14, at: '15:36' },
    task: 'task.m9-lampen',
    focus: 'chat',
    enter: [
      say('nyx.m9.grenze'),
      { type: 'unlockHandbook', id: 'eigenes-spiel' },
      say('raptor.m9.lampen', { from: 'raptor', choices: ['m9-loeschen', 'm9-neu', 'm9-abstimmen'] }),
      { type: 'puzzle', id: 'm9-lampen' },
    ],
    on: Object.fromEntries((['m9-loeschen', 'm9-neu', 'm9-abstimmen'] as const).map((c): [string, Effect[]] => [`choice:${c}`, [{ type: 'flag', flag: 'm9.entschieden' }]])),
    until: ['m9.entschieden'],
  },
  { id: 'm9-ende', enter: [{ type: 'missionEnd', mission: 'm9' }], until: ['mission.closed:m9'] },
];

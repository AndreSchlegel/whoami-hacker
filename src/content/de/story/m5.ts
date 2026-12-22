import type { Beat, Effect } from '../../../engine/types';
import { FEED_EVENTS } from '../../../engine/types';
import { MO_LOG_FLAG } from '../feed';

/** Zweite Runde der freiwilligen Frage: nur noch die nicht probierten Uhrzeiten. */
const wrongLog = (other: 'm5-log-1720' | 'm5-log-1745'): Effect[] => [
  { type: 'message', conv: 'nyx', textId: 'nyx.m5.log.nein', choices: other === 'm5-log-1720' ? ['m5-log-1703', 'm5-log-1720'] : ['m5-log-1703', 'm5-log-1745'], if: { flag: `choice:${other}`, not: true } },
  { type: 'message', conv: 'nyx', textId: 'nyx.m5.log.nein', choices: ['m5-log-1703'], if: { flag: `choice:${other}` } },
];

/**
 * Antworten zur freiwilligen root-Aufgabe (D18). Falsch ist kein Fehlversuch. Nach den Runden verschwinden die Knöpfe
 * (`choiceOpen` in `logic/chatTimeline.ts`), damit keine Antwort ins Leere geht.
 */
const LOG_ANSWERS: Record<string, Effect[]> = {
  'choice:m5-log-1703': [{ type: 'message', conv: 'nyx', textId: 'nyx.m5.log.ok' }],
  'choice:m5-log-1720': wrongLog('m5-log-1745'),
  'choice:m5-log-1745': wrongLog('m5-log-1720'),
};

/** Beats: Mission 5 „Die Endlosschleife“ (design.md D7). */
export const M5_BEATS: Beat[] = [
  {
    // Kein Zeitdruck: Die Mail wartet. Chat und Browser idempotent (Direkteinstieg).
    id: 'm5-post',
    task: 'task.post',
    focus: 'mail',
    enter: [
      { type: 'unlockApp', app: 'chat' },
      { type: 'unlockApp', app: 'browser' },
      { type: 'addMail', id: 'feed-anfrage' },
      { type: 'tip', textId: 'tip.m5.mail' },
    ],
    until: ['mail.action:feed-anfrage'],
  },
  {
    id: 'm5-protokoll',
    time: { day: 9, at: '15:10' },
    task: 'task.m5-protokoll',
    focus: 'feedlabor',
    enter: [
      { type: 'unlockApp', app: 'feedlabor' },
      { type: 'unlockHandbook', id: 'feed-sortiert' },
      // Teamseite zum Prüfen von Nyx und Raptor, wie in Mission 2 bis 4 erst mit dem Auftrag.
      { type: 'unlockPage', page: 'neon-team' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m5.start' },
      { type: 'puzzle', id: 'feed-protokoll' },
      { type: 'tip', textId: 'tip.m5.labor' },
    ],
    until: [FEED_EVENTS.signal],
  },
  {
    id: 'm5-nachbau',
    time: { day: 9, at: '15:15' },
    task: 'task.m5-nachbau',
    focus: 'feedlabor',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m5.nachbau' },
      { type: 'puzzle', id: 'feed-nachbau' },
    ],
    until: [FEED_EVENTS.match],
  },
  {
    // Drei Runden auf Knopfdruck. Im Stil root bietet Nyx eine freiwillige Terminal-Aufgabe an (D18).
    id: 'm5-schleife',
    time: { day: 9, at: '15:24' },
    task: 'task.m5-schleife',
    focus: 'feedlabor',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m5.schleife' },
      { type: 'flag', flag: MO_LOG_FLAG, if: { style: 'root' } },
      { type: 'message', conv: 'nyx', textId: 'nyx.m5.log', choices: ['m5-log-1703', 'm5-log-1720', 'm5-log-1745'], if: { style: 'root' } },
    ],
    on: LOG_ANSWERS,
    until: [FEED_EVENTS.loop],
  },
  {
    id: 'm5-umbau',
    time: { day: 9, at: '15:30' },
    task: 'task.m5-umbau',
    focus: 'feedlabor',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'raptor.m5.swyp', from: 'raptor' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m5.umbau' },
      { type: 'puzzle', id: 'feed-umbau' },
    ],
    until: [FEED_EVENTS.better],
  },
  {
    // Entscheidung ohne richtig und falsch (D10): kein Rätsel, kein Fehlversuch. Die Folge steht im Abschluss.
    id: 'm5-serie',
    time: { day: 9, at: '15:41' },
    task: 'task.m5-serie',
    focus: 'chat',
    enter: [
      { type: 'unlockHandbook', id: 'feed-einstellen' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m5.serie' },
      { type: 'message', conv: 'nyx', textId: 'raptor.m5.serie', from: 'raptor' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m5.frage', choices: ['m5-serie-an', 'm5-serie-aus', 'm5-serie-wahl'] },
      { type: 'tip', textId: 'tip.m5.chat' },
    ],
    on: {
      'choice:m5-serie-an': [
        { type: 'flag', flag: 'm5.serie.an' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m5.serie.an' },
        { type: 'flag', flag: 'm5.serie.done' },
      ],
      'choice:m5-serie-aus': [
        { type: 'flag', flag: 'm5.serie.aus' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m5.serie.aus' },
        { type: 'flag', flag: 'm5.serie.done' },
      ],
      'choice:m5-serie-wahl': [
        { type: 'flag', flag: 'm5.serie.wahl' },
        { type: 'message', conv: 'nyx', textId: 'nyx.m5.serie.wahl' },
        { type: 'flag', flag: 'm5.serie.done' },
      ],
    },
    until: ['m5.serie.done'],
  },
  {
    // Ersetzt Bericht und Check (D11).
    id: 'm5-kasten',
    time: { day: 9, at: '15:45' },
    task: 'task.m5-kasten',
    focus: 'feedlabor',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m5.kasten' },
      { type: 'puzzle', id: 'feed-kasten' },
    ],
    until: [FEED_EVENTS.kasten],
  },
  {
    id: 'm5-ende',
    enter: [{ type: 'missionEnd', mission: 'm5' }],
    until: ['mission.closed:m5'],
  },
];

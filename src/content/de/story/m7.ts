import type { Beat } from '../../../engine/types';

/**
 * Beats: Mission 7 „Der Gruppenchat“ (Mobbing), heikle Mission (add-mission-7-gruppenchat D3). Alles nach dem Tor läuft
 * nur im Stand des Tabs. Je Schritt genau ein Ereignis `m7.….done`; es kommt vom Knopf „Weiter“ im Übungsraum. Keine
 * Chat-Wahl und kein Ereignis je Klick, damit nichts über das Kind gespeichert wird.
 */
export const M7_BEATS: Beat[] = [
  { id: 'm7-tor', enter: [], until: ['gate.play:m7'] },
  {
    id: 'm7-auftrag',
    task: 'task.m7-auftrag',
    focus: [{ app: 'uebungsraum', if: { flag: 'mail.action:m7-anfrage' } }, { app: 'mail' }],
    enter: [
      { type: 'unlockApp', app: 'chat' },
      { type: 'unlockApp', app: 'browser' },
      { type: 'unlockPage', page: 'neon-team' },
      { type: 'addMail', id: 'm7-anfrage' },
      { type: 'puzzle', id: 'm7-frei' },
    ],
    on: { 'mail.action:m7-anfrage': [{ type: 'unlockApp', app: 'uebungsraum' }] },
    until: ['m7.raum.offen'],
  },
  {
    id: 'm7-wortfilter',
    task: 'task.m7-wortfilter',
    time: { day: 13, at: '15:20' },
    focus: 'uebungsraum',
    enter: [{ type: 'message', conv: 'nyx', textId: 'nyx.m7.start' }, { type: 'puzzle', id: 'm7-frei' }],
    until: ['m7.filter.done'],
  },
  {
    id: 'm7-hinschauen',
    task: 'task.m7-hinschauen',
    time: { day: 13, at: '15:23' },
    focus: 'uebungsraum',
    enter: [{ type: 'message', conv: 'nyx', textId: 'pixel.m7.filter', from: 'pixel' }, { type: 'puzzle', id: 'm7-frei' }],
    until: ['m7.gruppen.done'],
  },
  {
    id: 'm7-regel',
    task: 'task.m7-regel',
    time: { day: 13, at: '15:33' },
    focus: 'uebungsraum',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m7.regel' },
      { type: 'puzzle', id: 'm7-regel' },
    ],
    until: ['m7.regel.done'],
  },
  {
    id: 'm7-beistehen',
    task: 'task.m7-beistehen',
    time: { day: 13, at: '15:39' },
    focus: 'uebungsraum',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m7.fehlalarm' },
      { type: 'puzzle', id: 'm7-frei' },
    ],
    until: ['m7.beistehen.done'],
  },
  {
    id: 'm7-leck',
    task: 'task.m7-leck',
    time: { day: 13, at: '15:48' },
    focus: 'uebungsraum',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'pixel.m7.tante', from: 'pixel' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m7.leck' },
      { type: 'puzzle', id: 'm7-leck' },
    ],
    until: ['m7.leck.done'],
  },
  {
    id: 'm7-begruessung',
    task: 'task.m7-begruessung',
    time: { day: 13, at: '15:59' },
    focus: 'uebungsraum',
    enter: [
      { type: 'message', conv: 'nyx', textId: 'nyx.m7.leck.ok' },
      { type: 'message', conv: 'nyx', textId: 'nyx.m7.text' },
      { type: 'puzzle', id: 'm7-frei' },
    ],
    until: ['m7.text.done'],
  },
  {
    id: 'm7-antwort',
    task: 'task.m7-antwort',
    focus: 'mail',
    enter: [{ type: 'addMail', id: 'm7-antwort' }, { type: 'puzzle', id: 'm7-frei' }],
    until: ['mail.action:m7-antwort'],
  },
  { id: 'm7-ende', enter: [{ type: 'missionEnd', mission: 'm7' }], until: ['mission.closed:m7'] },
];

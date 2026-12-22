import type { Beat } from '../../../engine/types';

const FREE: Beat['enter'] = [{ type: 'puzzle', id: 'm8-frei' }];

/**
 * Beats: Mission 8 „Nur unter uns“ (Cybergrooming), heikle Mission (add-mission-8-nur-unter-uns D2). Der Chat bleibt
 * still: Nyx schreibt nur die Mail. Es gibt kein Rätsel; `m8-frei` steht in `NO_HINT_PUZZLES` und sorgt nur dafür, dass
 * der Knopf „Hilfe“ den festen Satz `hint.m8.frei` zeigt.
 */
export const M8_BEATS: Beat[] = [
  { id: 'm8-tor', enter: [], until: ['gate.play:m8'] },
  {
    id: 'm8-anfang',
    task: [{ text: 'task.m8-anfang.oeffnen', if: { flag: 'mail.action:m8-anfrage' } }, { text: 'task.m8-anfang' }],
    focus: [{ app: 'uebungsraum', if: { flag: 'mail.action:m8-anfrage' } }, { app: 'mail' }],
    enter: [
      { type: 'unlockApp', app: 'browser' },
      { type: 'unlockPage', page: 'neon-team' },
      { type: 'addMail', id: 'm8-anfrage' },
      ...FREE,
    ],
    on: { 'mail.action:m8-anfrage': [{ type: 'unlockApp', app: 'uebungsraum' }] },
    until: ['m8.raum.offen'],
  },
  { id: 'm8-langsam', task: 'task.m8-langsam', focus: 'uebungsraum', enter: FREE, until: ['m8.langsam.done'] },
  { id: 'm8-zeichen', task: 'task.m8-zeichen', focus: 'uebungsraum', enter: FREE, until: ['m8.zeichen.done'] },
  { id: 'm8-geheimnis', task: 'task.m8-geheimnis', focus: 'uebungsraum', enter: FREE, until: ['m8.geheimnis.done'] },
  { id: 'm8-hilfe', task: 'task.m8-hilfe', focus: 'uebungsraum', enter: FREE, until: ['m8.hilfe.done'] },
  { id: 'm8-karte', task: 'task.m8-karte', focus: 'uebungsraum', enter: FREE, until: ['m8.karte.done'] },
  { id: 'm8-ende', enter: [{ type: 'missionEnd', mission: 'm8' }], until: ['mission.closed:m8'] },
];

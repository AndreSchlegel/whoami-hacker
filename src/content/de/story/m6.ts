import type { Beat, ChoiceId, Effect } from '../../../engine/types';
import type { TextKey } from '../texts';
import { EMPFEHLUNGEN, M6, wahlEvent } from '../planino';

type Msg = Extract<Effect, { type: 'message' }>;
const say = (textId: TextKey, more: Partial<Pick<Msg, 'from' | 'choices' | 'if'>> = {}): Msg => ({ type: 'message', conv: 'nyx', textId, ...more });

/** Falsche Antwort auf Pixels Frage: Rückmeldung mit den Antworten, die noch offen sind. */
const wrongOrt = (textId: TextKey, other: ChoiceId, otherFlag: string): Effect[] => [
  { type: 'fail' },
  say(textId, { from: 'pixel', choices: ['m6-ort-glanzwerbung', other], if: { flag: otherFlag, not: true } }),
  say(textId, { from: 'pixel', choices: ['m6-ort-glanzwerbung'], if: { flag: otherFlag } }),
];

const UMFRAGE_WAHL: ChoiceId[] = ['m6-umfrage-1', 'm6-umfrage-2', 'm6-umfrage-3', 'm6-umfrage-5'];
/**
 * Freiwillige Aufgabe „Ohne Namen“: Eine falsche Zeile zählt nie als Fehlversuch und fällt dauerhaft weg. So kommen
 * höchstens drei Nachfragen. Je Stand der beiden anderen falschen Zeilen gibt es eine Nachricht mit den übrigen Antworten.
 */
const nochmal = (c: ChoiceId): Effect[] => {
  const others = UMFRAGE_WAHL.filter((x) => x !== c && x !== 'm6-umfrage-3');
  return [[], [others[0]], [others[1]], others].map((weg) =>
    say('pixel.m6.umfrage.nein', {
      from: 'pixel',
      choices: UMFRAGE_WAHL.filter((x) => x !== c && !weg.includes(x)),
      if: others.map((x) => (weg.includes(x) ? { flag: `choice:${x}` } : { flag: `choice:${x}`, not: true })),
    }),
  );
};
const umfrage: Record<string, Effect[]> = Object.fromEntries(
  UMFRAGE_WAHL.map((c) => [`choice:${c}`, c === 'm6-umfrage-3' ? [say('pixel.m6.umfrage.ja', { from: 'pixel' })] : nochmal(c)]),
);

/** Beats: Mission 6 „Der Preis von gratis“ (design.md D2). */
export const M6_BEATS: Beat[] = [
  {
    // Schaltet alles selbst frei (idempotent), damit jede Kette funktioniert, auch Direktstart in Mission 5 und dann 6.
    id: 'm6-auftrag',
    task: 'task.m6-auftrag',
    focus: 'mail',
    enter: [
      ...(['chat', 'mail', 'browser', 'handbook', 'pinnwand', 'dateien', 'terminal', 'pwmanager'] as const).map((app): Effect => ({ type: 'unlockApp', app })),
      ...['help', 'whoami', 'clear', 'verbinde', 'trennen', 'pwd', 'ls', 'cd', 'cat', 'grep'].map((cmd): Effect => ({ type: 'unlockCommand', cmd })),
      { type: 'addMail', id: 'planino-anfrage' },
      { type: 'tip', textId: 'tip.m6.mail' },
    ],
    until: ['mail.action:planino-anfrage'],
  },
  {
    id: 'm6-anmelden',
    time: { day: 11, at: '15:10' },
    task: 'task.m6-anmelden',
    focus: 'terminal',
    enter: [
      { type: 'shareAccess', id: 'm6-test-handy' },
      // Teamseite zum Prüfen von Pixel, Raptor und Nyx: erst jetzt, vorher schreibt niemand (wie in Mission 4).
      { type: 'unlockPage', page: 'neon-team' },
      say('raptor.m6.verbergen', { from: 'raptor' }),
      say('nyx.m6.verbergen'),
      say('nyx.m6.anmelden'),
      { type: 'puzzle', id: 'login-test-handy' },
      { type: 'flag', flag: M6.angemeldet, if: { session: 'test-handy' } },
    ],
    on: { 'login.ok:test-handy': [{ type: 'flag', flag: M6.angemeldet }] },
    until: [M6.angemeldet],
  },
  {
    id: 'm6-mitschnitt',
    time: { day: 11, at: '15:13' },
    task: 'task.m6-mitschnitt',
    focus: 'terminal',
    enter: [say('pixel.m6.mitschnitt', { from: 'pixel', choices: ['m6-ort-planino', 'm6-ort-glanzwerbung', 'm6-ort-zeit'] }), { type: 'puzzle', id: 'm6-ort' }],
    on: {
      'choice:m6-ort-planino': wrongOrt('pixel.m6.ort.planino', 'm6-ort-zeit', 'choice:m6-ort-zeit'),
      'choice:m6-ort-zeit': wrongOrt('pixel.m6.ort.zeit', 'm6-ort-planino', 'choice:m6-ort-planino'),
      [M6.ort]: [say('pixel.m6.ort.ok', { from: 'pixel' })],
    },
    until: [M6.ort],
  },
  {
    id: 'm6-profil',
    time: { day: 11, at: '15:17' },
    task: 'task.m6-profil',
    focus: 'pruefstand',
    enter: [
      { type: 'unlockApp', app: 'pruefstand' },
      say('pixel.m6.profil', { from: 'pixel' }),
      { type: 'puzzle', id: 'm6-profil' },
      { type: 'tip', textId: 'tip.m6.pruefstand' },
    ],
    until: [M6.profil],
  },
  {
    id: 'm6-irrtum',
    time: { day: 11, at: '15:23' },
    task: [{ text: 'task.m6-irrtum.herkunft', if: { flag: M6.irrtum } }, { text: 'task.m6-irrtum' }],
    focus: 'pruefstand',
    enter: [{ type: 'unlockHandbook', id: 'datenspuren' }, say('nyx.m6.irrtum'), { type: 'puzzle', id: 'm6-irrtum' }],
    on: { [M6.irrtum]: [say('nyx.m6.irrtum.ok'), { type: 'puzzle', id: 'm6-herkunft' }] },
    until: [M6.irrtum, M6.herkunft],
  },
  {
    // Der Ordner „Geldweg“ erscheint mit dem Flag `m6.herkunft.ok`. Herr Nowaks Satz ist Pflicht und folgt direkt.
    id: 'm6-geldweg',
    time: { day: 11, at: '15:28' },
    task: 'task.m6-geldweg',
    focus: 'pruefstand',
    enter: [{ type: 'unlockHandbook', id: 'gratis-geld' }, say('nyx.m6.geldweg'), { type: 'puzzle', id: 'm6-geldweg' }],
    on: { [M6.geldweg]: [say('nyx.m6.geldweg.ok'), say('nyx.m6.nowak')] },
    until: [M6.geldweg],
  },
  {
    id: 'm6-schalter',
    time: { day: 11, at: '15:36' },
    task: 'task.m6-schalter',
    focus: 'pruefstand',
    enter: [say('pixel.m6.schalter', { from: 'pixel' }), { type: 'puzzle', id: 'm6-schalter' }],
    until: [M6.abfluss],
  },
  {
    id: 'm6-empfehlung',
    time: { day: 11, at: '15:42' },
    task: [{ text: 'task.m6-empfehlung.antwort', if: { flag: M6.abgemeldet } }, { text: 'task.m6-empfehlung.abmelden', if: { flag: M6.wahl } }, { text: 'task.m6-empfehlung' }],
    focus: [{ app: 'mail', if: { flag: M6.abgemeldet } }, { app: 'terminal', if: { flag: M6.wahl } }, { app: 'pruefstand' }],
    enter: [
      { type: 'unlockHandbook', id: 'app-check' },
      say('nyx.m6.weg'),
      say('nyx.m6.empfehlung'),
      say('pixel.m6.umfrage', { from: 'pixel', choices: UMFRAGE_WAHL }),
      { type: 'puzzle', id: 'm6-bogen' },
    ],
    on: {
      // Die Wahl hat keine Hinweisstufen und zählt nie als Fehlversuch.
      [M6.bogen]: [{ type: 'puzzle', id: 'm6-wahl' }],
      ...Object.fromEntries(
        EMPFEHLUNGEN.map((e): [string, Effect[]] => [
          wahlEvent(e),
          [
            { type: 'flag', flag: M6.wahl },
            { type: 'addMail', id: `planino-folge-${e}` },
            say('nyx.m6.abmelden', { if: { session: 'test-handy' } }),
            { type: 'puzzle', id: 'logout', if: { session: 'test-handy' } },
            // Schon vor der Wahl abgemeldet: Es fehlt nur noch Frau Demirs Antwort.
            { type: 'flag', flag: M6.abgemeldet, if: { session: 'own' } },
          ],
        ]),
      ),
      'logout:test-handy': [{ type: 'flag', flag: M6.abgemeldet, if: { flag: M6.wahl } }],
      // Der Abschluss wartet, bis Frau Demirs Antwort gelesen ist.
      ...Object.fromEntries(EMPFEHLUNGEN.map((e): [string, Effect[]] => [`mail.action:planino-folge-${e}`, [{ type: 'flag', flag: M6.antwort }]])),
      ...umfrage,
    },
    until: [M6.wahl, M6.abgemeldet, M6.antwort],
  },
  {
    // Abschluss ohne Rang (B5). `mission.closed:m6` hält das Ende sauber, auch als letzte Mission.
    id: 'm6-ende',
    enter: [
      { type: 'revokeAccess', id: 'm6-test-handy' },
      { type: 'missionEnd', mission: 'm6' },
    ],
    until: ['mission.closed:m6'],
  },
];

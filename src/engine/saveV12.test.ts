/** Spielstand 12 (prepare-social-missionen D1, D4): Stände der Version 11 laden, mit und ohne weitere Mission. */
import { BEATS } from '../content/de/story';
import { SAVE_V1 } from './fixtures/saveV1';
import { SAVE_V11_M4_OFFEN, SAVE_V11_M4_ZU } from './fixtures/saveV11';
import { migrate, restoreState, serialize } from './persistence';
import { createReducer } from './reducer';
import { SAVE_VERSION, type Beat, type GameState, type MissionId } from './types';

const NOW = 1_000;
const M99 = 'm99' as MissionId;
const upTo4 = BEATS.slice(0, BEATS.findIndex((b) => b.id === 'm4-neon') + 1);
const more: Beat[] = [
  ...upTo4,
  { id: 'm99-start', enter: [{ type: 'flag', flag: 'm99.da' }], until: ['m99.fertig'] },
  { id: 'm99-ende', enter: [{ type: 'missionEnd', mission: M99 }], until: [`mission.closed:${M99}`] },
];

describe('v11 → v12', () => {
  it('ergänzt leere Markierungen und Regler, sonst nichts', () => {
    const { version, marks, dials, ...rest } = migrate(SAVE_V11_M4_OFFEN);
    expect([version, marks, dials]).toEqual([SAVE_VERSION, {}, {}]);
    const { version: _v, ...before } = SAVE_V11_M4_OFFEN;
    expect(rest).toEqual(before);
  });

  it('die Kette ab Version 1 endet bei der aktuellen Version', () => {
    expect(migrate(SAVE_V1)).toMatchObject({ version: SAVE_VERSION, marks: {}, dials: {} });
    expect(restoreState(SAVE_V1, NOW)).toMatchObject({ version: SAVE_VERSION, marks: {}, dials: {} });
  });

  it.each([
    ['ohne weitere Mission', upTo4, 'm4-neon'],
    ['mit weiterer Mission', more, 'm99-start'],
  ])('Overlay von Mission 4 geschlossen, %s', (_n, beats, expected) => {
    const s = restoreState(SAVE_V11_M4_ZU, NOW, beats);
    expect(beats[s.beat].id).toBe(expected);
    expect([s.rank, s.overlay]).toEqual([4, null]);
  });

  it.each([
    ['ohne weitere Mission', upTo4, 'm4-neon'],
    ['mit weiterer Mission', more, 'm99-start'],
  ])('Overlay von Mission 4 offen, %s: Es bleibt offen und führt beim Schließen weiter', (_n, beats, expected) => {
    const s = restoreState(SAVE_V11_M4_OFFEN, NOW, beats);
    expect(beats[s.beat].id).toBe('m4-neon');
    expect(s.overlay).toBe('mission-4-end');
    expect(beats[createReducer(beats)(s, { type: 'closeOverlay', now: NOW }).beat].id).toBe(expected);
  });
});

describe('Missionsende ohne Rang (`missionEnd`)', () => {
  const reducer = createReducer(more);
  const atEnd = (): GameState => reducer(restoreState(SAVE_V11_M4_ZU, NOW, more), { type: 'emit', event: 'm99.fertig', now: NOW });

  it('öffnet `mission-m99-end`, der Rang bleibt', () => {
    const s = atEnd();
    expect([more[s.beat].id, s.overlay, s.rank]).toEqual(['m99-ende', 'mission-m99-end', 4]);
  });

  it('Neuladen im offenen Overlay', () => {
    const back = restoreState(serialize(atEnd(), more), NOW, more);
    expect(back.overlay).toBe('mission-m99-end');
  });

  it('beim Schließen entstehen beide Flags; ohne Folgemission bleibt der Beat mit erfüllter Bedingung stehen', () => {
    const s = reducer(atEnd(), { type: 'closeOverlay', now: NOW });
    expect(s.flags).toEqual(expect.arrayContaining(['overlay.closed:mission-m99-end', 'mission.closed:m99']));
    expect([more[s.beat].id, s.overlay]).toEqual(['m99-ende', null]);
    expect(restoreState(serialize(s, more), NOW, more)).toMatchObject({ overlay: null, beat: s.beat });
  });

  it('eine später ergänzte Mission beginnt beim nächsten Laden', () => {
    const s = reducer(atEnd(), { type: 'closeOverlay', now: NOW });
    const later: Beat[] = [...more, { id: 'm98-start', enter: [], until: ['x'] }];
    expect(later[restoreState(serialize(s, more), NOW, later).beat].id).toBe('m98-start');
  });

  it('ein verlorenes Overlay am Ende wird beim Laden wieder geöffnet', () => {
    expect(restoreState({ ...serialize(atEnd(), more), overlay: null }, NOW, more).overlay).toBe('mission-m99-end');
  });
});

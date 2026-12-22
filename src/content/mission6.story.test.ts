/** Ablauf von Mission 6: Beats, Empfehlungen, Abmelden, Lage in der Kette (tasks.md 4.5, 4.7, 6.1). */
import { describe, expect, it } from 'vitest';
import { act6, beat6, directM6, fails6, M6_STEPS, playM6 } from '../test/m6';
import { DIRECT_PLAYS } from '../test/plays';
import { beatsOf } from '../test/story';
import { createReducer } from '../engine/reducer';
import { exportCode, importCode, restoreState, serialize } from '../engine/persistence';
import type { Beat, GameState, MissionDef, Style } from '../engine/types';
import { taskText } from '../logic/orientation';
import { choiceOpen } from '../logic/chatTimeline';
import { EMPFEHLUNGEN, wahlEvent } from './de/planino';
import { BEATS } from './de/story';
import { MISSIONS } from './de/missions';

const STYLES: Style[] = ['user', 'admin', 'root'];
const texts = (s: GameState) => s.messages.map((m) => m.textId as string);

describe('Durchspiel von der Mail bis zum Abschluss', () => {
  it.each(STYLES.flatMap((style) => EMPFEHLUNGEN.map((app) => [style, app] as const)))('Stil %s, Empfehlung %s', (style, app) => {
    const states = playM6(directM6({ style }), { app });
    const beats = [...new Set(states.map(beat6))];
    expect(beats).toEqual(beatsOf('m6').map((b) => b.id));
    const end = states.at(-1)!;
    expect(end.overlay).toBe('mission-m6-end');
    expect(end.rank).toBe(4);
    expect(end.remote).toBeNull();
    expect(end.access.find((a) => a.id === 'm6-test-handy')?.active ?? false).toBe(false);
    expect(end.mails.filter((m) => m.startsWith('planino-folge-'))).toEqual([`planino-folge-${app}`]);
    expect(states.every((s) => fails6(s) === 0)).toBe(true);
  });

  it('alle drei Empfehlungen führen zu demselben Stand, bis auf Wahl und Mail', () => {
    const strip = (app: (typeof EMPFEHLUNGEN)[number]) => {
      const s = M6_STEPS.close(playM6(directM6(), { app }).at(-1)!);
      return { beat: s.beat, rank: s.rank, apps: s.apps, handbook: s.handbook, chat: texts(s), flags: s.flags.filter((f) => f !== wahlEvent(app) && f !== `mail.action:planino-folge-${app}`), mails: s.mails.length };
    };
    expect(strip('stundenfix')).toEqual(strip('planino'));
    expect(strip('offenplan')).toEqual(strip('planino'));
  });

  it('Abmelden vor der Wahl: Nach der Wahl fehlt nur Frau Demirs Antwort, ohne Aufforderung zum Abmelden', () => {
    const early = playM6(directM6(), { early: true });
    expect(beat6(early.at(-2)!)).toBe('m6-empfehlung');
    expect(early.at(-2)!.overlay).toBeNull();
    expect(taskText(early.at(-2)!)).toMatch(/Lies Frau Demirs Antwort in der Mail/);
    expect(early.at(-1)!.overlay).toBe('mission-m6-end');
    expect(texts(early.at(-1)!)).not.toContain('nyx.m6.abmelden');
    const late = playM6(directM6()).at(-1)!;
    expect(texts(late)).toContain('nyx.m6.abmelden');
  });

  it('mitten im Schritt „Schalter“ abgemeldet: neu anmelden, dann geht es weiter', () => {
    const at = playM6(directM6()).find((s) => beat6(s) === 'm6-schalter')!;
    const again = M6_STEPS.login(M6_STEPS.logout(at));
    expect(again.remote?.host).toBe('test-handy');
    expect(beat6(M6_STEPS.schalter(again))).toBe('m6-empfehlung');
  });

  it('jeder Zwischenstand übersteht Neuladen und Export', async () => {
    for (const s of playM6(directM6({ style: 'root' }), { challenge: true })) {
      expect(beat6(restoreState(serialize(s), 1_000))).toBe(beat6(s));
      expect(serialize(await importCode(await exportCode(s), 1_000)).marks).toEqual(serialize(s).marks);
    }
  });

  it('Stilwechsel nach jedem Schritt', () => {
    let s = directM6({ style: 'root' });
    const order = ['accept', 'login', 'ort', 'profil', 'irrtum', 'herkunft', 'geldweg', 'schalter', 'bogen'] as const;
    order.forEach((k, i) => {
      s = act6(s, { type: 'setSettings', settings: { style: STYLES[i % 3] } });
      s = M6_STEPS[k](s);
    });
    expect(M6_STEPS.antwort(M6_STEPS.logout(M6_STEPS.wahl(s, 'planino'))).overlay).toBe('mission-m6-end');
  });

  it('freiwillig „Ohne Namen“: Eine falsche Zeile zählt nicht und lässt noch einmal wählen', () => {
    const at = M6_STEPS.schalter(playM6(directM6()).find((s) => beat6(s) === 'm6-schalter')!);
    const msg = at.messages.find((m) => m.textId === 'pixel.m6.umfrage')!;
    const wrong = act6(at, { type: 'choose', messageId: msg.id, choiceId: 'm6-umfrage-1' });
    expect(fails6(wrong)).toBe(0);
    expect(wrong.messages.at(-1)).toMatchObject({ textId: 'pixel.m6.umfrage.nein', choices: ['m6-umfrage-2', 'm6-umfrage-3', 'm6-umfrage-5'] });
    expect(texts(M6_STEPS.umfrage(wrong))).toContain('pixel.m6.umfrage.ja');
    // Jede falsche Zeile fällt weg: nach drei Versuchen bleibt nur die richtige, mehr Nachfragen gibt es nicht.
    const pick = (s: GameState, id: 'm6-umfrage-2' | 'm6-umfrage-5') => act6(s, { type: 'choose', messageId: s.messages.at(-1)!.id, choiceId: id });
    const last = pick(pick(wrong, 'm6-umfrage-5'), 'm6-umfrage-2');
    expect(last.messages.at(-1)!.choices).toEqual(['m6-umfrage-3']);
    expect(texts(last).filter((t) => t === 'pixel.m6.umfrage.nein')).toHaveLength(3);
  });

  it('offene Knöpfe der Umfrage verschwinden mit dem Missionsende', () => {
    const states = playM6(directM6());
    const frage = states.at(-1)!.messages.find((m) => m.textId === 'pixel.m6.umfrage')!;
    expect(choiceOpen(frage, states.find((s) => beat6(s) === 'm6-empfehlung')!)).toBe(true);
    expect(choiceOpen(frage, states.at(-1)!)).toBe(false);
    expect(choiceOpen(frage, M6_STEPS.close(states.at(-1)!))).toBe(false);
  });
});

describe('Lage in der Kette', () => {
  const upTo6 = BEATS.slice(0, BEATS.findIndex((b) => b.id === 'm6-ende') + 1);
  const missions6 = MISSIONS.slice(0, MISSIONS.findIndex((m) => m.id === 'm6') + 1);
  const close = (beats: Beat[], missions: MissionDef[], s: GameState) => createReducer(beats, missions)(s, { type: 'closeOverlay', now: 1_000 });
  const atEnd = () => playM6(directM6()).at(-1)!;

  it('als letzte Mission: Overlay zu, Mission abgeschlossen, nichts startet neu', () => {
    const s = close(upTo6, missions6, atEnd());
    expect(s.overlay).toBeNull();
    expect(s.flags).toContain('mission.closed:m6');
    expect(s.beat).toBe(upTo6.length - 1);
    expect(s.messages).toEqual(atEnd().messages);
  });

  it('als mittlere Mission: Die Nachfolgerin beginnt', () => {
    const next: Beat = { id: 'm98-start', task: 'task.m6-auftrag', enter: [{ type: 'flag', flag: 'm98.da' }], until: ['m98.fertig'] };
    const def = { ...missions6.at(-1)!, id: 'm98', firstBeat: 'm98-start' } as unknown as MissionDef;
    const s = close([...upTo6, next], [...missions6, def], atEnd());
    expect(s.beat).toBe(upTo6.length);
    expect(s.flags).toEqual(expect.arrayContaining(['mission.closed:m6', 'm98.da']));
  });

  // Läuft von selbst mit, sobald es eine Mission nach 6 gibt.
  it.skipIf(MISSIONS.at(-1)!.id === 'm6')('Direktstart Mission 6, dann die echte nächste Mission', () => {
    const s = M6_STEPS.close(atEnd());
    expect(beat6(s)).toBe(MISSIONS[MISSIONS.findIndex((m) => m.id === 'm6') + 1].firstBeat);
  });

  // Mission 5 entsteht in einem eigenen Zweig: übersprungen, solange sie fehlt; nach dem Zusammenführen läuft der Test mit.
  const M5_DA = MISSIONS.some((m) => m.id === 'm5') && !!DIRECT_PLAYS.m5;
  it.skipIf(!M5_DA).each(STYLES)('Direktstart Mission 5, dann Mission 6 (Stil %s)', (style) => {
    const s = M6_STEPS.close(DIRECT_PLAYS.m5!({ style }).at(-1)!);
    expect(beat6(s)).toBe('m6-auftrag');
    expect(playM6(s).at(-1)!.overlay).toBe('mission-m6-end');
  });

  // Ohne Mission 5 folgt Mission 6 direkt auf Mission 4; mit ihr deckt der Test darüber den Übergang ab.
  it.skipIf(M5_DA).each(STYLES)('Direktstart Mission 4, dann weiter bis zum Ende von Mission 6 (Stil %s)', (style) => {
    const s = M6_STEPS.close(DIRECT_PLAYS.m4!({ style }).at(-1)!);
    expect(playM6(s).at(-1)!.overlay).toBe('mission-m6-end');
  });
});

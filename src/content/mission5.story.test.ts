/** Story von Mission 5: Durchspiel je Stil und Wahl, Direkteinstieg, freiwillige Aufgabe (3.1, 3.3, 3.7, 5.1). */
import { describe, expect, it } from 'vitest';
import { SAVE_V11_M4_ZU } from '../engine/fixtures/saveV11';
import { restoreState, serialize } from '../engine/persistence';
import type { GameState, Style } from '../engine/types';
import { choiceOpen } from '../logic/chatTimeline';
import { M98_BEATS } from '../test/m99';
import { beatsOf } from '../test/story';
import { BEATS } from './de/story';
import { beat5, choose5, directM5, emit5, fails5, M5_STEPS, playM5, term5, type Serie5 } from '../test/m5';

const STYLES: Style[] = ['user', 'admin', 'root'];
const WAYS: Serie5[] = ['an', 'aus', 'wahl'];
const texts = (s: GameState) => s.messages.map((m) => m.textId);

describe('Durchspiel', () => {
  it('acht Beats; der letzte wartet nur auf mission.closed:m5', () => {
    const beats = beatsOf('m5');
    expect(beats.map((b) => b.id)).toEqual(['m5-post', 'm5-protokoll', 'm5-nachbau', 'm5-schleife', 'm5-umbau', 'm5-serie', 'm5-kasten', 'm5-ende']);
    expect(beats.at(-1)!.until).toEqual(['mission.closed:m5']);
  });

  it.each(STYLES.flatMap((style) => WAYS.map((way) => [style, way] as const)))('%s, Serie %s: ohne Fehlversuch bis zum Abschluss, Rang bleibt', (style, way) => {
    const states = playM5(directM5({ style }), { way });
    const end = states.at(-1)!;
    expect(end.overlay).toBe('mission-m5-end');
    expect(states.map((s) => fails5(s)[1]).reduce((a, b) => a + b, 0)).toBe(0);
    expect(WAYS.filter((w) => end.flags.includes(`m5.serie.${w}`))).toEqual([way]);
    expect(texts(end)).toContain(`nyx.m5.serie.${way}`);
    const closed = M5_STEPS.close(end);
    expect(closed.flags).toContain('mission.closed:m5');
    expect(closed.rank).toBe(4);
    expect(closed.overlay).toBeNull();
  });

  it('nach dem Abschluss von Mission 4 geht es ohne Neustart weiter', () => {
    const s = restoreState(SAVE_V11_M4_ZU, 1);
    expect(beat5(s)).toBe('m5-post');
    expect(s.mails).toContain('feed-anfrage');
    expect(playM5(s).at(-1)!.overlay).toBe('mission-m5-end');
  });
});

describe('Ende mit und ohne Nachfolgerin', () => {
  it('mit Nachfolgerin beginnt nach dem Schließen genau deren erster Beat', () => {
    const end = playM5(directM5()).at(-1)!;
    const at = BEATS.findIndex((b) => b.id === 'm5-ende') + 1;
    const later = BEATS.splice(at);
    BEATS.push(...M98_BEATS);
    try {
      const s = M5_STEPS.close(end);
      expect(beat5(s)).toBe('m98-start');
      expect(s.flags).toEqual(expect.arrayContaining(['mission.closed:m5', 'm98.da']));
    } finally {
      BEATS.splice(at, BEATS.length, ...later);
    }
  });

  it('als letzte Mission endet sie sauber; kommt später eine Nachfolgerin dazu, geht der gespeicherte Stand weiter', () => {
    const end = playM5(directM5()).at(-1)!;
    const at = BEATS.findIndex((b) => b.id === 'm5-ende') + 1;
    const later = BEATS.splice(at);
    try {
      const s = M5_STEPS.close(end);
      expect(beat5(s)).toBe('m5-ende');
      expect(s.overlay).toBeNull();
      expect(s.puzzle).toBeNull();
      const saved = JSON.parse(JSON.stringify(serialize(s)));
      expect(restoreState(saved, 1).overlay).toBeNull();
      BEATS.push(...M98_BEATS);
      expect(beat5(restoreState(saved, 1))).toBe('m98-start');
    } finally {
      BEATS.splice(at, BEATS.length, ...later);
    }
  });
});

describe('Freischaltungen beim Direkteinstieg', () => {
  it('Annehmen bringt Labor, Handbuch und Teamseite; „Feeds selbst einstellen“ kommt nach dem Umbau', () => {
    const start = directM5();
    expect(start.apps).toEqual(expect.arrayContaining(['mail', 'chat', 'browser']));
    expect(start.apps).not.toContain('feedlabor');
    const s = M5_STEPS.accept(start);
    expect(s.apps).toContain('feedlabor');
    expect(s.handbook).toContain('feed-sortiert');
    expect(s.pages).toContain('neon-team');
    const states = playM5(start);
    expect(states.filter((x) => x.handbook.includes('feed-einstellen')).map(beat5)[0]).toBe('m5-serie');
  });
});

describe('Freiwillige root-Aufgabe (D18)', () => {
  const at = (style: Style) => playM5(directM5({ style })).find((s) => beat5(s) === 'm5-schleife')!;

  it('nur im Stil root', () => {
    expect(texts(at('root'))).toContain('nyx.m5.log');
    for (const style of ['user', 'admin'] as const) {
      expect(texts(at(style))).not.toContain('nyx.m5.log');
      expect(at(style).flags).not.toContain('m5.log.offen');
    }
  });

  it('mit grep gelöst; der Weg geht weiter', () => {
    const s = choose5(term5(at('root'), 'grep getippt mo-freitag.log'), 'm5-log-1703');
    expect(texts(s)).toContain('nyx.m5.log.ok');
    expect(beat5(s)).toBe('m5-schleife');
  });

  it('falsche Antworten zählen nicht und lassen sich verbessern, in jeder Reihenfolge', () => {
    for (const [a, b] of [['m5-log-1720', 'm5-log-1745'], ['m5-log-1745', 'm5-log-1720']]) {
      let s = choose5(at('root'), a);
      expect(s.messages.at(-1)).toMatchObject({ textId: 'nyx.m5.log.nein', choices: expect.not.arrayContaining([a]) });
      s = choose5(s, b);
      expect(s.messages.at(-1)!.choices).toEqual(['m5-log-1703']);
      s = choose5(s, 'm5-log-1703');
      expect(texts(s).at(-1)).toBe('nyx.m5.log.ok');
      expect(fails5(s)).toEqual([0, 0]);
    }
  });

  it('übergangen: Der Umbau beginnt, die Knöpfe verschwinden, niemand erwähnt die Aufgabe', () => {
    const before = at('root');
    const msg = before.messages.find((m) => m.textId === 'nyx.m5.log')!;
    expect(choiceOpen(msg, before)).toBe(true);
    const s = M5_STEPS.round(M5_STEPS.round(M5_STEPS.round(before)));
    expect(beat5(s)).toBe('m5-umbau');
    expect(choiceOpen(msg, s)).toBe(false);
    expect(texts(playM5(directM5({ style: 'root' })).at(-1)!)).not.toContain('nyx.m5.log.ok');
  });

  it('andere offene Fragen bleiben sichtbar: Serie im eigenen Beat', () => {
    const s = playM5(directM5()).find((x) => beat5(x) === 'm5-serie')!;
    expect(choiceOpen(s.messages.find((m) => m.textId === 'nyx.m5.frage')!, s)).toBe(true);
  });
});

it('fremde Ereignisse überspringen keinen Beat', () => {
  const s = M5_STEPS.accept(directM5());
  for (const e of ['mission.closed:m5', 'feed.loop', 'm5.serie.done']) expect(beat5(emit5(s, e)), e).toBe('m5-protokoll');
});

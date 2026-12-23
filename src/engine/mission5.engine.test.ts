/** Reducer von Mission 5: Zähler, ungültige Werte, Stilwechsel, eigene Dateien im Terminal, Neuladen (add-mission-5-endlosschleife 2.4, 2.6, 5.2). */
import { describe, expect, it } from 'vitest';
import { BOX_SOLUTION, MO_LOG, SWYP, type Weights } from '../content/de/feed';
import { appliedBrakes, appliedWeights, withFixed } from '../logic/feed';
import { renderTermLine } from '../logic/terminal';
import { ui } from '../logic/text';
import { answer5, beat5, box5, directM5, fails5, GOOD_BRAKES, m5Reducer, M5_STEPS, nachbau5, playM5, round5, term5, umbau5, UMBAU_SOLUTION } from '../test/m5';
import { exportCode, importCode, loadLocal, saveLocal } from './persistence';
import type { GameState, Style } from './types';

const STYLES: Style[] = ['user', 'admin', 'root'];
const NULL: Weights = { look: 0, like: 0, follow: 0, hype: 0 };
const at = (id: string, style: Style = 'admin') => playM5(directM5({ style })).find((s) => beat5(s) === id)!;
const withStyle = (s: GameState, style: Style) => m5Reducer(s, { type: 'setSettings', settings: { style }, now: 1 });
const out = (s: GameState) => {
  const i = s.terminal.lines.map((l) => l.kind).lastIndexOf('in');
  return s.terminal.lines.slice(i + 1).map(renderTermLine);
};

describe('Protokoll-Frage', () => {
  it('falsch zählt, richtig führt weiter, Unbekanntes ändert nichts', () => {
    const s = at('m5-protokoll');
    const wrong = answer5(s, 'skaten');
    expect(fails5(wrong)).toEqual([1, 1]);
    expect(beat5(wrong)).toBe('m5-protokoll');
    expect(answer5(s, 'quatsch' as 'zoff')).toBe(s);
    expect(beat5(answer5(wrong, 'zoff'))).toBe('m5-nachbau');
  });
});

describe('Nachbau und Umbau', () => {
  it('jede vierte Berechnung ohne Lösung zählt; beide Rätsel starten bei 0', () => {
    for (const style of STYLES) {
      let s = at('m5-nachbau', style);
      expect(fails5(s)).toEqual([0, 0]);
      for (let i = 1; i <= 8; i++) {
        s = nachbau5(s, NULL);
        expect(fails5(s)[1], `${style} ${i}`).toBe(Math.floor(i / 4));
      }
      s = nachbau5(nachbau5(s, NULL), SWYP);
      s = round5(round5(round5(s)));
      expect(beat5(s)).toBe('m5-umbau');
      expect(fails5(s)).toEqual([0, 0]);
      for (let i = 1; i <= 4; i++) s = umbau5(s, SWYP, { ende: 0, autoplay: 1, push: 0 });
      expect(fails5(s)[1]).toBe(1);
    }
  });

  it('ungültige Werte, fremde Beats und fehlende Bremsen ändern nichts', () => {
    const s = at('m5-nachbau', 'root');
    for (const bad of [4, -1, 1.5, Number.NaN]) expect(nachbau5(s, { ...NULL, look: bad })).toBe(s);
    expect(umbau5(s, UMBAU_SOLUTION, GOOD_BRAKES)).toBe(s);
    expect(round5(s)).toBe(s);
    expect(box5(s, [...BOX_SOLUTION])).toBe(s);
    const u = at('m5-umbau', 'root');
    expect(umbau5(u, UMBAU_SOLUTION, { ...GOOD_BRAKES, push: 3 })).toBe(u);
    expect(m5Reducer(u, { type: 'feedApply', lab: 'umbau', weights: UMBAU_SOLUTION, now: 1 })).toBe(u);
  });

  it('feste Gewichte des Stils gewinnen gegen übergebene', () => {
    const s = nachbau5(at('m5-nachbau', 'user'), { look: 3, like: 3, follow: 3, hype: 2 });
    expect(beat5(s)).toBe('m5-schleife');
    expect(appliedWeights(s, 'nachbau')).toEqual(SWYP);
  });

  it('Stilwechsel mitten im Rätsel ist nie eine Sackgasse, Gelöstes bleibt stehen', () => {
    for (const from of STYLES)
      for (const to of STYLES) {
        const n = withStyle(nachbau5(at('m5-nachbau', from), { look: 1, like: 2, follow: 3, hype: 1 }), to);
        expect(appliedWeights(n, 'nachbau')).toEqual(withFixed('nachbau', to, appliedWeights(n, 'nachbau')));
        expect(beat5(nachbau5(n, SWYP)), `Nachbau ${from} → ${to}`).toBe('m5-schleife');
        const u = withStyle(umbau5(at('m5-umbau', from), NULL, { ende: 0, autoplay: 1, push: 2 }), to);
        const done = umbau5(u, UMBAU_SOLUTION, GOOD_BRAKES);
        expect(beat5(done), `Umbau ${from} → ${to}`).toBe('m5-serie');
        for (const style of STYLES) {
          expect(appliedWeights(withStyle(done, style), 'umbau')).toEqual(UMBAU_SOLUTION);
          expect(appliedWeights(withStyle(done, style), 'nachbau')).toEqual(SWYP);
        }
      }
  });
});

describe('Runden und Kasten', () => {
  it('drei Runden, danach passiert nichts mehr', () => {
    let s = at('m5-schleife');
    s = round5(round5(s));
    expect(beat5(s)).toBe('m5-schleife');
    s = round5(s);
    expect(beat5(s)).toBe('m5-umbau');
    expect(round5(s)).toBe(s);
  });

  it('nur fünf verschiedene bekannte Karten; falsch zählt', () => {
    const s = at('m5-kasten');
    expect(box5(s, ['haengen'])).toBe(s);
    expect(box5(s, ['haengen', 'haengen', 'merkt', 'mehr', 'geld'])).toBe(s);
    expect(box5(s, ['haengen', 'x', 'merkt', 'mehr', 'geld'])).toBe(s);
    const wrong = box5(s, ['schwach', 'merkt', 'mehr', 'laenger', 'geld']);
    expect(fails5(wrong)).toEqual([1, 1]);
    expect(box5(wrong, [...BOX_SOLUTION]).overlay).toBe('mission-m5-end');
  });
});

it('Stand mit drei Runden, aber ohne feed.loop: Laden bietet die letzte Runde wieder an', async () => {
  const s = at('m5-schleife');
  const stuck: GameState = { ...s, dials: { ...s.dials, 'm5-runde': 3 } };
  saveLocal(stuck);
  for (const back of [loadLocal()!, await importCode(await exportCode(stuck))]) {
    expect(back.dials['m5-runde']).toBe(2);
    expect(beat5(round5(back))).toBe('m5-umbau');
  }
  // Mit dem Ereignis bleibt der Wert stehen.
  saveLocal(at('m5-umbau'));
  expect(loadLocal()!.dials['m5-runde']).toBe(3);
});

describe('Eigene Datei im Terminal (D18)', () => {
  const s = at('m5-schleife', 'root');

  it('ls, cat und grep lesen sie ohne Anmeldung; cat kürzt sichtbar', () => {
    expect(out(term5(s, 'ls')).join(' ')).toContain('mo-freitag.log');
    const cat = out(term5(s, 'cat mo-freitag.log'));
    expect(cat.slice(0, 20)).toEqual(MO_LOG.slice(0, 20));
    expect(cat.length).toBe(21);
    const grep = out(term5(s, 'grep getippt mo-freitag.log'));
    expect(grep).toHaveLength(4);
    expect(grep[3]).toContain('17:03 Zoff getippt 60s');
    expect(out(term5(s, 'cat mo-freitag.log | grep getippt'))).toHaveLength(4);
  });

  it('andere Dateien gibt es nicht; ohne Freigabe fehlt auch diese', () => {
    // Mission 2 liegt hinter uns: Statt des Hinweises zur Anmeldung antwortet der Dateibaum mit der Übungskiste.
    const other = term5(s, 'cat notiz.txt');
    expect(out(other).join(' ')).toMatch(/gibt es hier nicht: notiz\.txt/);
    expect(other.puzzle?.fails).toBe(s.puzzle?.fails);
    expect(other.flags).not.toContain('path.unknown');
    const admin = at('m5-schleife', 'admin');
    for (const cmd of ['ls', 'cat mo-freitag.log', 'grep getippt mo-freitag.log']) {
      const text = out(term5(admin, cmd)).join('\n');
      expect(text, cmd).toMatch(cmd === 'ls' ? /^uebungskiste\/$/ : /gibt es hier nicht: mo-freitag\.log/);
      expect(text, cmd).not.toMatch(/getippt \d+s/);
    }
  });

  it('ohne Datei, ohne Muster oder mit Option kommt die Benutzungshilfe', () => {
    for (const cmd of ['cat', 'grep', 'grep getippt', 'grep -i getippt mo-freitag.log']) {
      expect(out(term5(s, cmd)), cmd).toEqual([ui(cmd === 'cat' ? 'term.catUsage' : 'term.grepUsage')]);
    }
  });

  it('die Ausgabe übersteht das Neuladen', () => {
    saveLocal(term5(s, 'grep getippt mo-freitag.log'));
    expect(out(loadLocal()!)).toHaveLength(4);
  });
});

describe('5.2 Neuladen und Export-Code in jedem Beat', () => {
  it.each(STYLES)('%s: gleicher Zustand danach', async (style) => {
    for (const s of playM5(directM5({ style }), { challenge: true })) {
      saveLocal(s);
      const reloaded = loadLocal()!;
      const imported = await importCode(await exportCode(s));
      for (const x of [reloaded, imported]) {
        expect(beat5(x)).toBe(beat5(s));
        expect({ dials: x.dials, marks: x.marks, flags: x.flags, overlay: x.overlay, chosen: x.chosen, apps: x.apps, handbook: x.handbook }).toEqual({
          dials: s.dials, marks: s.marks, flags: s.flags, overlay: s.overlay, chosen: s.chosen, apps: s.apps, handbook: s.handbook,
        });
        expect(appliedBrakes(x)).toEqual(appliedBrakes(s));
      }
    }
  });

  it('verfälschte Werte im Spielstand lösen nichts und stürzen nicht ab', () => {
    const s = at('m5-nachbau', 'root');
    const key = 'whoami-hacker.save';
    saveLocal(s);
    const raw = JSON.parse(localStorage.getItem(key)!);
    localStorage.setItem(key, JSON.stringify({ ...raw, dials: { ...raw.dials, 'm5-nachbau-look': 99, 'm5-runde': -4 } }));
    const back = loadLocal();
    if (back) expect(appliedWeights(back, 'nachbau')).toEqual(NULL);
  });
});

it('M5_STEPS deckt den ganzen Weg ab', () => {
  const end = playM5(directM5()).at(-1)!;
  expect(M5_STEPS.close(end).flags).toContain('mission.closed:m5');
});

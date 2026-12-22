/** Aufgabentexte (task-display): ein Text je Beat und Stil, kurz, ohne Lösung. */
import { BEATS } from './de/story';
import { TEXTS, type TextKey } from './de/texts';
import { UI } from './de/ui';
import { MISSIONS } from './de/missions';
import { AGPC_PATHS, AGPC_PROCESSES } from './de/agpc';
import { NOTE_SHIFT, GRUSS_SHIFT, BACKUP_KEY, SECRET_MASK, NOTE_CHECKSUM } from './de/uebergabe';
import { resolveText } from '../logic/text';
import { currentMission, currentTask, missionShort, storyFinished, taskText } from '../logic/orientation';
import { atStoryEnd, playAll, beatOf } from '../test/story';
import type { GameState, Style } from '../engine/types';

const STYLES: Style[] = ['user', 'admin', 'root'];
const TASK_KEYS = (Object.keys(TEXTS) as TextKey[]).filter((k) => k.startsWith('task.'));
const withStyle = (s: GameState, style: Style): GameState => ({ ...s, settings: { ...s.settings, style } });
const ALL = playAll();
const at = (id: string) => ALL.find((s) => beatOf(s) === id)!;
const enterTypes = (id: string) => BEATS.find((b) => b.id === id)!.enter.map((e) => e.type);

describe('5.1 currentTask und currentMission', () => {
  it('Schritt-Wechsel in m2-grenze nach „fragen“ und in m4-schluessel nach „Telefon“', () => {
    const g = at('m2-grenze');
    expect(currentTask(g)).toEqual({ kind: 'text', key: 'task.m2-grenze' });
    expect(currentTask({ ...g, flags: [...g.flags, 'grenze.fragen'] })).toEqual({ kind: 'text', key: 'task.m2-grenze.lesen' });
    const k = at('m4-schluessel');
    expect(currentTask({ ...k, flags: k.flags.filter((f) => f !== 'choice:m4-schluessel-telefon') })).toEqual({ kind: 'text', key: 'task.m4-schluessel' });
    expect(currentTask({ ...k, flags: [...k.flags, 'choice:m4-schluessel-telefon'] })).toEqual({ kind: 'text', key: 'task.m4-schluessel.backup' });
  });

  it('Overlay-Beat → task.overlay, nach dem letzten Beat → task.end', () => {
    expect(currentTask(at('m7-hack'))).toEqual({ kind: 'ui', key: 'task.overlay' });
    const last = atStoryEnd(ALL[ALL.length - 1]);
    expect(storyFinished(last)).toBe(true);
    expect(currentTask(last)).toEqual({ kind: 'ui', key: 'task.end' });
    expect(storyFinished(at('m4-neon'))).toBe(false);
  });

  it('Mission über MISSIONS: Prolog, M1 … M4', () => {
    expect(missionShort(currentMission(ALL[0]))).toBe('Prolog');
    expect(missionShort(currentMission(at('m4-board')))).toBe('M1');
    expect(missionShort(currentMission(at('m2-grenze')))).toBe('M2');
    expect(currentMission(at('m3-dns')).id).toBe('m3');
    expect(currentMission(at('m4-neon')).id).toBe('m4');
  });
});

describe('5.2 ein Aufgabentext je Beat und Stil', () => {
  it('jeder Beat ohne eigenen Text besteht nur aus einem Overlay (Overlay, Rang oder Missionsende) oder ist ein Tor', () => {
    for (const b of BEATS.filter((x) => !x.task)) expect(enterTypes(b.id).some((t) => t === 'overlay' || t === 'rank' || t === 'missionEnd') || MISSIONS.some((m) => m.sensitive && b.id === `${m.id}-tor`), b.id).toBe(true);
  });

  it('jeder Zwischenstand der Story liefert in jedem Stil einen nicht leeren Text', () => {
    for (const s of ALL) for (const st of STYLES) expect(taskText(withStyle(s, st)).trim().length, `${beatOf(s)} ${st}`).toBeGreaterThan(5);
  });

  it('jeder task-Schlüssel hat user, admin und root', () => {
    for (const k of TASK_KEYS) {
      const def = TEXTS[k] as unknown as Record<Style, string>;
      for (const st of STYLES) expect(typeof def[st], `${k} ${st}`).toBe('string');
    }
  });
});

describe('5.3 Länge und Spoiler', () => {
  it('höchstens 70 Zeichen, im Stil root höchstens 50', () => {
    for (const k of TASK_KEYS)
      for (const st of STYLES) {
        const text = resolveText(TEXTS[k], st);
        expect(text.length, `${k} ${st}: ${text}`).toBeLessThanOrEqual(st === 'root' ? 50 : 70);
      }
    for (const k of ['task.overlay', 'task.end'] as const) expect(UI[k].length).toBeLessThanOrEqual(70);
  });

  /** Lösungswörter aller Missionen und zusätzlich Gerät, Port, Verschiebungen, Pfade und Ausgänge von Wahlen. */
  const target = AGPC_PROCESSES.find((p) => p.kind === 'target')!;
  const SPOILERS = [
    ...MISSIONS.flatMap((m) => m.solutionMarkers),
    ...Object.values(AGPC_PATHS),
    target.name,
    String(target.pid),
    'skingen',
    'Kamera',
    'Port',
    'Krümel',
    String(NOTE_SHIFT),
    String(GRUSS_SHIFT),
    BACKUP_KEY,
    SECRET_MASK,
    NOTE_CHECKSUM,
    'Telefon',
    'melden',
    'lahmlegen',
    'warnen',
    'whoami',
  ].filter((w) => typeof w === 'string' && w.length >= 3);

  it('kein Aufgabentext enthält ein Wort aus der Spoiler-Liste, keine Ziffer, keinen Pfad', () => {
    for (const k of TASK_KEYS)
      for (const st of STYLES) {
        const text = resolveText(TEXTS[k], st);
        for (const w of SPOILERS) expect(text.toLowerCase(), `${k} ${st} enthält „${w}“`).not.toContain(w.toLowerCase());
        expect(text, k).not.toMatch(/\d|\//);
      }
  });

  it('der Test schlägt bei einem eingebauten Spoiler an', () => {
    const leak = `Finde ${MISSIONS[1].solutionMarkers[0]}.`;
    expect(SPOILERS.some((w) => leak.toLowerCase().includes(w.toLowerCase()))).toBe(true);
  });

  it('task.end ohne „bald“ und „demnächst“, ohne Druck (keine Zähler, „nur noch“)', () => {
    expect(UI['task.end']).not.toMatch(/bald|demnächst/i);
    for (const k of TASK_KEYS) for (const st of STYLES) expect(resolveText(TEXTS[k], st), k).not.toMatch(/nur noch|Schritt \d|%|Sekunden|Minuten/);
  });
});

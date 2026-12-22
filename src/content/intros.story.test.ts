/**
 * Einführungskarten in der Story (topic-intros, Tasks 1.1, 1.5, 1.6): Die Karte ist eine gewöhnliche Chat-Nachricht,
 * ändert keine Bedingung eines Beats und keinen Spielstand-Aufbau; der Handbuch-Eintrag „Terminal“ ist in Mission 1,
 * beim Direkteinstieg und in alten Ständen da.
 */
import { describe, expect, it } from 'vitest';
import { BEATS } from './de/story';
import { MISSIONS } from './de/missions';
import { HANDBOOK } from './de/handbook';
import { INTROS } from './de/intros';
import { createReducer } from '../engine/reducer';
import { restoreState, serialize, SAVE_VERSION } from '../engine/persistence';
import { atTerminal } from '../test/states';
import { directM2, M2_STEPS } from '../test/m2';
import { directM3, M3_STEPS } from '../test/m3';
import { directM4, M4_STEPS } from '../test/m4';
import type { GameState } from '../engine/types';

const T = 1_000;
const real = createReducer(BEATS);
const beat = (id: string) => BEATS.find((b) => b.id === id)!;
const texts = (s: GameState) => s.messages.map((m) => m.textId);
/** Nachrichten-Schlüssel eines Beats in Reihenfolge (ohne Bedingungen). */
const beatMessages = (id: string): string[] => beat(id).enter.flatMap((e) => (e.type === 'message' ? [e.textId] : []));

describe('1.5 Karten an ihrer Stelle in der Story', () => {
  it('jede Karte steht genau einmal in der Story, in ihrem Beat, nach der genannten Nachricht', () => {
    const where: Record<string, [string, string]> = {
      'intro.terminal': ['m12-whoami', 'nyx.terminal'],
      'intro.dateien': ['m2-auftrag', 'raptor.m2.hello'],
      'intro.netzwerk': ['m3-auftrag', 'pixel.m3.hello'],
      'intro.verschluesselung': ['m4-auftrag', 'kiwi.m4.hello'],
    };
    for (const intro of Object.values(INTROS)) {
      const [beatId, after] = where[intro.textId];
      const count = BEATS.flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]).filter((e) => e.type === 'message' && e.textId === intro.textId).length;
      expect(count, intro.textId).toBe(1);
      const msgs = beatMessages(beatId);
      expect(msgs.indexOf(intro.textId), intro.textId).toBeGreaterThan(msgs.indexOf(after));
      // Nyx schickt die Karte: kein anderer Absender, keine Antwort-Knöpfe, keine Bedingung.
      const e = beat(beatId).enter.find((x) => x.type === 'message' && x.textId === intro.textId)!;
      expect(e).toEqual({ type: 'message', conv: 'nyx', textId: intro.textId });
    }
  });

  it('die Bedingungen der vier Beats bleiben unverändert', () => {
    expect(beat('m12-whoami').until).toEqual(['terminal:whoami']);
    expect(beat('m2-auftrag').until).toEqual(['mail.action:ag-anfrage']);
    expect(beat('m3-auftrag').until).toEqual(['mail.action:kiste-anfrage']);
    expect(beat('m4-auftrag').until).toEqual(['mail.action:kiste-uebergabe']);
  });

  it('Mission 1: Karte nach Nyx’ Satz, Handbuch „Terminal“ neu; whoami ohne Karte geht weiter, ohne Fehlversuch', () => {
    const s = atTerminal();
    expect(BEATS[s.beat].id).toBe('m12-whoami');
    expect(texts(s).slice(-2)).toEqual(['nyx.terminal', 'intro.terminal']);
    expect(s.handbook).toContain('terminal');
    expect(s.newHandbook).toContain('terminal');
    const next = real(s, { type: 'terminalRun', raw: 'whoami', now: T });
    expect(BEATS[next.beat].id).toBe('m13-spark');
    expect(next.puzzle?.fails ?? 0).toBe(0);
  });

  it('Direkteinstieg in Mission 2 bis 4: Handbuch „Terminal“ frei, Themen-Karte nach dem Auftrag', () => {
    const cases = [
      [directM2(), M2_STEPS.acceptOnly, 'intro.dateien'],
      [directM3(), M3_STEPS.acceptOnly, 'intro.netzwerk'],
      [directM4(), M4_STEPS.acceptOnly, 'intro.verschluesselung'],
    ] as const;
    for (const [start, accept, key] of cases) {
      expect(start.handbook, key).toContain('terminal');
      const s = accept(start);
      expect(texts(s), key).toContain(key);
      // Die Terminal-Karte aus Mission 1 wird nicht nachgereicht.
      expect(texts(s), key).not.toContain('intro.terminal');
    }
  });

  it('Startprofile von Mission 2 bis 4 enthalten „Terminal“, Mission 1 nicht (dort kommt er mit dem Terminal)', () => {
    for (const m of MISSIONS) {
      // Ab Mission 5 legt jede Mission selbst fest, ob sie das Terminal braucht (Mission 7 und 8 brauchen es nicht).
      if (!m.start || !['m1', 'm2', 'm3', 'm4'].includes(m.id)) continue;
      expect(m.start.handbook.includes('terminal'), m.id).toBe(m.id !== 'm1');
    }
  });
});

describe('1.6 Handbuch-Eintrag „Terminal“', () => {
  it('steht direkt vor „Dateien & Pfade“, mit Lexikon-Verweis und „Im echten Leben“', () => {
    const i = HANDBOOK.findIndex((h) => h.id === 'terminal');
    expect(HANDBOOK[i + 1].id).toBe('dateien-pfade');
    const h = HANDBOOK[i];
    expect(h.encyclopedia).toBe('terminal');
    expect(h.core).toBe('Im Terminal sagst du dem Computer mit kurzen Befehlen, was er tun soll.');
    for (const w of ['Enter', 'help', 'help whoami', 'Optionen', 'Minus', 'Tab', 'Pfeiltaste nach oben', 'man']) expect(h.short, w).toContain(w);
    expect(h.short.split(/(?<=[.!?])\s+/).length).toBeLessThanOrEqual(5);
    expect(h.deep).toMatch(/Ein unbekannter Befehl macht nichts kaputt: Der Computer sagt nur, dass er ihn nicht kennt\./);
    expect(h.realLife).toEqual(['Kopier nie Befehle von Fremden in ein echtes Terminal.', 'Willst du es ausprobieren? Frag eine erwachsene Person.']);
  });
});

describe('1.1 Spielstand: neue Schlüssel ohne Versionswechsel', () => {
  it('eine gespeicherte Nachricht intro.terminal lädt, die Version bleibt', () => {
    const s = atTerminal();
    const raw = serialize(s);
    expect(raw.version).toBe(SAVE_VERSION);
    const loaded = restoreState(JSON.parse(JSON.stringify(raw)), T);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(texts(loaded)).toContain('intro.terminal');
  });

  it('alter Stand mit whoami, aber ohne Eintrag „Terminal“: nach dem Laden frei, ohne „Neu“', () => {
    const s = real(atTerminal(), { type: 'terminalRun', raw: 'whoami', now: T });
    const raw = serialize(s) as Record<string, unknown>;
    const old = {
      ...raw,
      handbook: (raw.handbook as string[]).filter((h) => h !== 'terminal'),
      newHandbook: (raw.newHandbook as string[]).filter((h) => h !== 'terminal'),
      messages: (raw.messages as Array<{ textId: string }>).filter((m) => m.textId !== 'intro.terminal'),
    };
    const loaded = restoreState(JSON.parse(JSON.stringify(old)), T);
    expect(loaded.version).toBe(SAVE_VERSION);
    expect(loaded.handbook).toContain('terminal');
    expect(loaded.newHandbook).not.toContain('terminal');
    // Die Karte wird nicht nachgereicht (design.md D3).
    expect(texts(loaded)).not.toContain('intro.terminal');
  });

  it('ohne whoami (Prolog) gibt es den Eintrag nicht', () => {
    const s = real(atTerminal(), { type: 'terminalRun', raw: 'whoami', now: T });
    const raw = serialize(s) as Record<string, unknown>;
    const early = { ...raw, commands: [], handbook: (raw.handbook as string[]).filter((h) => h !== 'terminal'), newHandbook: [] };
    expect(restoreState(JSON.parse(JSON.stringify(early)), T).handbook).not.toContain('terminal');
  });
});

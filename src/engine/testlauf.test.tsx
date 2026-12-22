import { act, render } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { BEATS } from '../content/de/story';
import { runCommand, withoutLexikonSearch } from '../logic/terminal';
import { defaultSettings, GameProvider, gameReducer, useGame } from './GameContext';
import { loadLocal, loadLocalResult, readGameId, saveLocal, STORAGE_KEY } from './persistence';
import { initialState } from './reducer';
import type { GameState } from './types';

// Befunde aus dem Testlauf vom 22.12.2026 (docs/reviews/2026-12-22-testlauf).
const at = (mission: 'm2' | 'm6'): GameState => gameReducer(initialState(defaultSettings()), { type: 'startMission', mission, settings: defaultSettings(), name: 'Echo-Panda', now: 1 });
const ctx = (s: GameState) => ({ commands: ['help', 'clear', 'whoami'], flags: s.flags, name: s.name }) as Parameters<typeof runCommand>[2];

beforeEach(() => {
  localStorage.clear();
  sessionStorage.clear();
});

describe('Terminal im Spielstand', () => {
  it('eine fast 200 Zeichen lange Anmeldung macht den Stand nicht unlesbar', () => {
    const s = at('m2');
    const { terminal } = runCommand(`ssh ${'a'.repeat(194)} b`, s.terminal, ctx(s));
    saveLocal({ ...s, terminal });
    expect(loadLocalResult()).toMatchObject({ rejected: false, state: { beat: s.beat } });
  });

  it('auch ein schon gespeicherter zu langer Text verwirft den Stand nicht', () => {
    const s = at('m2');
    saveLocal(s);
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY)!);
    raw.terminal = { lines: [{ kind: 'in', key: 'echo', params: { prompt: '$', text: 'x'.repeat(202) } }], history: ['x'.repeat(202)] };
    localStorage.setItem(STORAGE_KEY, JSON.stringify(raw));
    expect(loadLocalResult().rejected).toBe(false);
  });

  it.each(['MeinPasswort123!', 'ich heisse Lena Muster', 'lexkion mobbing', 'mann mobbing', 'hilfe mobbing', 'help | mobbing geheim'])('speichert von „%s“ nichts', (raw) => {
    const s = at('m2');
    const { terminal } = runCommand(raw, s.terminal, ctx(s));
    saveLocal({ ...s, terminal });
    const stored = localStorage.getItem(STORAGE_KEY)!;
    for (const word of raw.split(/[\s|]+/).filter((w) => w !== 'help')) if (word.length > 3) expect(stored).not.toContain(word);
  });

  it('echte Befehle bleiben im Verlauf', () => {
    const s = at('m2');
    const { terminal } = runCommand('whoami', s.terminal, ctx(s));
    expect(withoutLexikonSearch(terminal).history).toContain('whoami');
  });
});

describe('Zwei Tabs', () => {
  function open(state: GameState) {
    let game!: ReturnType<typeof useGame>;
    const Probe = () => ((game = useGame()), null);
    render(
      <GameProvider initial={state}>
        <Probe />
      </GameProvider>,
    );
    return () => game;
  }

  it('ein alter Tab überschreibt keinen weiteren Fortschritt', () => {
    const game = open(at('m2'));
    const further = at('m6');
    saveLocal(further);
    act(() => game().act({ type: 'setSettings', settings: { fontSize: 'gross' } }));
    expect(loadLocal()!.beat).toBe(further.beat);
    expect(loadLocal()!.settings.fontSize).toBe('gross');
    expect(BEATS[game().state.beat].id).toBe(BEATS[further.beat].id);
    expect(game().tabNotice).toBe('moved');
  });

  it.each(['newGame', 'startMission', 'load'] as const)('%s in einem Tab: Ein alter, weiterer Tab macht es nicht rückgängig', (how) => {
    const old = open(at('m6'));
    const fresh = open(at('m6'));
    const settings = defaultSettings();
    act(() => fresh().act(how === 'load' ? { type: 'load', state: at('m2') } : how === 'newGame' ? { type: 'newGame', settings } : { type: 'startMission', mission: 'm2', settings, name: 'Echo-Panda' }));
    const beat = fresh().state.beat;
    expect(beat).toBeLessThan(at('m6').beat);
    // Der alte Tab speichert von selbst, etwa durch ein Hilfe-Angebot.
    act(() => old().act({ type: 'hintOffered' }));
    act(() => old().act({ type: 'openedApp', app: 'handbook' }));
    act(() => fresh().act({ type: 'setSettings', settings: { fontSize: 'gross' } }));
    expect(fresh().state.beat).toBe(beat);
    expect(fresh().tabNotice).toBeNull();
    expect([loadLocal()!.beat, old().state.beat, old().tabNotice]).toEqual([beat, beat, 'moved']);
  });

  it('Direkteinstieg mit „Überspringen“ ist auch ein neues Spiel', () => {
    const old = open(at('m6'));
    const fresh = open(at('m6'));
    const tor = gameReducer(initialState(defaultSettings()), { type: 'startMission', mission: 'm7', settings: defaultSettings(), name: 'Echo-Panda', now: 1 });
    act(() => fresh().finishSensitive('m7', tor));
    const id = readGameId();
    expect(id).not.toBeNull();
    act(() => old().emit('egal'));
    act(() => old().act({ type: 'openedApp', app: 'handbook' }));
    expect([readGameId(), old().tabNotice]).toEqual([id, 'moved']);
  });

  it('scheitert das erste Speichern, bekommt das neue Spiel seine Kennung mit dem nächsten', () => {
    const fresh = open(at('m6'));
    const full = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('voll');
    });
    act(() => fresh().act({ type: 'load', state: at('m2') }));
    full.mockRestore();
    expect(readGameId()).toBeNull();
    act(() => fresh().act({ type: 'setSettings', settings: { fontSize: 'gross' } }));
    expect(readGameId()).not.toBeNull();
  });

  it('ein in einem anderen Tab gelöschter Stand kommt nicht zurück', () => {
    const game = open(at('m2'));
    localStorage.removeItem(STORAGE_KEY);
    act(() => game().emit('egal'));
    act(() => game().act({ type: 'setSettings', settings: { fontSize: 'gross' } }));
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(game().tabNotice).toBe('deleted');
  });

  it('gleicher Stand in zwei Tabs: Die Aktion gilt, es erscheint kein Hinweis', () => {
    const game = open(at('m2'));
    saveLocal({ ...at('m2'), startedAt: 5 } as GameState);
    act(() => game().act({ type: 'setSettings', settings: { fontSize: 'gross' } }));
    expect(loadLocal()!.settings.fontSize).toBe('gross');
    expect(game().tabNotice).toBeNull();
  });
});

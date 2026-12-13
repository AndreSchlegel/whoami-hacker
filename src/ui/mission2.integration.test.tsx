import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import { exportCode, importCode, restoreState, serialize } from '../engine/persistence';
import { decodeCode } from '../logic/saveCodec';
import { visibleProcesses } from '../logic/processes';
import { AGPC_PROCESSES, AGPC_ROOT } from '../content/de/agpc';
import { BEATS } from '../content/de/story';
import type { GameState, Style } from '../engine/types';
import { SAVE_V6, SAVE_V6_GROUP } from '../engine/fixtures/saveV6';
import { M2_STEPS, beatId, m2Reducer, term } from '../test/m2';
import { Desktop } from './Desktop';

const NOW = 1_000;
const close = (s: GameState) => m2Reducer(s, { type: 'closeOverlay', now: NOW });
const setStyle = (s: GameState, style: Style) => m2Reducer(s, { type: 'setSettings', settings: { style }, now: 1 });

/** Alle Dateitexte des ag-pc (dürfen nie im Spielstand oder Export-Code stehen). */
function allFileTexts(): string[] {
  const out: string[] = [];
  const walk = (n: typeof AGPC_ROOT) => {
    for (const l of n.lines ?? []) if (l.text.trim().length > 12) out.push(l.text);
    for (const c of n.children ?? []) walk(c);
  };
  walk(AGPC_ROOT);
  return out;
}

describe('6.1 Durchspiel Mission 2 je Stil ab dem v6-Stand vom Ende von Mission 1', () => {
  const OTHER: Record<Style, Style> = { user: 'admin', admin: 'root', root: 'user' };

  it.each(['user', 'admin', 'root'] as Style[])('Stil %s mit Stilwechsel mitten im Prozess-Rätsel endet auf Glow', (style) => {
    let s = restoreState(style === 'user' ? SAVE_V6 : SAVE_V6_GROUP, NOW);
    expect(s.overlay).toBe('rank-1');
    s = setStyle(close(s), style);
    expect(beatId(s)).toBe('m2-post');
    expect(s.remote).toBeNull();
    s = M2_STEPS.accept(s);
    expect(s.messages.some((m) => m.textId === (style === 'user' ? 'nyx.m2.memory.sent' : 'nyx.m2.memory.group'))).toBe(true);
    s = M2_STEPS.hidden(M2_STEPS.findFile(s));
    s = M2_STEPS.grenze(s, style === 'root' ? 'a+b' : 'c');
    expect(beatId(s)).toBe('m2-prozess');
    s = term(s, 'ps');
    const shown = s.terminal.lines.filter((l) => l.key === 'ps.row').length;
    expect(shown).toBe(visibleProcesses(AGPC_PROCESSES, style, []).length);
    // Stilwechsel mitten im Rätsel: nichts wird gesperrt, der Prozess lässt sich weiter stoppen.
    s = setStyle(s, OTHER[style]);
    s = term(s, 'kill 3170');
    expect(beatId(s)).toBe('m2-bericht');
    s = M2_STEPS.logout(M2_STEPS.check(M2_STEPS.report(s)));
    expect(s.rank).toBe(2);
    expect(s.overlay).toBe('mission-2-end');
    expect(beatId(s)).toBe('m2-glow');
    // Danach folgen Mission 3 und 4 (Ende `m4-neon`); Mission 2 endet auf `m2-glow`.
    expect(BEATS.at(-1)!.id).toBe('m4-neon');
    // Nach dem Laden bleibt der Prozess gestoppt (save-system).
    // Nach dem Abmelden liegt der Stand des ag-pc im Gerätestand (remote-login).
    const again = restoreState(serialize(s), NOW);
    expect(again.remote).toBeNull();
    expect(again.devices.find((d) => d.host === 'ag-pc')?.killed).toEqual(['skingen']);
    expect(again.overlay).toBe('mission-2-end');
  });
});

describe('6.2 Netzwerk und Speicher', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    vi.unstubAllGlobals();
  });

  it('Mission 2 in der Oberfläche stellt keine Netzwerkanfragen', async () => {
    const fetchSpy = vi.fn();
    vi.stubGlobal('fetch', fetchSpy);
    const xhr = vi.spyOn(XMLHttpRequest.prototype, 'open');
    const user = userEvent.setup();
    let state: GameState | null = null;
    function Spy() {
      state = useGame().state;
      return null;
    }
    render(
      <GameProvider initial={M2_STEPS.accept(close(restoreState(SAVE_V6, NOW)))}>
        <Desktop />
        <Spy />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: /^Dateien/ }));
    await user.click(screen.getByRole('button', { name: /Dokumente/ }));
    await user.click(screen.getByRole('button', { name: /^Terminal/ }));
    const input = screen.getByRole('textbox');
    for (const cmd of ['cd AG-Orga', 'cat Probleme.txt', 'cd ~', 'ls -a', 'cat .skingen/config.txt', 'cat .skingen/log.txt']) {
      await user.type(input, `${cmd}{Enter}`);
    }
    expect(beatId(state!)).toBe('m2-grenze');
    expect(document.querySelectorAll('img, iframe, object, embed, video, audio, source, script[src]')).toHaveLength(0);
    expect(fetchSpy).not.toHaveBeenCalled();
    expect(xhr).not.toHaveBeenCalled();
  });

  it('Export-Code enthält keine Dateitexte, keinen Terminal-Verlauf und keine Check-Antworten', async () => {
    let s = M2_STEPS.hidden(M2_STEPS.findFile(M2_STEPS.accept(close(restoreState(SAVE_V6, NOW)))));
    s = M2_STEPS.process(M2_STEPS.grenze(s, 'b'));
    s = M2_STEPS.logout(M2_STEPS.check(M2_STEPS.report(s)));
    const code = await exportCode(s);
    const raw = JSON.stringify(await decodeCode(code));
    for (const text of allFileTexts()) expect(raw, text).not.toContain(text);
    expect(raw).not.toMatch(/●|passwort:|Task-Manager|nichts beendet/);
    expect(raw).not.toContain('"history"');
    const local = JSON.stringify(serialize(s));
    for (const text of allFileTexts()) expect(local, text).not.toContain(text);
    // Der Code lädt wieder mit gestopptem Prozess und freigegebener Kopie.
    const back = await importCode(code, NOW);
    expect(back.remote).toBeNull();
    expect(back.devices).toEqual(s.devices);
    expect(back.overlay).toBe('mission-2-end');
  });
});

/**
 * Nachladen der Erklärvideos (Task 2.9, Lazy-Loading nach Schritt 5): Player und Szenen sind ein eigener Chunk. Ohne
 * geladenen Chunk steht ein kurzer Hinweis da, danach der Player; das Hauptbündel bindet Player und Szenen nicht ein.
 */
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync, readdirSync } from 'node:fs';
import { act, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';

/** Chunk, der erst nach `ms` kommt (wie über ein langsames Netz). */
const slowChunk = (ms: number) =>
  vi.doMock('./chunk', async () => {
    await new Promise((r) => setTimeout(r, ms));
    return vi.importActual('./chunk');
  });

afterEach(() => {
  vi.doUnmock('./chunk');
});

describe('Erklärvideos als eigener Chunk', () => {
  it('ohne geladenen Chunk: erst still, nach kurzer Zeit „Video wird geladen …“, dann der Player; alle Aufrufe teilen sich eine Anfrage', async () => {
    vi.resetModules();
    slowChunk(600);
    const lazy = await import('./lazy');
    const { GameProvider } = await import('../../engine/GameContext');
    const { VIDEOS } = await import('../../content/de/videos');
    const { atTerminal } = await import('../../test/states');
    render(
      <GameProvider initial={atTerminal()}>
        <lazy.VideoPlayer video={VIDEOS.dateien} />
      </GameProvider>,
    );
    expect(screen.queryByText('Video wird geladen …')).toBeNull();
    expect(await screen.findByText('Video wird geladen …', {}, { timeout: lazy.LOADING_HINT_MS + 200 })).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Abspielen' }, { timeout: 2000 })).toBeInTheDocument();
    expect(screen.queryByText('Video wird geladen …')).toBeNull();
    expect(lazy.loadExplainer()).toBe(lazy.loadExplainer());
  });

  it('Ladefehler: Hinweis zum Neuladen und die Textfassung, die Karte zeigt kein Bild; der nächste Versuch lädt neu', async () => {
    vi.resetModules();
    vi.doMock('./chunk', () => {
      throw new Error('Chunk fehlt (neuer Deploy)');
    });
    const lazy = await import('./lazy');
    const { GameProvider } = await import('../../engine/GameContext');
    const { VIDEOS } = await import('../../content/de/videos');
    const { DATEIEN_SCHUBLADE } = await import('../../content/de/videos');
    const { atTerminal } = await import('../../test/states');
    const { container } = render(
      <GameProvider initial={atTerminal()}>
        <lazy.VideoPlayer video={VIDEOS.dateien} />
        <lazy.StillPicture className="intro-picture" picture={{ kind: 'tree', view: 'schubladen', nodes: DATEIEN_SCHUBLADE, open: ['/kim'] }} />
      </GameProvider>,
    );
    expect(await screen.findByText('Das Video konnte nicht geladen werden. Lade die Seite neu.')).toBeInTheDocument();
    expect(screen.getByText('Alles als Text')).toBeInTheDocument();
    for (const sc of VIDEOS.dateien.scenes.slice(0, 2)) expect(container.textContent).toContain(typeof sc.caption === 'string' ? sc.caption : sc.caption.admin);
    expect(container.querySelector('svg.intro-picture')).toBeNull();
    expect(screen.queryByText('Video wird geladen …')).toBeNull();
    // Ablehnung ist behandelt und nicht gespeichert: der nächste Aufruf fragt neu an.
    vi.doUnmock('./chunk');
    const again = await lazy.loadExplainer();
    expect(again?.Player).toBeTypeOf('function');
  });

  it('Brücke bei noch nicht geladenem Chunk: Eintrag offen, Ladehinweis, dann Fokus auf „Abspielen“', async () => {
    vi.resetModules();
    slowChunk(600);
    const { GameProvider } = await import('../../engine/GameContext');
    const { HandbookApp } = await import('../apps/Handbook');
    const { showHandbookVideo } = await import('../bridge');
    const { atTerminal } = await import('../../test/states');
    const s = atTerminal();
    render(
      <GameProvider initial={{ ...s, settings: { ...s.settings, style: 'admin', effects: true } }}>
        <HandbookApp />
      </GameProvider>,
    );
    act(() => {
      showHandbookVideo('terminal');
    });
    expect(screen.getByRole('heading', { name: 'Terminal' })).toBeInTheDocument();
    expect(await screen.findByText('Video wird geladen …')).toBeInTheDocument();
    const play = await screen.findByRole('button', { name: 'Abspielen' }, { timeout: 2000 });
    await waitFor(() => expect(play).toHaveFocus());
  });

  it('Kartenbild ohne geladenen Chunk: leerer Rahmen gleicher Größe, danach das Endbild', async () => {
    vi.resetModules();
    const lazy = await import('./lazy');
    const { DATEIEN_SCHUBLADE } = await import('../../content/de/videos');
    const { container, findAllByText } = render(
      <lazy.StillPicture className="intro-picture" picture={{ kind: 'tree', view: 'schubladen', nodes: DATEIEN_SCHUBLADE, open: ['/kim'] }} />,
    );
    const svg = container.querySelector('svg.intro-picture')!;
    expect(svg.getAttribute('viewBox')).toBe('0 0 400 225');
    expect(svg.childElementCount).toBe(0);
    expect((await findAllByText('Musik')).length).toBeGreaterThan(0);
  });

  it('außerhalb von ui/explainer bindet nur lazy.tsx (und time, stage, Transcript) die Videos ein, nie Player oder Szenen direkt', () => {
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((d: { name: string; isDirectory: () => boolean }) =>
        d.isDirectory() ? files(`${dir}/${d.name}`) : /\.tsx?$/.test(d.name) && !/\.test\./.test(d.name) ? [`${dir}/${d.name}`] : [],
      );
    for (const f of files('src').filter((f) => !f.startsWith('src/ui/explainer/') && f !== 'src/test/setup.ts')) {
      const src: string = readFileSync(f, 'utf8');
      // Statische und dynamische Importe, mit einfachen oder doppelten Anführungszeichen.
      for (const m of src.matchAll(/(?:from\s+|import\s*\(\s*)['"]([^'"]*explainer\/[^'"]*)['"]/g)) expect(m[1], f).toMatch(/explainer\/(lazy|time|stage|Transcript)$/);
    }
  });
});

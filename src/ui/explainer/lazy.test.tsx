/**
 * Nachladen der Erklärvideos (Task 2.9, Lazy-Loading nach Schritt 5): Player und Szenen sind ein eigener Chunk. Ohne
 * geladenen Chunk steht ein kurzer Hinweis da, danach der Player; das Hauptbündel bindet Player und Szenen nicht ein.
 */
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync, readdirSync } from 'node:fs';
import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

describe('Erklärvideos als eigener Chunk', () => {
  it('ohne geladenen Chunk: erst „Video wird geladen …“, dann der Player; alle Aufrufe teilen sich eine Anfrage', async () => {
    vi.resetModules();
    const lazy = await import('./lazy');
    const { GameProvider } = await import('../../engine/GameContext');
    const { VIDEOS } = await import('../../content/de/videos');
    const { atTerminal } = await import('../../test/states');
    render(
      <GameProvider initial={atTerminal()}>
        <lazy.VideoPlayer video={VIDEOS.dateien} />
      </GameProvider>,
    );
    expect(screen.getByText('Video wird geladen …')).toBeInTheDocument();
    expect(await screen.findByRole('button', { name: 'Abspielen' })).toBeInTheDocument();
    expect(screen.queryByText('Video wird geladen …')).toBeNull();
    expect(lazy.loadExplainer()).toBe(lazy.loadExplainer());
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

  it('außerhalb von ui/explainer bindet nur lazy.tsx (und clock, stage) die Videos ein, nie Player oder Szenen direkt', () => {
    const files = (dir: string): string[] =>
      readdirSync(dir, { withFileTypes: true }).flatMap((d: { name: string; isDirectory: () => boolean }) =>
        d.isDirectory() ? files(`${dir}/${d.name}`) : /\.tsx?$/.test(d.name) && !/\.test\./.test(d.name) ? [`${dir}/${d.name}`] : [],
      );
    for (const f of files('src').filter((f) => !f.startsWith('src/ui/explainer/') && f !== 'src/test/setup.ts')) {
      const src: string = readFileSync(f, 'utf8');
      for (const m of src.matchAll(/from '([^']*explainer\/[^']*)'/g)) expect(m[1], f).toMatch(/explainer\/(lazy|clock|stage)$/);
    }
  });
});

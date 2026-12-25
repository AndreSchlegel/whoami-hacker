/** Nachladen des Spielfelds als eigener Chunk: still, Ladehinweis, Spiel; bei Fehler ein Satz und „Neu laden“. */
import { render, screen } from '@testing-library/react';
import { DACH, STANDARD } from '../../logic/arcade/levels';

const mount = async () => {
  const lazy = await import('./lazy');
  const { GameProvider } = await import('../../engine/GameContext');
  const { atTerminal } = await import('../../test/states');
  const view = () =>
    render(
      <GameProvider initial={atTerminal()}>
        <lazy.ArcadeGame level={DACH} rules={STANDARD} />
      </GameProvider>,
    );
  return { lazy, view };
};

beforeEach(() => {
  vi.resetModules();
});
afterEach(() => {
  vi.doUnmock('./chunk');
});

describe('Spielfeld nachladen', () => {
  it('erst still, dann der Hinweis, dann das Spiel; danach sofort da', async () => {
    vi.doMock('./chunk', async () => {
      await new Promise((r) => setTimeout(r, 600));
      return vi.importActual('./chunk');
    });
    const { lazy, view } = await mount();
    const first = view();
    expect(screen.queryByText('Spiel wird geladen …')).toBeNull();
    expect(await screen.findByText('Spiel wird geladen …', {}, { timeout: 800 })).toBeInTheDocument();
    expect(await screen.findByRole('application', {}, { timeout: 3000 })).toBeInTheDocument();
    expect(lazy.loadArcade()).toBe(lazy.loadArcade());
    first.unmount();
    view();
    expect(screen.getByRole('application')).toBeInTheDocument();
  });

  it('Ladefehler: ein Satz und „Neu laden“; der nächste Versuch fragt neu an', async () => {
    vi.doMock('./chunk', () => {
      throw new Error('Chunk fehlt (neuer Deploy)');
    });
    const { lazy, view } = await mount();
    view();
    expect(await screen.findByText('Das Spiel konnte nicht geladen werden.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Neu laden' })).toBeInTheDocument();
    vi.doUnmock('./chunk');
    expect((await lazy.loadArcade())?.ArcadeGame).toBeTypeOf('function');
  });
});

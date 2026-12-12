import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { ErrorBoundary } from './ErrorBoundary';
import { STORAGE_KEY } from '../engine/persistence';

function Boom(): never {
  throw new Error('kaputt');
}

function setup() {
  const reload = vi.fn();
  const spy = vi.spyOn(console, 'error').mockImplementation(() => {});
  render(
    <ErrorBoundary onReload={reload}>
      <Boom />
    </ErrorBoundary>,
  );
  return { reload, spy };
}

describe('ErrorBoundary', () => {
  beforeEach(() => localStorage.setItem(STORAGE_KEY, '{"x":1}'));
  afterEach(() => vi.restoreAllMocks());

  it('zeigt statt eines weißen Bildschirms eine freundliche Meldung', () => {
    setup();
    expect(screen.getByRole('alert')).toHaveTextContent(/schiefgelaufen/i);
    expect(screen.getByRole('button', { name: 'Zurück zum Start' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Spielstand löschen' })).toBeInTheDocument();
  });

  it('„Zurück zum Start“ lädt neu und lässt den Spielstand in Ruhe', async () => {
    const { reload } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Zurück zum Start' }));
    expect(reload).toHaveBeenCalledOnce();
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
  });

  it('löscht den Spielstand erst nach Bestätigung', async () => {
    const { reload } = setup();
    await userEvent.click(screen.getByRole('button', { name: 'Spielstand löschen' }));
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    await userEvent.click(screen.getByRole('button', { name: 'Spielstand löschen' }));
    await userEvent.click(screen.getByRole('button', { name: 'Ja, löschen' }));
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    expect(reload).toHaveBeenCalledOnce();
  });
});

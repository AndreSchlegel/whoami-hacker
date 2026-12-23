import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it } from 'vitest';
import { GameProvider } from '../engine/GameContext';
import type { GameState } from '../engine/types';
import { directM2, M2_STEPS, playM2 } from '../test/m2';
import { directM3, M3_STEPS } from '../test/m3';
import { directM8 } from '../test/m8';
import { TerminalApp } from './apps/Terminal';
import { DateienApp } from './apps/Dateien';

const start = (node: React.ReactNode, state: GameState) => {
  render(<GameProvider initial={{ ...state, tip: null }}>{node}</GameProvider>);
  return userEvent.setup();
};
const input = () => document.querySelector<HTMLInputElement>('#term-input')!;
const afterM2 = (style: 'user' | 'admin' = 'user') => M2_STEPS.close(playM2(directM2({ style })).at(-1)!);

describe('Übungskiste im eigenen Terminal', () => {
  it('Stil user: Hinweis und Einträge schreiben den Befehl in die Eingabezeile, bis zur Datei', async () => {
    const user = start(<TerminalApp />, afterM2());
    await user.type(input(), 'ps{Enter}');
    await user.click(screen.getByRole('button', { name: /^cd uebungskiste in die/ }));
    expect(input()).toHaveValue('cd uebungskiste');
    await user.type(input(), '{Enter}ls{Enter}');
    expect(document.querySelector('.terminal-in label')).toHaveTextContent('Nova-Fuchs@neon:~/uebungskiste$');
    await user.click(screen.getByRole('button', { name: /^cat liesmich\.txt in die/ }));
    await user.type(input(), '{Enter}');
    expect(screen.getByRole('log')).toHaveTextContent('Das hier ist kein Auftrag.');
  });

  it('Katze: Zeichenbild nur fürs Auge, ein Satz für den Screenreader', async () => {
    const user = start(<TerminalApp />, afterM2('admin'));
    await user.type(input(), 'katze{Enter}');
    expect(document.querySelector('.term-art')).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelector('.term-art')!.textContent).toContain('( o.o )');
    expect(screen.getByText('Eine kleine Katze aus Satzzeichen.')).toHaveClass('sr-only');
  });
});

describe('Hinweis in Fenstern ohne Sitzung', () => {
  it('ohne Auftrag zur Übungskiste, mit Auftrag zur Anmeldung, in Mission 8 ohne Kiste', () => {
    const show = (s: GameState) => {
      const { container, unmount } = render(<GameProvider initial={s}><DateienApp /></GameProvider>);
      const text = container.querySelector('.login-needed')!.textContent!;
      unmount();
      return text;
    };
    expect(show(directM3())).toMatch(/Übungskiste.*Tipp im Terminal: cd uebungskiste$/);
    expect(show(M3_STEPS.acceptOnly(directM3()))).toMatch(/verbinde kiste-pc/);
    expect(show(directM8())).not.toMatch(/bungskiste/);
  });
});

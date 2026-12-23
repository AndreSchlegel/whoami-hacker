/** Fenster „Fernwartung“ (device-context „Fremder Rechner in einem eigenen Fenster“). */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameProvider, useGame } from '../engine/GameContext';
import type { GameState } from '../engine/types';
import { hasRemoteDesk, remoteDeskApps } from '../logic/device';
import { beatOf, playAll } from '../test/story';
import { Desktop } from './Desktop';

let current: GameState;
function Spy() {
  current = useGame().state;
  return null;
}
function setup(state: GameState) {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider initial={{ ...state, tip: null, overlay: null }}><Desktop /><Spy /></GameProvider>) };
}
const ALL = playAll({ effects: false });
const at = (id: string) => ALL.find((s) => beatOf(s) === id)!;
const own = () => within(screen.getByRole('list', { name: 'Apps' })).getAllByRole('button').map((b) => b.dataset.appIcon);
const far = (host: string) => within(screen.getByRole('list', { name: `Apps auf ${host}` }));

describe('Fenster „Fernwartung“', () => {
  it('eigener Desktop ohne Werkzeuge des fremden Rechners; das Symbol gibt es erst ab dem ersten Auftrag dort', () => {
    const m1 = at('m12-whoami');
    expect(hasRemoteDesk(m1)).toBe(false);
    const a = setup(m1);
    expect(own()).not.toContain('fernwartung');
    a.unmount();
    setup(at('m4-pruefsumme'));
    expect(own()).toContain('fernwartung');
    for (const app of ['dateien', 'netzkarte', 'kryptolabor', 'postfach']) expect(own(), app).not.toContain(app);
    expect(far('kiste-pc').getAllByRole('button').map((b) => b.dataset.appIcon)).toEqual(expect.arrayContaining(['terminal', 'dateien', 'netzkarte', 'kryptolabor']));
  });

  it('Netzwerkkarte und Kryptolabor nur, wo es ein Netz gibt', () => {
    const s = at('m2-finden');
    expect(remoteDeskApps({ ...s, apps: [...s.apps, 'netzkarte', 'kryptolabor'] })).toEqual(['terminal', 'dateien']);
    expect(remoteDeskApps({ ...s, remote: null })).toEqual([]);
  });

  it('App-Wechsel behält die Eingabe im Terminal; Schließen gibt den Fokus an die Symbolleiste', async () => {
    const { user } = setup(at('m2-finden'));
    await user.click(far('ag-pc').getByRole('button', { name: /^Terminal/ }));
    const input = document.getElementById('term-input') as HTMLInputElement;
    expect(input).toHaveFocus();
    await user.type(input, 'cd Dok');
    await user.click(far('ag-pc').getByRole('button', { name: /^Dateien/ }));
    expect(screen.queryByRole('region', { name: 'Terminal – auf ag-pc' })).toBeNull();
    await user.click(far('ag-pc').getByRole('button', { name: /^Terminal/ }));
    expect(input).toHaveValue('cd Dok');
    await user.click(screen.getByRole('button', { name: 'Terminal – auf ag-pc schließen' }));
    expect(far('ag-pc').getByRole('button', { name: /^Terminal/ })).toHaveFocus();
    expect(screen.getByRole('region', { name: 'Dateien – auf ag-pc' })).toBeInTheDocument();
  });

  it('Systemanzeige und Werbefenster liegen nur im fremden Bildschirm', () => {
    setup(at('m2-finden'));
    const win = document.querySelector('.window.remote')!;
    expect(win.querySelector('.sysmon')).not.toBeNull();
    expect(document.querySelectorAll('.sysmon')).toHaveLength(1);
    for (const p of document.querySelectorAll('.skins-popup')) expect(win.contains(p)).toBe(true);
  });

  it('Trennen per Knopf: eigenes Terminal an derselben Stelle, Fokus in der Eingabe, danach „Keine Verbindung“', async () => {
    const { user } = setup(at('m2-finden'));
    await user.click(screen.getByRole('button', { name: 'Verbindung trennen' }));
    expect(current.remote).toBeNull();
    expect(document.querySelector('.window.remote')).toBeNull();
    const term = screen.getByRole('region', { name: 'Terminal' });
    expect(within(term).getByText(/Abgemeldet/)).toBeInTheDocument();
    expect(document.getElementById('term-input')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Fernwartung' }));
    expect(screen.getByText('Keine Verbindung')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Passwort-Manager öffnen' })).toBeInTheDocument();
  });

  it('Trennen ohne offenes Terminal: Das eigene Terminal erscheint trotzdem und nimmt den Fokus auf', async () => {
    const { user } = setup(at('m2-finden'));
    await user.click(within(screen.getByRole('region', { name: 'Terminal – auf ag-pc' })).getByRole('button', { name: /schließen/i }));
    expect(document.getElementById('term-input')).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Verbindung trennen' }));
    expect(within(screen.getByRole('region', { name: 'Terminal' })).getByText(/Abgemeldet/)).toBeInTheDocument();
    expect(document.getElementById('term-input')).toHaveFocus();
  });

  it('eigenes Terminal während der Sitzung: ein Satz und der Weg zur Fernwartung, nie zwei Eingabezeilen', async () => {
    const { user } = setup(at('m2-finden'));
    await user.click(within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: /^Terminal/ }));
    const term = screen.getByRole('region', { name: 'Terminal' });
    expect(term).toHaveTextContent('Dein Terminal ist mit ag-pc verbunden.');
    expect(document.querySelectorAll('#term-input')).toHaveLength(1);
    await user.click(within(term).getByRole('button', { name: 'Zur Fernwartung' }));
    expect(document.getElementById('term-input')).toHaveFocus();
  });

  it('Anmelden: das eigene Terminal zieht in den fremden Bildschirm um', async () => {
    const { user } = setup(at('m2-finden'));
    await user.click(screen.getByRole('button', { name: 'Verbindung trennen' }));
    await user.type(document.getElementById('term-input')!, 'verbinde ag-pc{Enter}');
    await user.click(screen.getByRole('button', { name: 'Passwort-Manager öffnen' }));
    await user.click(screen.getByRole('button', { name: /^Anmelden/ }));
    expect(current.remote?.host).toBe('ag-pc');
    expect(screen.queryByRole('region', { name: 'Terminal' })).toBeNull();
    expect(screen.getByRole('region', { name: 'Terminal – auf ag-pc' })).toBeVisible();
    expect(document.getElementById('term-input')).toHaveFocus();
  });
});

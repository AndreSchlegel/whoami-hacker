import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import { exportCode, saveLocal, serialize } from '../engine/persistence';
import { decodeCode } from '../logic/saveCodec';
import { PWMANAGER_SETUP_EVENT, type GameState } from '../engine/types';
import { ACCESS_MASK } from '../content/de/zugaenge';
import { glowTarget } from '../logic/orientation';
import { beatId, directM2, M2_STEPS, term } from '../test/m2';
import { PasswortManagerApp } from './apps/PasswortManager';
import { TerminalApp } from './apps/Terminal';
import { DateienApp } from './apps/Dateien';
import { Desktop } from './Desktop';
import { Feedback } from './Feedback';
import { HintPanel } from './HintPanel';

let current: GameState | null = null;
function Spy() {
  current = useGame().state;
  return null;
}
function setup(node: ReactNode, state: GameState) {
  const user = userEvent.setup();
  render(
    <GameProvider initial={state}>
      {node}
      <Spy />
    </GameProvider>,
  );
  return { user };
}

/** Mission 2 direkt, Auftrag angenommen, noch nicht angemeldet (Tipp aus, damit nur die Apps zählen). */
const accepted = (): GameState => ({ ...M2_STEPS.acceptOnly(directM2()), tip: null });
const waiting = (): GameState => term(accepted(), 'verbinde ag-pc');
const noInputs = () => expect(document.querySelectorAll('input, textarea, [contenteditable="true"]')).toHaveLength(0);

describe('4.1/5.1 Passwort-Manager: Einrichtung ohne Eingabefeld', () => {
  it('drei Karten mit Weiter/Zurück, nur mit Tastatur, danach „Noch keine Zugänge“', async () => {
    const s = directM2();
    const fresh: GameState = { ...s, flags: s.flags.filter((f) => f !== PWMANAGER_SETUP_EVENT) };
    const { user } = setup(<PasswortManagerApp />, fresh);
    const region = screen.getByRole('region', { name: 'Passwort-Manager einrichten' });
    expect(region).toHaveTextContent('Schritt 1 von 3');
    noInputs();
    await user.tab();
    expect(screen.getByRole('button', { name: 'Weiter' })).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(region).toHaveTextContent('Schritt 2 von 3');
    expect(screen.getByRole('heading', { name: 'Zwei-Faktor ist an' })).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Zurück' }));
    expect(region).toHaveTextContent('Schritt 1 von 3');
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    noInputs();
    await user.click(screen.getByRole('button', { name: 'Fertig' }));
    expect(current!.flags).toContain(PWMANAGER_SETUP_EVENT);
    expect(screen.getByText(/Noch keine Zugänge/)).toBeInTheDocument();
    // Fokus nach „Fertig“ im Fenster, nicht auf body (Review Kann 2).
    expect(document.activeElement).toHaveClass('pwmanager');
    expect(current!.puzzle?.fails ?? 0).toBe(0);
  });
});

describe('4.1–4.3 Passwort-Manager: Liste der Zugänge', () => {
  it('Eintrag mit Gerät, Konto, Maske, Geteilt-von, Zweck und zugänglichem Namen; kein Eingabefeld', () => {
    setup(<PasswortManagerApp />, accepted());
    const list = screen.getByRole('list', { name: 'Geteilte Zugänge' });
    const item = within(list).getByRole('listitem', { name: /^ag-pc, Konto ag, Zugang verdeckt, geteilt von .+, aktiv$/ });
    expect(item).toHaveTextContent(ACCESS_MASK);
    // Maske nur sichtbar, für Screenreader „verdeckt“ (Review Kann 3); der Name hängt an einer Überschrift.
    expect(within(item).getByText(ACCESS_MASK)).toHaveAttribute('aria-hidden', 'true');
    expect(within(item).getByText('verdeckt')).toHaveClass('sr-only');
    expect(within(item).getByRole('heading', { level: 3 })).toHaveTextContent(/Zugang verdeckt/);
    expect(item).toHaveTextContent(/Geteilt von/);
    expect(item).toHaveTextContent(/Wofür/);
    expect(within(item).getByRole('button', { name: 'Anmelden' })).toBeInTheDocument();
    expect(screen.getByText(/Das Passwort selbst siehst du nicht/)).toBeInTheDocument();
    noInputs();
  });

  it('„Anmelden“ läuft über verbinde und meldet an; danach „Abmelden“ über trennen', async () => {
    const { user } = setup(<PasswortManagerApp />, accepted());
    await user.click(screen.getByRole('button', { name: 'Anmelden' }));
    expect(current!.terminal.history).toEqual(['verbinde ag-pc']);
    expect(current!.remote?.host).toBe('ag-pc');
    expect(current!.login).toBeNull();
    expect(current!.terminal.lines.some((l) => l.key === 'login.inserted')).toBe(true);
    expect(beatId(current!)).not.toBe('m2-anmelden');
    await user.click(screen.getByRole('button', { name: 'Abmelden' }));
    expect(current!.remote).toBeNull();
    expect(current!.terminal.history).toEqual(['verbinde ag-pc', 'trennen']);
  });

  it('beendete Freigabe: Status als Text, kein Knopf', () => {
    const done: GameState = { ...accepted(), access: [{ id: 'm2-ag-pc', active: false }] };
    setup(<PasswortManagerApp />, done);
    const item = screen.getByRole('listitem', { name: /Freigabe beendet von/ });
    expect(within(item).queryByRole('button')).toBeNull();
  });
});

describe('4.2/4.7/4.8 Auf dem Desktop', () => {
  it('„Anmelden“ öffnet das Terminal mit Fokus; Gerätekennung zeigt die Anmeldung', async () => {
    const { user } = setup(<Desktop />, accepted());
    await user.click(screen.getByRole('button', { name: /^Passwort-Manager/ }));
    await user.click(screen.getByRole('button', { name: 'Anmelden' }));
    const termWin = await screen.findByRole('region', { name: /^Terminal/ });
    expect(termWin).toContainElement(document.activeElement as HTMLElement);
    expect(document.querySelector('.taskbar-device .sr-only')).toHaveTextContent('Angemeldet auf ag-pc (Fernwartung)');
    expect(within(termWin).getByText(/aus dem Passwort-Manager/)).toBeInTheDocument();
  });

  it('im Wartezustand: Kennung „Anmeldung an ag-pc …“, und nur der Passwort-Manager leuchtet', () => {
    const s = waiting();
    expect(s.login).toBe('ag-pc');
    expect(s.tip).toBe('tip.login.manager');
    expect(glowTarget(s)).toBe('pwmanager');
    setup(<Desktop />, s);
    expect(document.querySelector('.taskbar-device .sr-only')).toHaveTextContent('Anmeldung an ag-pc …');
    const lit = [...document.querySelectorAll('.desktop-icon.attn')].map((b) => b.textContent);
    expect(lit).toHaveLength(1);
    expect(lit[0]).toMatch(/Passwort-Manager/);
  });
});

describe('4.4/4.5 Terminal-Wartezustand', () => {
  it('Getipptes wird verworfen: Feld bleibt leer, ein Hinweis, nichts im Spielstand, kein Fehlversuch', async () => {
    const { user } = setup(<TerminalApp />, waiting());
    const field = screen.getByLabelText(/^Zugang \(wird nicht gespeichert/);
    expect(field).toHaveAttribute('autocomplete', 'off');
    expect(field).toHaveFocus();
    await user.type(field, 'geheim123{Enter}');
    expect(field).toHaveValue('');
    expect(current!.terminal.lines.filter((l) => l.key === 'login.typed')).toHaveLength(1);
    expect(JSON.stringify(current)).not.toContain('geheim');
    expect(JSON.stringify(serialize(current!))).not.toContain('geheim');
    expect(current!.terminal.history).toEqual(['verbinde ag-pc']);
    expect(current!.login).toBe('ag-pc');
    expect(current!.puzzle?.fails ?? 0).toBe(0);
  });

  it('Escape bricht ab, Fokus zurück im Befehlsfeld', async () => {
    const { user } = setup(<TerminalApp />, waiting());
    await user.keyboard('{Escape}');
    expect(current!.login).toBeNull();
    expect(current!.terminal.lines.some((l) => l.key === 'login.aborted')).toBe(true);
    expect(screen.getByRole('textbox')).toHaveFocus();
    expect(screen.getByRole('textbox')).toHaveAttribute('id', 'term-input');
  });

  it('„Abbrechen“ und „Passwort-Manager öffnen“ als Knöpfe', async () => {
    const { user } = setup(<TerminalApp />, waiting());
    expect(screen.getByRole('button', { name: 'Passwort-Manager öffnen' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(current!.login).toBeNull();
  });
});

describe('4.6 Apps ohne Sitzung', () => {
  it('Dateien: Hinweis mit Gerät und Knopf zum Passwort-Manager, kein Fehlversuch', () => {
    setup(<DateienApp />, accepted());
    expect(screen.getByText('Du bist auf deinem Laptop. Melde dich mit verbinde ag-pc an.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Passwort-Manager öffnen' })).toBeInTheDocument();
    expect(screen.queryByRole('list', { name: 'Ordnerinhalt' })).toBeNull();
  });
});

describe('5.5/8.3 Hinweisstufen login-ag: „Passwort-Manager öffnen“ nur im Stil user', () => {
  it.each([
    ['user', true],
    ['admin', false],
    ['root', false],
  ] as const)('Stil %s', async (style, button) => {
    let s = waiting();
    s = { ...s, settings: { ...s.settings, style }, puzzle: { ...s.puzzle!, level: 3 } };
    expect(s.puzzle!.id).toBe('login-ag');
    const { user } = setup(
      <>
        <Desktop />
        <HintPanel />
      </>,
      s,
    );
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    const panel = screen.getByRole('dialog', { name: 'Tipps' });
    expect(within(panel).getAllByRole('listitem')).toHaveLength(3);
    const open = within(panel).queryByRole('button', { name: 'Passwort-Manager öffnen' });
    expect(!!open).toBe(button);
    if (open) {
      await user.click(open);
      expect(screen.getByRole('region', { name: 'Passwort-Manager' })).toBeInTheDocument();
    }
    expect(current!.puzzle?.fails ?? 0).toBe(0);
  });
});

describe('Review M2/S5: echt eingetipptes Testwort wird nirgends gespeichert', () => {
  it('über Befehlszeile und Zugang-Feld: weder Spielstand, localStorage, Export noch DOM', async () => {
    localStorage.clear();
    const { user } = setup(<TerminalApp />, accepted());
    const cmd = () => screen.getByRole('textbox');
    await user.type(cmd(), 'verbinde ag-pc Testwort42{Enter}');
    await user.type(cmd(), 'ssh ag@ag-pc Testwort42{Enter}');
    await user.type(cmd(), 'login ag Testwort42{Enter}');
    await user.type(cmd(), 'verbinde ag-pc{Enter}');
    const field = screen.getByLabelText(/^Zugang \(wird nicht gespeichert/);
    await user.type(field, 'Testwort42{Enter}');
    await user.keyboard('{Escape}');
    // Pfeil nach oben holt nur die maskierte Fassung zurück.
    await user.type(cmd(), '{ArrowUp}{ArrowUp}');
    expect(cmd()).not.toHaveValue(expect.stringContaining('Testwort'));
    expect(document.body.innerHTML).not.toContain('Testwort');
    expect(JSON.stringify(current)).not.toContain('Testwort');
    saveLocal(current!);
    expect(Object.values({ ...localStorage }).join('\n')).not.toContain('Testwort');
    expect(JSON.stringify(await decodeCode(await exportCode(current!)))).not.toContain('Testwort');
    expect(current!.terminal.history.filter((h) => h.includes('•••'))).toHaveLength(3);
    expect(current!.puzzle?.totalFails ?? 0).toBe(0);
  });
});

describe('Browser B1: Fensterknopf des Passwort-Managers mit Symbol', () => {
  it('Taskleiste zeigt das Schlüssel-Symbol wie das Desktop-Symbol (add-neon-optik)', async () => {
    const { user } = setup(<Desktop />, accepted());
    await user.click(screen.getByRole('button', { name: /^Passwort-Manager/ }));
    const btns = [...document.querySelectorAll<SVGElement>('.taskbar-windows > .taskbar-win .app-icon')].map((e) => e.dataset.icon);
    expect(btns).toContain('pwmanager');
    expect(document.querySelector('.desktop-icon[data-app-icon="pwmanager"] .app-icon--sicherheit')).not.toBeNull();
  });
});

describe('Browser B2: Anmelde-Tipp verdeckt die Terminal-Ausgabe nicht', () => {
  it('solange der Knopf „Passwort-Manager öffnen“ im Terminal steht, entfällt die Tipp-Karte; der Rahmen am Symbol bleibt', async () => {
    const s = waiting();
    expect(s.tip).toBe('tip.login.manager');
    const { user } = setup(
      <>
        <Desktop />
        <Feedback />
      </>,
      s,
    );
    // Terminal offen → Knopf im Wartezustand sichtbar, keine Tipp-Karte.
    await user.click(screen.getByRole('button', { name: /^Terminal/ }));
    expect(await screen.findByRole('button', { name: 'Passwort-Manager öffnen' })).toBeInTheDocument();
    await waitFor(() => expect(document.querySelector('.tip')).toBeNull());
    expect(document.querySelector('[data-app-icon="pwmanager"]')).toHaveClass('attn');
    // Abbrechen: kein Wartezustand mehr, der Tipp endet ebenfalls.
    await user.click(screen.getByRole('button', { name: 'Abbrechen' }));
    expect(current!.tip).toBeNull();
  });

  it('ohne Terminal-Fenster steht die Tipp-Karte am Symbol', async () => {
    setup(
      <>
        <Desktop />
        <Feedback />
      </>,
      waiting(),
    );
    await waitFor(() => expect(document.querySelector('.tip')).toHaveTextContent(/Passwort-Manager/));
  });
});

describe('Review Kann 1: Karten, solange der Beat auf die Einrichtung wartet', () => {
  it('Flag schon da, Rätsel pwsetup offen → Karten statt Liste', () => {
    const s = directM2();
    setup(<PasswortManagerApp />, { ...s, puzzle: { ...(s.puzzle ?? { level: 0, fails: 0, totalFails: 0, lastProgressAt: 0 }), id: 'pwsetup' } as GameState['puzzle'] });
    expect(screen.getByRole('region', { name: 'Passwort-Manager einrichten' })).toBeInTheDocument();
  });
});

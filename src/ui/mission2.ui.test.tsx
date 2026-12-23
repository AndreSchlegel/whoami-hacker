import { BEATS } from '../content/de/story';
import { act as rtlAct, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import type { GameState, Settings } from '../engine/types';
import { Desktop } from './Desktop';
import { HintPanel } from './HintPanel';
import { Overlays } from './Overlays';
import { TerminalApp } from './apps/Terminal';
import { DateienApp } from './apps/Dateien';
import { MailApp } from './apps/Mail';
import { ChatApp } from './apps/Chat';
import { PageView } from './apps/pages';
import { SystemMonitor } from './SystemMonitor';
import { serialize } from '../engine/persistence';
import { afterHack, atAbschluss } from '../test/states';
import { M2_STEPS, m2Reducer, playM2 } from '../test/m2';

const fromM1 = () => m2Reducer(atAbschluss(), { type: 'closeOverlay', now: 1 });
const accepted = () => M2_STEPS.accept(fromM1());
const withStyle = (s: GameState, settings: Partial<Settings>): GameState => ({ ...s, settings: { ...s.settings, ...settings } });
const atGrenze = () => M2_STEPS.hidden(M2_STEPS.findFile(accepted()));
const atProzess = () => M2_STEPS.grenze(atGrenze(), 'c');
const atBericht = () => M2_STEPS.process(atProzess());

let current: GameState | null = null;
function Spy() {
  current = useGame().state;
  return null;
}

function setup(ui: ReactNode, state: GameState) {
  const user = userEvent.setup();
  const utils = render(
    <GameProvider initial={state}>
      {ui}
      <Spy />
    </GameProvider>,
  );
  return { user, ...utils };
}

const termInput = () => screen.getByRole('textbox') as HTMLInputElement;
const log = () => screen.getByRole('log');

describe('5.1 Terminal-Fenster', () => {
  it('Prompt mit Host und Pfad, Ankündigung der Verbindung', async () => {
    const { user } = setup(<TerminalApp />, withStyle(accepted(), { style: 'admin' }));
    // Der Rechnername steht im Prompt in eigenem Element (Akzent für fremde Rechner, device-context).
    const prompt = () => document.querySelector('label[for="term-input"]')!;
    expect(prompt().textContent).toMatch(/@ag-pc:~\$$/);
    expect(prompt().querySelector('.prompt-host')).toHaveTextContent('ag-pc');
    expect(log()).toHaveTextContent('ag-pc');
    await user.type(termInput(), 'cd Dokumente{Enter}');
    expect(prompt().textContent).toMatch(/@ag-pc:~\/Dokumente\$$/);
  });

  it('Tab vervollständigt Pfade und listet bei mehreren Treffern die Möglichkeiten', async () => {
    const { user } = setup(<TerminalApp />, withStyle(accepted(), { style: 'admin' }));
    await user.type(termInput(), 'cd Dok');
    await user.keyboard('{Tab}');
    expect(termInput().value).toBe('cd Dokumente/');
    await user.clear(termInput());
    await user.type(termInput(), 'cd Dokumente/AG-Orga{Enter}');
    await user.type(termInput(), 'cat ');
    await user.keyboard('{Tab}');
    expect(screen.getByRole('status')).toHaveTextContent(/Möglich:.*Probleme\.txt/);
    expect(document.activeElement).toBe(termInput());
  });
});

describe('5.2 Anklickbare Ausgaben', () => {
  it('Stil user: ls-Einträge und ps-Zeilen schreiben den Befehl nur in die Eingabezeile', async () => {
    const { user } = setup(<TerminalApp />, withStyle(atProzess(), { style: 'user' }));
    await user.type(termInput(), 'cd ~{Enter}');
    await user.type(termInput(), 'ls{Enter}');
    const before = current!.terminal.history.length;
    await user.click(screen.getAllByRole('button', { name: 'cd Dokumente in die Eingabezeile schreiben' }).at(-1)!);
    expect(termInput().value).toBe('cd Dokumente');
    expect(current!.terminal.history.length).toBe(before);
    await user.clear(termInput());
    await user.type(termInput(), 'ps{Enter}');
    await user.click(screen.getAllByRole('button', { name: 'kill 3170 in die Eingabezeile schreiben' }).at(-1)!);
    expect(termInput().value).toBe('kill 3170');
    expect(current!.remote!.killed).toEqual([]);
  });

  it.each(['admin', 'root'] as const)('Stil %s: Ausgaben sind nicht anklickbar', async (style) => {
    const { user } = setup(<TerminalApp />, withStyle(atProzess(), { style }));
    await user.type(termInput(), 'cd ~{Enter}');
    await user.type(termInput(), 'ls{Enter}');
    await user.type(termInput(), 'ps{Enter}');
    expect(screen.queryByRole('button', { name: /in die Eingabezeile schreiben/ })).not.toBeInTheDocument();
  });
});

describe('5.3 Hinweise in Dateiausgaben', () => {
  it('Terminal: Tarnname per Klick sammeln, Karte mit Dateipfad als Quelle', async () => {
    const s = M2_STEPS.findFile(accepted());
    const { user } = setup(<TerminalApp />, withStyle(s, { style: 'admin' }));
    await user.type(termInput(), 'cat ~/.skingen/config.txt{Enter}');
    await user.click(within(log()).getByRole('button', { name: /^systemhelper – / }));
    expect(current!.clues).toContain('systemhelper');
  });
});

describe('5.4 Dateien-App', () => {
  it('Ordner per Klick öffnen zeigt den gleichwertigen Befehl; Ereignisse wie im Terminal', async () => {
    const s = withStyle(accepted(), { style: 'user' });
    const { user } = setup(<DateienApp />, s);
    await user.click(screen.getByRole('button', { name: /Dokumente/ }));
    expect(screen.getByText('cd Dokumente')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /AG-Orga/ }));
    await user.click(screen.getByRole('button', { name: /Probleme\.txt/ }));
    expect(screen.getByText('cat Probleme.txt')).toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Probleme.txt' })).toHaveTextContent('SkinGen PRO');
    // Dieselben Ereignisse wie bei getippten Befehlen.
    const typed = M2_STEPS.findFile(s);
    expect(current!.flags.filter((f) => f.startsWith('file.read'))).toEqual(typed.flags.filter((f) => f.startsWith('file.read')));
    expect(current!.beat).toBe(typed.beat);
  });

  it('„Eine Ebene höher“ führt cd .. aus', async () => {
    const { user } = setup(<DateienApp />, M2_STEPS.findFile(accepted()));
    await user.click(screen.getByRole('button', { name: /Eine Ebene höher/ }));
    expect(screen.getByText('cd ..')).toBeInTheDocument();
    expect(current!.remote!.cwd).toBe('/home/ag/Dokumente');
  });

  it('„Versteckte anzeigen“ erst nach ls -a, mit Hinweis auf echte Dateimanager', async () => {
    const s = m2Reducer(M2_STEPS.findFile(accepted()), { type: 'terminalRun', raw: 'cd ~', now: 1 });
    const { unmount } = setup(<DateienApp />, s);
    expect(screen.queryByRole('checkbox', { name: 'Versteckte anzeigen' })).not.toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /\.skingen/ })).not.toBeInTheDocument();
    unmount();
    const { user } = setup(<DateienApp />, m2Reducer(s, { type: 'terminalRun', raw: 'ls -a', now: 1 }));
    expect(screen.getByText(/Echte Dateimanager können das auch/)).toBeInTheDocument();
    await user.click(screen.getByRole('checkbox', { name: 'Versteckte anzeigen' }));
    expect(screen.getByRole('button', { name: /\.skingen/ })).toBeInTheDocument();
  });

  it('Privater Ordner: dieselbe Erklärung wie im Terminal, nichts wird geöffnet, kein Fehlversuch', async () => {
    const s = m2Reducer(atGrenze(), { type: 'terminalRun', raw: 'cd /home/lena', now: 1 });
    const { user } = setup(<DateienApp />, s);
    await user.click(screen.getByRole('button', { name: /privat/ }));
    expect(screen.getByText(/privat/, { selector: '.tip-box' })).toBeInTheDocument();
    expect(current!.remote!.cwd).toBe('/home/lena');
    expect(current!.puzzle?.totalFails ?? 0).toBe(s.puzzle?.totalFails ?? 0);
  });

  it('Tastatur: Hinweis in der Dateien-App mit Tab und Enter sammeln', async () => {
    const s = m2Reducer(M2_STEPS.findFile(accepted()), { type: 'terminalRun', raw: 'cd ~/.skingen', now: 1 });
    const { user } = setup(<DateienApp />, s);
    await user.click(screen.getByRole('button', { name: /config\.txt/ }));
    const clue = screen.getByRole('button', { name: /^systemhelper – / });
    while (document.activeElement !== clue) await user.tab();
    await user.keyboard('{Enter}');
    expect(current!.clues).toContain('systemhelper');
  });
});

describe('5.5 Systemanzeige und „Gratis-Skins!“-Fenster', () => {
  it('vor dem Stoppen: CPU über 80 % und „Lüfter: laut“, Fenster sichtbar; danach niedrig und leise', () => {
    const { unmount, container } = setup(<SystemMonitor />, atProzess());
    expect(screen.getByRole('region', { name: 'Systemanzeige ag-pc' })).toHaveTextContent('CPU: 91 %');
    expect(screen.getByText('Lüfter: laut')).toBeInTheDocument();
    expect(container.querySelectorAll('.skins-popup')).toHaveLength(3);
    unmount();
    const after = setup(<SystemMonitor />, atBericht());
    expect(screen.getByText('CPU: 8 %')).toBeInTheDocument();
    expect(screen.getByText('Lüfter: leise')).toBeInTheDocument();
    expect(after.container.querySelectorAll('.skins-popup')).toHaveLength(0);
  });

  it('Werbefenster anklicken: es werden mehr, höchstens fünf, mit einem Satz; ohne Fehlversuch und ohne Story-Folge', async () => {
    const { user, container } = setup(<SystemMonitor />, atProzess());
    const before = current!;
    const ads = () => screen.getAllByRole('button', { name: 'Gratis-Skins! Jetzt klicken!' });
    await user.click(ads()[0]);
    expect(ads()).toHaveLength(4);
    for (let i = 0; i < 4; i++) await user.click(ads()[0]);
    expect(ads()).toHaveLength(5);
    expect(container).toHaveTextContent('Klicken hilft nicht.');
    expect(document.activeElement).toBe(ads()[4]);
    expect(current).toBe(before);
  });

  it('auf dem test-handy gibt es keine Systemanzeige: kein Lüfter, keine Prozesse', () => {
    const s = atProzess();
    const { container } = setup(<SystemMonitor />, { ...s, remote: { ...s.remote!, host: 'test-handy', killed: [] } });
    expect(container).toBeEmptyDOMElement();
  });

  it('nach kill: Prozess beendet, Datei bleibt; ohne Effekte sofort im Endzustand', () => {
    setup(<SystemMonitor />, withStyle(atBericht(), { effects: false }));
    const mon = screen.getByRole('region', { name: 'Systemanzeige ag-pc' });
    expect(mon).toHaveTextContent('beendet');
    expect(mon).toHaveTextContent('Datei bleibt');
  });

  it('Effekte aus: dieselben Werte ohne Bewegung; ohne Verbindung keine Anzeige', () => {
    const { container, unmount } = setup(<SystemMonitor />, withStyle(atProzess(), { effects: false }));
    expect(screen.getByText('CPU: 91 %')).toBeInTheDocument();
    expect(container.querySelector('.anim')).toBeNull();
    unmount();
    const none = setup(<SystemMonitor />, fromM1());
    expect(none.container).toBeEmptyDOMElement();
  });
});

describe('5.6 Hack-Effekt im Terminal', () => {
  it.each([true, false])('„PROZESS GESTOPPT“ im Fenster ohne Overlay (Effekte %s)', async (effects) => {
    const { user, container } = setup(<TerminalApp />, withStyle(atProzess(), { effects, style: 'admin' }));
    await user.type(termInput(), 'kill 3170{Enter}');
    expect(within(log()).getByText('PROZESS GESTOPPT')).toBeInTheDocument();
    expect(container.querySelector('.term-hack') !== null).toBe(effects);
    expect(current!.overlay).toBeNull();
  });
});

describe('5.7 NEON-Chat mit mehreren Mitgliedern', () => {
  it('Name und Avatar über jeder Folge, jede Nachricht mit sr-Namen, Raptor mit Prüfcode in der Kopfzeile, kein eigener Kanal', async () => {
    const { user } = setup(<ChatApp />, withStyle(accepted(), { effects: false }));
    await screen.findByText(/Ich bin Raptor/, {}, { timeout: 3000 });
    const names = [...document.querySelectorAll('.msg-from')].map((e) => e.textContent);
    expect(names).toContain('Raptor');
    expect(names).toContain('Nyx');
    // Jede Nachricht nennt die Absender:in für Screenreader (design.md D19), sichtbare Köpfe nur je Folge.
    const bubbles = [...document.querySelectorAll('.bubble.them:not(.typing)')];
    expect(bubbles.every((b) => /^(Neu: )?(Nyx|Raptor):/.test(b.querySelector('.sr-only')?.textContent ?? ''))).toBe(true);
    expect(document.querySelector('.msg-from.from-raptor')!.closest('.msg-head')!.querySelector('svg.avatar')).not.toBeNull();
    await user.click(screen.getByRole('button', { name: /Profil/ }));
    expect(screen.getByText(/Raptor · Prüfcode/)).toHaveTextContent('NX-4-MIO');
    expect(current!.messages.filter((m) => m.from === 'raptor').every((m) => m.conv === 'nyx')).toBe(true);
    expect(current!.messages.some((m) => (m.conv as string) === 'raptor')).toBe(false);
  });

  it('Grenz-Wahl ohne ✖, nach Weg (a) nur noch zwei Antworten', async () => {
    const { user } = setup(<ChatApp />, withStyle(atGrenze(), { effects: false }));
    const trick = await screen.findByRole('button', { name: 'Raptors Trick ausprobieren' }, { timeout: 5000 });
    expect(document.body.textContent).not.toContain('✖');
    await user.click(trick);
    await screen.findByText(/nichts heimlich/, {}, { timeout: 5000 });
    expect(await screen.findByRole('button', { name: 'Nur melden, dass dort etwas liegt' }, { timeout: 5000 })).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Raptors Trick ausprobieren' })).not.toBeInTheDocument();
    expect(document.body.textContent).not.toContain('✖');
  });
});

describe('5.8 Bericht verfassen (Mail-App) aus ReportDef', () => {
  it('Mission 1 unverändert: Pizza ist ein Fehlversuch, „Friedrich direkt anschreiben“ eine Ethik-Wahl', async () => {
    const ev = (x: GameState, event: string) => m2Reducer(x, { type: 'emit', event, now: 1 });
    const s = ev(ev(ev(afterHack(), 'workshop.sorted'), 'workshop.passphrase'), 'pwmanager.setup');
    const { user } = setup(<MailApp />, s);
    await user.click(screen.getByRole('checkbox', { name: /Schwaches Passwort/ }));
    await user.click(screen.getByRole('radio', { name: /Friedrich direkt anschreiben/ }));
    await user.click(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(screen.getByRole('status')).toHaveTextContent('Nyx:');
    expect(current!.flags).toContain('report.group');
    await user.click(screen.getByRole('checkbox', { name: 'Friedrich mag Pizza' }));
    await user.click(screen.getByRole('radio', { name: /An Nyx/ }));
    await user.click(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/Pizza/);
    await user.click(screen.getByRole('checkbox', { name: 'Friedrich mag Pizza' }));
    await user.click(screen.getByRole('checkbox', { name: /Profil verrät/ }));
    await user.click(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(current!.flags).toContain('report.sent');
  });

  it('Bericht ag: Empfängerin, flag-abhängige Einträge vorbelegt, „SkinGen selbst löschen“ ohne Fehlversuch', async () => {
    const s = playM2(fromM1(), { way: 'b' })[6];
    expect(s.flags).toContain('grenze.kopie');
    const { user } = setup(<MailApp />, s);
    // Kopf der Mail im Reiter „Bericht verfassen“ (design.md D17).
    expect(screen.getByRole('tab', { name: 'Bericht verfassen', selected: true })).toBeInTheDocument();
    expect(screen.getByText(/^Frau Demir \(Leitung/)).toBeInTheDocument();
    expect(screen.getByText('Bericht zum AG-Laptop')).toBeInTheDocument();
    expect(screen.getByRole('checkbox', { name: 'Kopie in Lenas Ordner bestätigt' })).toBeChecked();
    expect(screen.queryByRole('checkbox', { name: /Lena prüft/ })).not.toBeInTheDocument();
    expect(screen.queryByRole('checkbox', { name: /Autostart/ })).not.toBeInTheDocument();
    const fails = s.puzzle!.totalFails;
    await user.click(screen.getByRole('checkbox', { name: 'SkinGen selbst löschen' }));
    await user.click(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(screen.getByRole('status')).toHaveTextContent(/das Löschen übernimmt die AG/);
    // Spieletest F3: Die Antwort steht direkt über dem Knopf, nicht unterhalb des sichtbaren Bereichs.
    expect(screen.getByRole('status').nextElementSibling).toBe(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(document.querySelector('.bericht .error')).toBeNull();
    expect(current!.puzzle!.totalFails).toBe(fails);
    await user.click(screen.getByRole('checkbox', { name: 'Neuen Laptop kaufen' }));
    await user.click(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(screen.getByRole('alert')).toHaveTextContent(/neuer Laptop/i);
    expect(screen.getByRole('alert').nextElementSibling).toBe(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(current!.puzzle!.totalFails).toBe(fails + 1);
  });

  it('nach dem Senden: Bestätigung, Antwort als Mail (keine Antwortblase), „Check für dich“; Antworten nicht im Spielstand', async () => {
    const s = atBericht();
    const { user } = setup(<MailApp />, s);
    for (const name of [/Getarnter Prozess/, /Versteckter Ordner/, /Drei gemerkte/, /Passwörter der drei/, /entfernen lassen/, /Generatoren/]) {
      await user.click(screen.getByRole('checkbox', { name }));
    }
    await user.click(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(current!.flags).toContain('report.sent:ag');
    expect(screen.getByRole('status')).toHaveTextContent('Antwort im Posteingang.');
    expect(screen.queryByText(/läuft wieder flott/)).toBeNull();
    expect(document.querySelector('.bericht .bubble')).toBeNull();
    expect(current!.mails).toContain('reply-ag');
    expect(current!.sentReports.map((r) => r.id)).toEqual(['ag']);
    expect(screen.getByRole('heading', { name: /Check für dich/ })).toBeInTheDocument();
    expect(screen.getByText(/Nur ansehen, nichts beenden/)).toBeInTheDocument();
    const before = JSON.stringify(serialize(current!));
    await user.click(screen.getByRole('button', { name: /nichts beendet/ }));
    // Danach meldet sich die Spieler:in ab (remote-login), erst dann folgt der Abschluss.
    expect(current!.overlay).toBeNull();
    expect(BEATS[current!.beat].id).toBe('m2-abmelden');
    const after = serialize(current!);
    expect(JSON.stringify(after)).not.toMatch(/Task-Manager|nichts beendet/);
    expect(before).not.toMatch(/Task-Manager/);
  });
});

describe('5.9 Abschluss-Overlay Mission 2', () => {
  it('Rang Glow, Freischaltungen, Export-Code, Pause; Fokus im Dialog, schließen nur per Knopf wie beim Abschluss von Mission 1', async () => {
    const end = playM2(fromM1()).at(-1)!;
    const { user } = setup(<Overlays />, end);
    const dialog = await screen.findByRole('dialog', { name: /Mission 2 geschafft/ });
    expect(dialog).toHaveTextContent('Glow');
    for (const w of ['Dateien', 'pwd', 'kill', 'grep']) expect(dialog).toHaveTextContent(w);
    expect(dialog).toHaveTextContent(/Pause/);
    expect(dialog.contains(document.activeElement)).toBe(true);
    await rtlAct(async () => {
      await user.keyboard('{Escape}');
    });
    expect(current!.overlay).toBe('mission-2-end');
    await user.tab();
    expect(dialog.contains(document.activeElement)).toBe(true);
    await user.click(within(dialog).getByRole('button', { name: 'Zum Laptop zurück' }));
    expect(current!.overlay).toBeNull();
  });
});

describe('5.10 Hilfe-Panel', () => {
  it('Grenze: Verweis auf den Auftrag statt Hinweisstufe, „Auftrag öffnen“ öffnet die Mail', async () => {
    const { user } = setup(
      <>
        <Desktop />
        <HintPanel />
      </>,
      atGrenze(),
    );
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    const panel = screen.getByRole('dialog', { name: 'Tipps' });
    // Grenz-Hilfe nennt den Chat (design.md D8) und bietet zusätzlich „Chat öffnen“.
    expect(panel).toHaveTextContent(/Schau vorher in den Auftrag/);
    expect(panel).toHaveTextContent(/Die Frage wartet im NEON-Chat/);
    expect(within(panel).getAllByRole('button').map((b) => b.textContent)).toEqual(['✕', 'Chat öffnen', 'Auftrag öffnen']);
    expect(within(panel).queryByRole('list')).not.toBeInTheDocument();
    await user.click(within(panel).getByRole('button', { name: 'Auftrag öffnen' }));
    expect(screen.getByRole('region', { name: 'Mail' })).toBeInTheDocument();
  });

  it('Stil user: H3 eines Terminal-Rätsels als Chip, der nur in die Eingabezeile schreibt', async () => {
    let s = withStyle(atProzess(), { style: 'user' });
    s = { ...s, puzzle: { ...s.puzzle!, level: 3 } };
    const { user } = setup(
      <>
        <Desktop />
        <HintPanel />
      </>,
      s,
    );
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    await user.click(screen.getByRole('button', { name: 'kill 3170' }));
    expect((screen.getByRole('textbox') as HTMLInputElement).value).toBe('kill 3170');
    expect(current!.remote!.killed).toEqual([]);
  });

  it('Stil admin: keine Chips', async () => {
    let s = withStyle(atProzess(), { style: 'admin' });
    s = { ...s, puzzle: { ...s.puzzle!, level: 3 } };
    const { user } = setup(<HintPanel />, s);
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    expect(screen.queryByRole('button', { name: 'kill 3170' })).not.toBeInTheDocument();
  });
});

describe('5.11 Teamseite', () => {
  it('zeigt Raptor mit Prüfcode und ohne Altersangabe', () => {
    setup(<PageView page="neon-team" navigate={() => {}} />, accepted());
    const row = screen.getByRole('row', { name: /Raptor/ });
    expect(row).toHaveTextContent('NX-4-MIO');
    expect(row.textContent).not.toMatch(/\d+\s*(Jahre|J\.)/);
  });
});

describe('Direkteinstieg Mission 2: Browser ohne Fotobox', () => {
  it('Browser startet auf der ersten freigeschalteten Seite', async () => {
    const { directM2 } = await import('../test/m2');
    const s = M2_STEPS.accept(directM2());
    const { user } = setup(<Desktop />, s);
    await user.click(screen.getByRole('button', { name: /^Browser/ }));
    expect(screen.queryByText(/Friedrich/)).not.toBeInTheDocument();
    expect(screen.getByRole('region', { name: 'Browser' })).toHaveTextContent(/Team/);
  });
});

describe('Review: Autostart-Challenge in der Oberfläche', () => {
  it('Stil root: Terminal hebt die Challenge hervor, solange sie offen ist; admin nicht', async () => {
    const { unmount } = setup(<TerminalApp />, withStyle(atBericht(), { style: 'root' }));
    expect(screen.getByRole('note', { name: 'root-Challenge' })).toHaveTextContent(/Neustart/);
    unmount();
    const admin = setup(<TerminalApp />, withStyle(atBericht(), { style: 'admin' }));
    expect(screen.queryByRole('note', { name: 'root-Challenge' })).not.toBeInTheDocument();
    admin.unmount();
    const { user } = setup(<TerminalApp />, withStyle(atBericht(), { style: 'root' }));
    await user.type(termInput(), 'grep skingen ~/.einstellungen/autostart.txt{Enter}');
    expect(screen.queryByRole('note', { name: 'root-Challenge' })).not.toBeInTheDocument();
  });

  it('Bericht öffnen meldet report.opened:ag einmal und wechselt zu den Bericht-Hinweisen', () => {
    setup(<MailApp />, atBericht());
    expect(current!.flags.filter((f) => f === 'report.opened:ag')).toHaveLength(1);
    expect(current!.puzzle?.id).toBe('report-ag');
  });

  it('Stil user: Hinweis-Chip für die Challenge', async () => {
    let s = withStyle(atBericht(), { style: 'user' });
    s = { ...s, puzzle: { ...s.puzzle!, level: 3 } };
    const { user } = setup(<HintPanel />, s);
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    expect(screen.getByRole('button', { name: 'grep skingen .einstellungen/autostart.txt' })).toBeInTheDocument();
  });
});

describe('Review: Terminal-Zeilen behalten ihre Schlüssel, wenn das Limit abschneidet', () => {
  it('nach dem Abschneiden bleibt der DOM-Knoten einer Zeile bei ihrem Text (kein erneutes Vorlesen)', async () => {
    const base = withStyle(accepted(), { style: 'admin' });
    const filler = Array.from({ length: 200 }, (_, i) => ({ kind: 'out' as const, key: 'pwd', params: { path: `/zeile-${i}` } }));
    const { user } = setup(<TerminalApp />, { ...base, terminal: { ...base.terminal, lines: filler } });
    const node = within(log()).getByText('/zeile-199').closest('div')!;
    await user.type(termInput(), 'pwd{Enter}');
    expect(node.isConnected).toBe(true);
    expect(node).toHaveTextContent('/zeile-199');
    expect(within(log()).queryByText('/zeile-0')).not.toBeInTheDocument();
  });

  it('die Hack-Zeile steht ohne eigenes role="status" im Log', async () => {
    const { user } = setup(<TerminalApp />, withStyle(atProzess(), { style: 'admin' }));
    await user.type(termInput(), 'kill 3170{Enter}');
    expect(within(log()).getByText(/PROZESS GESTOPPT/)).toBeInTheDocument();
    expect(within(log()).queryByRole('status')).not.toBeInTheDocument();
  });
});

import { HANDBOOK } from '../content/de/handbook';
import { act as rtlAct, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { GameProvider, defaultSettings, useGame } from '../engine/GameContext';
import { exportCode, loadLocal, saveLocal, STORAGE_KEY } from '../engine/persistence';
import type { GameState } from '../engine/types';
import { App } from './App';
import { MISSIONS } from '../content/de/missions';
import { Desktop } from './Desktop';
import { Phone } from './Phone';
import { HintPanel } from './HintPanel';
import { SmallScreenNotice } from './SmallScreenNotice';
import { SettingsButton } from './Settings';
import { Modal } from './Modal';
import { Overlays } from './Overlays';
import { Feedback, announceApps } from './Feedback';
import { Browser } from './apps/Browser';
import { HandbookApp } from './apps/Handbook';
import { MailApp } from './apps/Mail';
import { PinnwandApp } from './apps/Pinnwand';
import { TerminalApp } from './apps/Terminal';
import { WerkstattApp } from './apps/Werkstatt';
import { PageView } from './apps/pages';
import { afterHack, atAbschluss, atNyx, atTerminal, desktopStart, missionStart, phoneStart, readAllBut } from '../test/states';

function setup(ui: ReactNode, state?: GameState) {
  const user = userEvent.setup();
  const utils = render(<GameProvider initial={state}>{ui}</GameProvider>);
  return { user, ...utils };
}

const saved = (): GameState => loadLocal()!;

function setWidth(w: number) {
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: w });
}

beforeEach(() => setWidth(1280));

describe('Startbildschirm', () => {
  it('zeigt ohne Spielstand kein „Weiterspielen“', () => {
    setup(<App />);
    expect(screen.queryByRole('button', { name: 'Weiterspielen' })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Code laden' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Mission wählen' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Lexikon' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Für Erwachsene' })).toBeInTheDocument();
  });

  it('bietet mit Spielstand „Weiterspielen“ an und fragt vor dem Überschreiben nach', async () => {
    saveLocal(desktopStart());
    const { user } = setup(<App />);
    expect(screen.getByRole('button', { name: 'Weiterspielen' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Neues Spiel' }));
    expect(screen.getByRole('dialog', { name: 'Neues Spiel?' })).toBeInTheDocument();
  });

  it('zeigt die Seite für Erwachsene', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Für Erwachsene' }));
    // Beginnt oben: Startfokus auf der Überschrift, nicht auf dem ersten Link weit unten.
    expect(within(screen.getByRole('dialog')).getAllByRole('heading')[0]).toHaveFocus();
    const dialog = screen.getByRole('dialog', { name: /Eltern und Lehrkräfte/ });
    expect(dialog).toHaveTextContent('Ab 10 Jahren');
    expect(dialog).toHaveTextContent('NEON und Nyx gibt es nur in diesem Spiel');
    expect(dialog).toHaveTextContent('Das Spiel selbst sendet keine Daten');
    expect(dialog).toHaveTextContent('privates Hobbyprojekt');
    expect(dialog).not.toHaveTextContent('Platzhalter');
  });

  it('lädt auf der Elternseite zu Feedback über GitHub ein', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Für Erwachsene' }));
    const dialog = screen.getByRole('dialog', { name: /Eltern und Lehrkräfte/ });
    expect(dialog).toHaveTextContent('Vorschläge für Verbesserungen');
    const issues = within(dialog).getByRole('link', { name: /Feedback einreichen/ });
    expect(issues).toHaveAttribute('href', 'https://github.com/AndreSchlegel/whoami-hacker/issues');
    const repo = within(dialog).getByRole('link', { name: 'Quellcode auf GitHub' });
    expect(repo).toHaveAttribute('href', 'https://github.com/AndreSchlegel/whoami-hacker');
    for (const a of [issues, repo]) {
      expect(a).toHaveAttribute('target', '_blank');
      expect(a).toHaveAttribute('rel', 'noopener noreferrer');
    }
  });

  it('zeigt das GitHub-Symbol der Startseite und den Link erst nach dem Hinweis „Du verlässt das Spiel“', async () => {
    const { user } = setup(<App />);
    expect(screen.queryByRole('link', { name: /GitHub/ })).not.toBeInTheDocument();
    const corner = screen.getByRole('button', { name: 'Quellcode auf GitHub' });
    expect(corner.querySelector('svg')).not.toBeNull();
    await user.click(corner);
    const dialog = screen.getByRole('dialog', { name: 'Du verlässt das Spiel' });
    expect(dialog).toHaveTextContent('github.com');
    expect(within(dialog).getByRole('button', { name: 'Abbrechen' })).toHaveFocus();
    const link = within(dialog).getByRole('link', { name: 'Seite öffnen' });
    expect(link).toHaveAttribute('href', 'https://github.com/AndreSchlegel/whoami-hacker');
    expect(link).toHaveAttribute('rel', 'noopener noreferrer');
    await user.click(within(dialog).getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Quellcode auf GitHub/ })).toHaveFocus();
  });

  it('nennt Altersempfehlung auf der Startseite', () => {
    setup(<App />);
    expect(screen.getByText(/Ab 10 Jahren/)).toBeInTheDocument();
  });

  it('weist einen ungültigen Code ab, ohne den Bestand zu verändern', async () => {
    saveLocal(desktopStart());
    const before = localStorage.getItem(STORAGE_KEY);
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Code laden' }));
    await user.type(screen.getByLabelText(/Export-Code/), 'kaputt.123');
    await user.click(screen.getByRole('button', { name: 'Laden' }));
    expect(screen.getByRole('alert')).toHaveTextContent('nicht gelesen');
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
  });
});

describe('Missionsauswahl und Direkteinstieg (mission-select)', () => {
  it('zeigt Prolog und Mission 1 bis 4 mit Titel und Satz und den Hinweis zur Reihenfolge', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Mission wählen' }));
    expect(screen.getByRole('heading', { level: 1, name: 'Mission wählen' })).toBeInTheDocument();
    expect(screen.getByText(/zum Nacheinander-Spielen gedacht/)).toBeInTheDocument();
    const list = screen.getByRole('list', { name: 'Missionen' });
    const items = within(list).getAllByRole('button');
    const titles = items.map((b) => b.querySelector('strong')?.textContent);
    expect(titles).toHaveLength(MISSIONS.length);
    expect(titles.slice(0, 5)).toEqual([
      'Prolog: Die Nachricht',
      'Mission 1: Der Test',
      'Mission 2: Unter der Oberfläche',
      'Mission 3: Wege durchs Netz',
      'Mission 4: Geheimbotschaften',
    ]);
    for (const b of items) expect(b.querySelector('span')?.textContent?.length).toBeGreaterThan(10);
    await user.click(screen.getByRole('button', { name: 'Zurück zum Start' }));
    expect(screen.getByRole('button', { name: 'Neues Spiel' })).toBeInTheDocument();
  });

  it('Abbruch der Bestätigung lässt den Spielstand unverändert, „Weiterspielen“ führt dorthin zurück', async () => {
    saveLocal(missionStart());
    const { user } = setup(<App />);
    // Erst nach dem Laden lesen: Beim Laden wird der Stand mit frischer Rätselzeit gespeichert.
    const before = localStorage.getItem(STORAGE_KEY);
    await user.click(screen.getByRole('button', { name: 'Mission wählen' }));
    await user.click(screen.getByRole('button', { name: /Mission 1: Der Test/ }));
    const dialog = screen.getByRole('dialog', { name: 'Mission starten?' });
    expect(dialog).toHaveTextContent(/Export-Code/);
    expect(within(dialog).getByRole('button', { name: 'Abbrechen' })).toHaveFocus();
    await user.click(within(dialog).getByRole('button', { name: 'Abbrechen' }));
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(localStorage.getItem(STORAGE_KEY)).toBe(before);
    await user.click(screen.getByRole('button', { name: 'Zurück zum Start' }));
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    expect(screen.getByRole('button', { name: /^Browser/ })).toBeInTheDocument();
    expect(saved().clues).toEqual(missionStart().clues);
    expect(saved().flags).toContain('mail.action:auftrag');
  });

  it('Prolog gewählt: Start wie „Neues Spiel“, ohne zusätzlichen Einstieg', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Mission wählen' }));
    await user.click(screen.getByRole('button', { name: /Prolog: Die Nachricht/ }));
    await user.click(screen.getByRole('button', { name: /Los geht/ }));
    expect(screen.queryByText(/Ich nehme den Kodex an/)).toBeNull();
    expect(await screen.findByRole('button', { name: /Nachricht von Ayla öffnen/ })).toBeInTheDocument();
    expect(saved().beat).toBe(0);
    expect(saved().flags).not.toContain('start.direct');
  });

  it('Mission 1 direkt: Stil, Einstieg mit Kodex-Annahme, Hackername, dann der erste Story-Schritt', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Mission wählen' }));
    await user.click(screen.getByRole('button', { name: /Mission 1: Der Test/ }));
    // Stil und Darstellung wie bei „Neues Spiel“; der Spielstand entsteht erst am Ende.
    await user.click(screen.getByRole('radio', { name: /root/ }));
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    // Einstieg: Fiktion, fünf Kodex-Punkte, Vertrauen mit Prüfweg über die Teamseite, ohne Prüfcode.
    const intro = screen.getByRole('heading', { level: 1, name: 'Bevor es losgeht' }).closest('section')!;
    expect(intro).toHaveTextContent('NEON, Nyx und alle Figuren in diesem Spiel sind erfunden.');
    expect(within(intro).getAllByRole('listitem')).toHaveLength(5);
    expect(intro).toHaveTextContent('Wir hacken nur mit Erlaubnis.');
    expect(intro).toHaveTextContent(/auch Nyx nicht/);
    expect(intro).toHaveTextContent(/NEON-Teamseite/);
    expect(intro).toHaveTextContent(/erwachsene Person/);
    expect(intro).toHaveTextContent(/Rang Signal/);
    expect(intro.textContent).not.toMatch(/NX-\d/);
    // Kein Weiter ohne Annahme: Es gibt nur „Ich nehme den Kodex an“ und „Zurück“.
    expect(within(intro).getAllByRole('button').map((b) => b.textContent)).toEqual(['Ich nehme den Kodex an', 'Zurück']);
    expect(screen.queryByLabelText(/Hackername/)).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Ich nehme den Kodex an' }));
    // Hackername nach denselben Regeln wie im Prolog.
    const input = screen.getByLabelText(/Hackername/);
    expect(input).toHaveFocus();
    expect(screen.getByText(/Benutze nicht deinen echten Namen/)).toBeInTheDocument();
    await user.type(input, 'ab');
    await user.click(screen.getByRole('button', { name: 'Mission starten' }));
    expect(screen.getByRole('alert')).toHaveTextContent('3–16 Zeichen');
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
    await user.click(screen.getByRole('button', { name: /Vorschlag/ }));
    expect((input as HTMLInputElement).value).toMatch(/^[A-Za-zÄÖÜäöüß_-]{3,16}$/);
    await user.clear(input);
    await user.type(input, 'Nova-Fuchs');
    await user.click(screen.getByRole('button', { name: 'Mission starten' }));
    // Mission 1 beginnt mit ihrem ersten Story-Schritt auf dem Desktop.
    expect(await screen.findByRole('button', { name: /^Mail, neu/ })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Rang: Signal – alle Ränge ansehen' })).toBeInTheDocument();
    const s = saved();
    expect(s.name).toBe('Nova-Fuchs');
    expect(s.settings.style).toBe('root');
    expect(s.handbook).toEqual(['kodex', 'fake-kontakte']);
    expect(s.newHandbook).toEqual([]);
    expect(s.flags).toEqual(expect.arrayContaining(['start.direct', 'start.direct:m1']));
  });

  it('Zurück aus dem Namensschritt und dem Einstieg: Der gewählte Stil bleibt erhalten', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Mission wählen' }));
    await user.click(screen.getByRole('button', { name: /Mission 1: Der Test/ }));
    await user.click(screen.getByRole('radio', { name: /root/ }));
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(screen.getByRole('button', { name: 'Ich nehme den Kodex an' }));
    await user.click(screen.getByRole('button', { name: 'Zurück' }));
    const introHeading = screen.getByRole('heading', { level: 1, name: 'Bevor es losgeht' });
    expect(introHeading.closest('section')).toHaveFocus();
    await user.click(screen.getByRole('button', { name: 'Zurück' }));
    expect(screen.getByRole('radio', { name: /root/ })).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Weiter' }));
    await user.click(screen.getByRole('button', { name: 'Ich nehme den Kodex an' }));
    await user.type(screen.getByLabelText(/Hackername/), 'Nova-Fuchs');
    await user.click(screen.getByRole('button', { name: 'Mission starten' }));
    await screen.findByRole('button', { name: /^Mail, neu/ });
    expect(saved().settings.style).toBe('root');
  });

  it('Prolog: das Namens-Overlay verhält sich unverändert', async () => {
    const s = atNyx();
    const { user } = setup(<Overlays />, { ...s, name: null, overlay: 'name', beat: 2, flags: s.flags.filter((f) => f !== 'name.chosen') });
    const dialog = screen.getByRole('dialog', { name: /Wie sollen wir dich nennen/ });
    const input = within(dialog).getByLabelText(/Hackername/);
    expect(input).toHaveFocus();
    await user.type(input, 'x');
    await user.click(within(dialog).getByRole('button', { name: 'Kontakt aufnehmen' }));
    expect(within(dialog).getByRole('alert')).toBeInTheDocument();
    await user.clear(input);
    await user.type(input, 'Nova-Fuchs');
    await user.click(within(dialog).getByRole('button', { name: 'Kontakt aufnehmen' }));
    expect(saved().name).toBe('Nova-Fuchs');
  });
});

describe('Fotobox-Login', () => {
  it('warnt vor echten Passwörtern und speichert Eingaben nicht im Klartext', async () => {
    const { user } = setup(<PageView page="fotobox-login" navigate={() => {}} />, missionStart());
    expect(screen.getByText(/gib hier nie eigene Passwörter ein/)).toBeInTheDocument();
    await user.type(screen.getByLabelText('Passwort'), 'Krümel 2014');
    await user.click(screen.getByRole('button', { name: 'Anmelden' }));
    expect(screen.getByRole('alert')).toHaveTextContent('Leerzeichen');
    await waitFor(() => expect(localStorage.getItem(STORAGE_KEY)).toBeTruthy());
    expect(localStorage.getItem(STORAGE_KEY)).not.toContain('Krümel 2014');
    expect(localStorage.getItem(STORAGE_KEY)).toContain('near-space');
  });
});

describe('Einstellungen', () => {
  it('wählt admin vor und startet im gewählten Stil', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Neues Spiel' }));
    expect(screen.getByRole('radio', { name: /admin/ })).toBeChecked();
    await user.click(screen.getByRole('radio', { name: /root/ }));
    await user.click(screen.getByRole('button', { name: /Los geht/ }));
    expect(saved().settings.style).toBe('root');
  });

  it('wechselt den Stil im Spiel ohne Fortschrittsverlust', async () => {
    const s = missionStart();
    const { user } = setup(<SettingsButton />, s);
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    await user.click(screen.getByRole('radio', { name: /user/ }));
    const after = saved();
    expect(after.settings.style).toBe('user');
    expect(after.beat).toBe(s.beat);
    expect(after.apps).toEqual(s.apps);
  });

  it('löscht den Spielstand erst nach Bestätigung', async () => {
    const { user } = setup(<SettingsButton />, missionStart());
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    await user.click(screen.getByRole('button', { name: 'Spielstand löschen' }));
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull();
    await user.click(screen.getByRole('button', { name: /Ja, löschen/ }));
    expect(localStorage.getItem(STORAGE_KEY)).toBeNull();
  });

  it('schaltet Effekte bei prefers-reduced-motion standardmäßig ab', () => {
    const original = window.matchMedia;
    window.matchMedia = ((q: string) => ({ matches: q.includes('reduce'), media: q })) as unknown as typeof window.matchMedia;
    expect(defaultSettings().effects).toBe(false);
    window.matchMedia = ((q: string) => ({ matches: false, media: q })) as unknown as typeof window.matchMedia;
    expect(defaultSettings().effects).toBe(true);
    window.matchMedia = original;
  });

  it('setzt Schriftgröße und Effekte am Dokument', async () => {
    const { user } = setup(<App />, desktopStart());
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    await user.click(screen.getByRole('radio', { name: 'Sehr groß' }));
    await user.click(screen.getByRole('checkbox', { name: /Animationen/ }));
    expect(document.documentElement.dataset.fontSize).toBe('sehrgross');
    expect(document.documentElement).toHaveClass('no-effects');
  });
});

describe('Hinweis bei kleinem Bildschirm', () => {
  it('erscheint unter 1024 px und lässt sich wegklicken', async () => {
    setWidth(800);
    const user = userEvent.setup();
    render(<SmallScreenNotice />);
    await user.click(screen.getByRole('button', { name: 'Trotzdem weiter' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('erscheint nicht ab 1024 px', () => {
    setWidth(1024);
    render(<SmallScreenNotice />);
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });
});

describe('Smartphone', () => {
  it('öffnet über die Benachrichtigung die Nachricht', async () => {
    const { user } = setup(<Phone />, phoneStart());
    await user.click(screen.getByRole('button', { name: /Ayla/ }));
    expect(await screen.findByRole('button', { name: /Link öffnen/ }, { timeout: 4000 })).toBeInTheDocument();
  });

  it('bietet Antwortknöpfe an und merkt sich die Wahl', async () => {
    const { user } = setup(<Phone />, readAllBut(atNyx(), ['nyx', 'fake']));
    await user.click(screen.getByRole('button', { name: /Nachricht von Nyx/ }));
    const btn = await screen.findByRole('button', { name: /Codes stimmen überein/ }, { timeout: 6000 });
    await user.click(btn);
    expect(saved().flags).toContain('choice:verify-match');
  });
});

describe('Hervorhebung neuer Elemente (attention-highlight)', () => {
  it('erste Benachrichtigung im Prolog trägt den Rahmen und hat den Fokus', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Neues Spiel' }));
    await user.click(screen.getByRole('button', { name: /Los geht/ }));
    const note = await screen.findByRole('button', { name: /Nachricht von Ayla öffnen, neu/ });
    expect(note).toHaveClass('attn');
    expect(note).toHaveFocus();
  });

  it('p2-phone: Die Benachrichtigung ist das einzige auffällige Ziel, die Icons bleiben „neu“ im Namen', async () => {
    setup(<Phone />, phoneStart());
    const note = screen.getByRole('button', { name: /Nachricht von Ayla öffnen/ });
    expect(document.querySelectorAll('.attn')).toHaveLength(1);
    expect(note).toHaveClass('attn');
    const icon = screen.getByRole('button', { name: /^Nachrichten/ });
    expect(icon).not.toHaveClass('attn');
    expect(icon).toHaveAccessibleName(/neu/);
  });

  it('ohne Benachrichtigung tragen neue Icons am Smartphone wieder den Rahmen', () => {
    setup(<Phone />, readAllBut(phoneStart()));
    expect(screen.getByRole('button', { name: /^Nachrichten/ })).toHaveClass('attn');
  });

  it('der programmatische Fokus hält den Puls (attn-keep), echte Eingaben beenden das', async () => {
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Neues Spiel' }));
    // Tastatur: Enter auf „Los geht’s“.
    screen.getByRole('button', { name: /Los geht/ }).focus();
    await user.keyboard('{Enter}');
    const note = await screen.findByRole('button', { name: /Nachricht von Ayla öffnen/ });
    expect(note).toHaveFocus();
    expect(note).toHaveClass('attn-keep');
    await user.keyboard('{Shift}');
    expect(note).not.toHaveClass('attn-keep');
  });

  it('Vorrang-Regel: neue Fokus-App trägt Rahmen und „Neu“ bis zum ersten Öffnen, andere neue Apps nur „Neu“', async () => {
    const s = { ...readAllBut(missionStart()), readMails: ['auftrag'] };
    const { user } = setup(<Desktop />, { ...s, apps: [...s.apps, 'pinnwand'], newApps: ['browser', 'pinnwand'], tip: null });
    const icon = screen.getByRole('button', { name: /^Browser, neu/ });
    expect(icon).toHaveClass('attn');
    expect(within(icon).getByText('Neu')).toBeInTheDocument();
    const pinn = screen.getByRole('button', { name: /^Pinnwand, neu/ });
    expect(pinn).not.toHaveClass('attn');
    expect(within(pinn).getByText('Neu')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Mail/ })).not.toHaveClass('attn');
    await user.click(icon);
    const after = within(screen.getByRole('list', { name: 'Apps' })).getByRole('button', { name: 'Browser' });
    expect(after).not.toHaveClass('attn');
    expect(within(after).queryByText('Neu')).toBeNull();
  });

  it('Vorrang-Regel: Tipp mit Ziel-App – nur das Ziel leuchtet, neue Apps behalten nur „Neu“', async () => {
    const s = { ...readAllBut(missionStart()), readMails: ['auftrag'] };
    const { user } = setup(<Desktop />, { ...s, apps: [...s.apps, 'pinnwand'], newApps: ['pinnwand'], tip: 'tip.m2.mail' });
    const mail = screen.getByRole('button', { name: /^Mail/ });
    const pinn = screen.getByRole('button', { name: /^Pinnwand, neu/ });
    expect(mail).toHaveClass('attn');
    expect(pinn).not.toHaveClass('attn');
    expect(within(pinn).getByText('Neu')).toBeInTheDocument();
    // Nach dem Öffnen der Ziel-App ist der Tipp weg; die Pinnwand ist nicht die Fokus-App (Browser) und leuchtet nicht.
    await user.click(mail);
    expect(screen.getByRole('button', { name: /^Pinnwand, neu/ })).not.toHaveClass('attn');
    expect(document.querySelectorAll('.desktop-icons .attn')).toHaveLength(0);
  });

  it('neue App am Smartphone: Rahmen bis zum Öffnen', async () => {
    const s = atNyx();
    const { user } = setup(<Phone />, { ...readAllBut(s), newApps: ['neon'] });
    const neon = screen.getByRole('button', { name: /^NEON/ });
    expect(neon).toHaveClass('attn');
    expect(neon).toHaveAccessibleName(/neu/);
    await user.click(neon);
    await user.click(screen.getByRole('button', { name: 'Startbildschirm' }));
    expect(screen.getByRole('button', { name: /^NEON/ })).not.toHaveClass('attn');
  });

  it('neuer Handbuch-Eintrag: Rahmen und „Neu“ bis zum Öffnen', async () => {
    const { user } = setup(<HandbookApp />, { ...afterHack(), newHandbook: ['osint'] });
    const entry = screen.getByRole('button', { name: /OSINT.*Neu/ });
    expect(entry).toHaveClass('attn');
    await user.click(entry);
    const opened = screen.getByRole('button', { name: /OSINT/ });
    expect(opened).not.toHaveClass('attn');
    expect(within(opened).queryByText('Neu')).toBeNull();
    expect(screen.getByRole('button', { name: /Passwörter/ })).not.toHaveClass('attn');
  });
});

describe('Neue Chat-Nachrichten (Gelesen-Zustand readUpTo, design.md D13)', () => {
  function Probe() {
    const { act } = useGame();
    return (
      <button
        onClick={() => {
          act({ type: 'collectClue', id: 'kruemel' });
          act({ type: 'attemptPassword', candidate: 'Krümel2014' });
        }}
      >
        zwei Nachrichten
      </button>
    );
  }

  it('markiert zwei neue Nyx-Nachrichten, nach Schließen und erneutem Öffnen nicht mehr', async () => {
    const s = readAllBut(missionStart({ effects: false }));
    const { user } = setup(
      <>
        <Desktop />
        <Probe />
      </>,
      s,
    );
    const before = s.messages.filter((m) => m.conv === 'nyx').length;
    await user.click(screen.getByRole('button', { name: 'zwei Nachrichten' }));
    await user.click(screen.getByRole('button', { name: /^NEON-Chat/ }));
    const chat = screen.getByRole('region', { name: 'NEON-Chat' });
    await waitFor(() => expect(chat.querySelectorAll('.bubble.them')).toHaveLength(before + 2), { timeout: 4000 });
    const bubbles = [...chat.querySelectorAll('.bubble.them')];
    expect(bubbles.slice(0, before).some((b) => b.classList.contains('attn'))).toBe(false);
    expect(bubbles.slice(before).every((b) => b.classList.contains('attn'))).toBe(true);
    expect(bubbles[before]).toHaveTextContent(/^Neu:/);
    await user.click(within(chat).getByRole('button', { name: 'NEON-Chat schließen' }));
    await user.click(screen.getByRole('button', { name: /^NEON-Chat/ }));
    const again = screen.getByRole('region', { name: 'NEON-Chat' });
    expect(again.querySelectorAll('.bubble.them')).toHaveLength(before + 2);
    expect(again.querySelectorAll('.bubble.attn')).toHaveLength(0);
  });

  it('nach dem Neuladen leuchtet schon Gelesenes nicht erneut', async () => {
    const { user } = setup(<Desktop />, readAllBut(missionStart({ effects: false })));
    await user.click(screen.getByRole('button', { name: /^NEON-Chat/ }));
    expect(screen.getByRole('region', { name: 'NEON-Chat' }).querySelectorAll('.bubble.attn')).toHaveLength(0);
  });

  it('nach „Code laden“ leuchtet schon Gelesenes nicht erneut', async () => {
    const code = await exportCode(readAllBut(missionStart({ effects: false })));
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Code laden' }));
    await user.click(screen.getByLabelText(/Export-Code/));
    await user.paste(code);
    await user.click(screen.getByRole('button', { name: 'Laden' }));
    await user.click(await screen.findByRole('button', { name: /^NEON-Chat/ }));
    const chat = screen.getByRole('region', { name: 'NEON-Chat' });
    expect(chat.querySelectorAll('.bubble.them').length).toBeGreaterThan(0);
    expect(chat.querySelectorAll('.bubble.attn')).toHaveLength(0);
  });
});

describe('Ansage neuer Apps (Announcer)', () => {
  function Probe() {
    const { emit, act } = useGame();
    return (
      <>
        <button onClick={() => emit('mail.action:auftrag')}>Auftrag</button>
        <button onClick={() => act({ type: 'dismissTip' })}>nichts Neues</button>
      </>
    );
  }

  it('zwei gleichzeitig freigeschaltete Apps ergeben genau eine Ansage, erneutes Rendern keine weitere', async () => {
    const { user, container } = setup(
      <>
        <Feedback />
        <Probe />
      </>,
      desktopStart(),
    );
    const region = container.querySelector('.toast-area')!;
    expect(region).toHaveAttribute('aria-live', 'polite');
    expect(region.querySelectorAll('.announce')).toHaveLength(0);
    await user.click(screen.getByRole('button', { name: 'Auftrag' }));
    expect(region.querySelectorAll('.announce')).toHaveLength(1);
    expect(region).toHaveTextContent('Neue Apps: Browser, NEON-Chat');
    const node = region.querySelector('.announce');
    await user.click(screen.getByRole('button', { name: 'nichts Neues' }));
    expect(region.querySelectorAll('.announce')).toHaveLength(1);
    expect(region.querySelector('.announce')).toBe(node);
    expect(region).toHaveTextContent('Neue Apps: Browser, NEON-Chat');
  });

  it('eine App: „Neue App: Pinnwand“', () => {
    expect(announceApps(['pinnwand'])).toBe('Neue App: Pinnwand');
  });

  it('beim Start eines Spiels werden vorhandene Apps nicht angesagt', () => {
    const { container } = setup(<Feedback />, desktopStart());
    expect(container.querySelectorAll('.announce')).toHaveLength(0);
  });
});

describe('Rangübersicht (progression)', () => {
  it('öffnet über „Rang: Spark“ alle fünf Ränge, Spark ist „Dein Rang“, ohne Druckmechanik', async () => {
    const { user } = setup(<Desktop />, { ...desktopStart(), rank: 1 });
    await user.click(screen.getByRole('button', { name: 'Rang: Spark – alle Ränge ansehen' }));
    const dialog = screen.getByRole('dialog', { name: 'Alle Ränge' });
    const list = within(dialog).getAllByRole('list')[0];
    const ranks = [...list.children] as HTMLElement[];
    expect(ranks.map((li) => li.querySelector('strong')?.textContent)).toEqual(['Signal', 'Spark', 'Glow', 'Flare', 'Neon']);
    const current = ranks.filter((li) => li.getAttribute('aria-current') === 'step');
    expect(current).toHaveLength(1);
    expect(current[0]).toHaveTextContent('Spark');
    expect(current[0]).toHaveTextContent('Dein Rang');
    expect(ranks[1]).toHaveTextContent('nach Mission 1');
    expect(ranks[1]).toHaveTextContent(/Terminal mit den Befehlen help, whoami und clear/);
    // Künftiger Rang: nur der Meilenstein, keine Werkzeuge.
    expect(ranks[2]).toHaveTextContent('nach Mission 2');
    expect(ranks[2].querySelector('ul')).toBeNull();
    expect(ranks[3]).toHaveTextContent('nach Mission 3');
    expect(ranks[4]).toHaveTextContent('nach Mission 4');
    expect(within(dialog).queryByRole('progressbar')).toBeNull();
    expect(dialog.querySelector('progress, meter')).toBeNull();
    expect(dialog).not.toHaveTextContent(/nur noch|%|Countdown|gesperrt/);
    expect(dialog).toHaveTextContent(/Ränge kommen mit der Geschichte, lass dir Zeit/);
    await user.click(within(dialog).getByRole('button', { name: 'Schließen' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Desktop und Fenster', () => {
  it('zeigt nur freigeschaltete Apps, „Neu“ verschwindet nach dem Öffnen', async () => {
    const { user } = setup(<Desktop />, desktopStart());
    const apps = screen.getByRole('list', { name: 'Apps' });
    expect(within(apps).getAllByRole('button').map((b) => b.textContent)).toEqual([
      expect.stringContaining('Mail'),
      expect.stringContaining('Handbuch'),
      // Lexikon (add-lexikon-verweise D3): abgeleitet aus dem Handbuch, nie „neu“.
      'Lexikon',
    ]);
    // Linien-Symbol statt Emoji (add-neon-optik): dekorativ, aus dem Symbolsatz.
    expect(within(apps).getByRole('button', { name: 'Lexikon' }).querySelector('svg[data-icon="lexikon"][aria-hidden="true"]')).not.toBeNull();
    expect(screen.getByRole('button', { name: /^Mail, neu/ })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    expect(within(apps).getByRole('button', { name: 'Mail' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /^Rang:/ })).toHaveTextContent('Signal');
  });

  it('holt Fenster per Fokus nach vorn und schließt sie per Tastatur', async () => {
    const { user } = setup(<Desktop />, desktopStart());
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    await user.click(screen.getByRole('button', { name: /^Handbuch/ }));
    const mail = screen.getByRole('region', { name: 'Mail' });
    const handbook = screen.getByRole('region', { name: 'Handbuch' });
    expect(handbook).toHaveClass('active');
    await user.click(within(screen.getByRole('navigation', { name: 'Offene Fenster' })).getByRole('button', { name: 'Mail' }));
    expect(mail).toHaveClass('active');
    within(mail).getByRole('button', { name: 'Mail schließen' }).focus();
    await user.keyboard('{Enter}');
    expect(screen.queryByRole('region', { name: 'Mail' })).not.toBeInTheDocument();
    within(handbook).getByRole('button', { name: 'Handbuch schließen' }).focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Handbuch' })).not.toBeInTheDocument();
  });
});

describe('Apps', () => {
  it('Mail: „Auftrag annehmen“ löst die Story aus', async () => {
    const { user } = setup(<MailApp />, desktopStart());
    expect(screen.getByText(/ERLAUBNIS/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Auftrag annehmen' }));
    expect(saved().apps).toContain('browser');
  });

  it('Browser: wechselt über Lesezeichen die Seite', async () => {
    const { user } = setup(<Browser allowed={['neon-home', 'neon-team']} initial="neon-home" />, atNyx());
    expect(screen.getByRole('heading', { name: 'Wir sind NEON.' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'NEON-Team' }));
    expect(screen.getByRole('table')).toHaveTextContent('NX-7-LUX');
  });

  it('Hinweise lassen sich per Maus und Tastatur sammeln, Duplikate werden erkannt', async () => {
    const { user } = setup(
      <>
        <PageView page="fotobox-mika" navigate={() => {}} />
        <Feedback />
      </>,
      missionStart(),
    );
    await user.click(screen.getByRole('button', { name: /Krümel – als Hinweis sammeln/ }));
    screen.getByRole('button', { name: /Pizza – als Hinweis sammeln/ }).focus();
    await user.keyboard('{Enter}');
    expect(saved().clues).toEqual(['kruemel', 'pizza']);
    await user.click(screen.getByRole('button', { name: /Krümel – gesammelt/ }));
    expect(saved().clues).toEqual(['kruemel', 'pizza']);
    expect(screen.getByText(/schon auf der Pinnwand/)).toBeInTheDocument();
  });

  it('Pinnwand: baut Krümel2014 nur mit der Tastatur', async () => {
    let s = missionStart();
    s = { ...s, clues: ['kruemel', 'einzug'] };
    const { user } = setup(<PinnwandApp />, s);
    screen.getByRole('button', { name: 'Hund: Krümel in den Baukasten' }).focus();
    await user.keyboard('{Enter}');
    await user.click(screen.getByLabelText(/ergänzen/));
    await user.keyboard('2014{Enter}');
    expect(screen.getByText('Krümel2014')).toBeInTheDocument();
    screen.getByRole('button', { name: 'Am Login ausprobieren' }).focus();
    await user.keyboard('{Enter}');
    expect(saved().flags).toContain('login.success');
  });

  it('Werkstatt: hat kein freies Passwort-Textfeld', () => {
    setup(<WerkstattApp />, afterHack());
    expect(screen.queryByRole('textbox')).not.toBeInTheDocument();
    expect(document.querySelector('input[type="password"], input[type="text"]')).toBeNull();
    expect(screen.getByText(/Gib nie dein echtes Passwort/)).toBeInTheDocument();
  });

  it('Handbuch: zählt Einträge und klappt im Stil root die Vertiefung auf', () => {
    setup(<HandbookApp />, { ...afterHack(), settings: { ...afterHack().settings, style: 'root' } });
    expect(screen.getByText(new RegExp(`4 von ${HANDBOOK.length} entdeckt`))).toBeInTheDocument();
    const details = document.querySelector('details');
    expect(details).toHaveAttribute('open');
  });

  it('Handbuch: Vertiefung im Stil admin zugeklappt', () => {
    setup(<HandbookApp />, desktopStart());
    expect(screen.getByText(new RegExp(`2 von ${HANDBOOK.length} entdeckt`))).toBeInTheDocument();
    expect(document.querySelector('details')).not.toHaveAttribute('open');
  });
});

describe('Terminal', () => {
  it('Historie per Pfeiltaste und Tab-Vervollständigung', async () => {
    const { user } = setup(<TerminalApp />, atTerminal());
    const input = screen.getByRole('textbox');
    await user.type(input, 'help{Enter}');
    await user.type(input, 'wh');
    await user.keyboard('{Tab}');
    expect(input).toHaveValue('whoami');
    await user.clear(input);
    await user.keyboard('{ArrowUp}');
    expect(input).toHaveValue('help');
  });

  it('schlägt bei Tippfehlern den richtigen Befehl vor', async () => {
    const { user } = setup(<TerminalApp />, atTerminal());
    await user.type(screen.getByRole('textbox'), 'whoamu{Enter}');
    expect(screen.getByText(/Meintest du „whoami“/)).toBeInTheDocument();
  });

  it('zeigt im Stil user anklickbare Befehle', async () => {
    const { user } = setup(<TerminalApp />, atTerminal({ style: 'user' }));
    await user.click(screen.getByRole('button', { name: 'whoami' }));
    expect(screen.getByRole('textbox')).toHaveValue('whoami');
    expect(screen.getByRole('textbox')).toHaveFocus();
    await user.keyboard('{Enter}');
    expect(saved().flags).toContain('terminal:whoami');
  });

  it('behält den Verlauf nach erneutem Öffnen und leert ihn mit clear', async () => {
    const { user, unmount } = setup(<TerminalApp />, atTerminal());
    await user.type(screen.getByRole('textbox'), 'whoamu{Enter}');
    unmount();
    const again = setup(<TerminalApp />, loadLocal()!);
    expect(screen.getByText(/Meintest du „whoami“/)).toBeInTheDocument();
    await again.user.type(screen.getByRole('textbox'), 'clear{Enter}');
    expect(screen.queryByText(/Meintest du/)).not.toBeInTheDocument();
  });

  it('zeigt im Stil admin keine Befehls-Knöpfe', () => {
    setup(<TerminalApp />, atTerminal());
    expect(screen.queryByRole('button', { name: 'whoami' })).not.toBeInTheDocument();
  });
});

describe('Hilfe', () => {
  it('zeigt drei Hinweise in Reihenfolge, der letzte ist die Lösung', async () => {
    const { user } = setup(<HintPanel />, missionStart());
    await user.click(screen.getByRole('button', { name: /Hilfe/ }));
    await user.click(screen.getByRole('button', { name: 'Tipp zeigen' }));
    await user.click(screen.getByRole('button', { name: 'Nächster Tipp' }));
    await user.click(screen.getByRole('button', { name: 'Lösung zeigen' }));
    const items = within(screen.getByRole('dialog', { name: 'Tipps' })).getAllByRole('listitem');
    expect(items).toHaveLength(3);
    expect(items[2]).toHaveTextContent(/^Lösung:/);
    expect(saved().puzzle?.level).toBe(3);
  });

  it('bietet im Stil user nach 60 Sekunden von sich aus Hilfe an, im Stil root nie', () => {
    vi.useFakeTimers();
    try {
      const now = Date.now();
      const user = missionStart({ style: 'user' });
      const { unmount } = render(
        <GameProvider initial={{ ...user, puzzle: { ...user.puzzle!, lastProgressAt: now } }}>
          <HintPanel />
        </GameProvider>,
      );
      expect(document.querySelector('.hint-offer')).toBeNull();
      rtlAct(() => vi.advanceTimersByTime(61_000));
      expect(document.querySelector('.hint-offer')).not.toBeNull();
      unmount();

      const root = missionStart({ style: 'root' });
      render(
        <GameProvider initial={{ ...root, puzzle: { ...root.puzzle!, lastProgressAt: Date.now() } }}>
          <HintPanel />
        </GameProvider>,
      );
      rtlAct(() => vi.advanceTimersByTime(600_000));
      expect(document.querySelector('.hint-offer')).toBeNull();
    } finally {
      vi.useRealTimers();
    }
  });
});

describe('Check und Datenschutz', () => {
  it('speichert die Antworten des Checks nicht', async () => {
    let s = afterHack();
    s = { ...s, overlay: 'check' };
    const { user } = setup(<Overlays />, s);
    const dialog = screen.getByRole('dialog');
    for (const group of within(dialog).getAllByRole('group')) {
      await user.click(within(group).getByRole('radio', { name: 'Ja' }));
    }
    await user.click(screen.getByRole('button', { name: 'Fertig' }));
    const raw = localStorage.getItem(STORAGE_KEY)!;
    expect(raw).not.toMatch(/"(ja|nein|yes|no)"/i);
    expect(JSON.parse(raw).overlay).not.toBe('check');
  });

  it('der Hackername akzeptiert nur 3–16 erlaubte Zeichen', async () => {
    const s = { ...phoneStart(), overlay: 'name' as const };
    const { user } = setup(<Overlays />, s);
    const input = screen.getByLabelText(/Hackername/);
    await user.type(input, 'ab{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('3–16');
    await user.clear(input);
    await user.type(input, 'Nova-Fuchs{Enter}');
    expect(saved().name).toBe('Nova-Fuchs');
  });
});

describe('root-Challenge', () => {
  it('ist im Stil root aufgeklappt, lösbar und blockiert die Mission nicht', async () => {
    const s = afterHack({ style: 'root' });
    const { user } = setup(<WerkstattApp />, s);
    const challenge = document.querySelector('details.root-challenge')!;
    expect(challenge).toHaveAttribute('open');
    const selects = within(challenge as HTMLElement).getAllByRole('combobox');
    // Reihenfolge wie angezeigt: 1234, Krümel2014, Passphrase
    await user.selectOptions(selects[0], '4');
    await user.selectOptions(selects[1], '6');
    await user.selectOptions(selects[2], '13');
    await user.click(within(challenge as HTMLElement).getByRole('button', { name: 'Prüfen' }));
    expect(screen.getByText(/root-Challenge geschafft/)).toBeInTheDocument();
    expect(saved().flags).toContain('challenge.root.done');
    expect(saved().beat).toBe(s.beat);
  });

  it('ist im Stil admin zugeklappt', () => {
    setup(<WerkstattApp />, afterHack());
    expect(document.querySelector('details.root-challenge')).not.toHaveAttribute('open');
  });
});

describe('Hack-Effekt', () => {
  it('zeigt den Glitch nur mit eingeschalteten Effekten, der Text bleibt gleich', () => {
    const base = { ...missionStart(), overlay: 'hack' as const };
    const { unmount } = setup(<Overlays />, base);
    expect(screen.getByText('ZUGANG ERHALTEN')).toHaveClass('glitch');
    unmount();
    setup(<Overlays />, { ...base, settings: { ...base.settings, effects: false } });
    expect(screen.getByText('ZUGANG ERHALTEN')).not.toHaveClass('glitch');
    expect(screen.getByRole('button', { name: 'Weiter' })).toBeInTheDocument();
  });
});

describe('Fokus und Tastatur', () => {
  it('Neues-Spiel-Dialog startet auf „Abbrechen“ und sperrt den Hintergrund', async () => {
    saveLocal(desktopStart());
    const user = userEvent.setup();
    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);
    try {
      render(
        <GameProvider>
          <App />
        </GameProvider>,
        { container: root },
      );
      const trigger = screen.getByRole('button', { name: 'Neues Spiel' });
      await user.click(trigger);
      const dialog = screen.getByRole('dialog');
      expect(within(dialog).getByRole('button', { name: 'Abbrechen' })).toHaveFocus();
      expect(root).toHaveAttribute('inert');
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
      await user.tab();
      await user.tab();
      expect(dialog).toContainElement(document.activeElement as HTMLElement);
      await user.keyboard('{Escape}');
      expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
      expect(root).not.toHaveAttribute('inert');
      expect(trigger).toHaveFocus();
    } finally {
      root.remove();
    }
  });

  it('Fenster: Fokus wandert beim Öffnen hinein, Titel ist h2, Schließen gibt den Fokus ans Symbol zurück', async () => {
    const { user } = setup(<Desktop />, desktopStart());
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    const win = screen.getByRole('region', { name: 'Mail' });
    expect(win).toContainElement(document.activeElement as HTMLElement);
    expect(within(win).getByRole('heading', { level: 2, name: 'Mail' })).toBeInTheDocument();
    await user.click(within(win).getByRole('button', { name: 'Mail schließen' }));
    expect(screen.getByRole('button', { name: 'Mail' })).toHaveFocus();
  });

  it('Fenster: Verschwindet das fokussierte Element, landet der Fokus im Fenster statt auf body', async () => {
    const { user } = setup(<Desktop />, desktopStart());
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    const win = screen.getByRole('region', { name: 'Mail' });
    const btn = within(win).getByRole('button', { name: /Auftrag annehmen/ });
    btn.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(win).toContainElement(document.activeElement as HTMLElement));
    expect(document.activeElement).not.toBe(document.body);
  });

  it('Hilfe-Panel schließt mit Escape und gibt den Fokus an den Hilfe-Knopf', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={missionStart()}>
        <HintPanel />
      </GameProvider>,
    );
    const btn = screen.getByRole('button', { name: /Hilfe/ });
    await user.click(btn);
    expect(screen.getByRole('dialog', { name: 'Tipps' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Tipps' })).not.toBeInTheDocument();
    expect(btn).toHaveFocus();
  });

  it('Mausklick ins Fenster verändert den Fokus nicht (nur Taskleiste/Öffnen holen den Fokus hinein)', async () => {
    const { user } = setup(<Desktop />, desktopStart());
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    await user.click(screen.getByRole('button', { name: /^Handbuch/ }));
    const mail = screen.getByRole('region', { name: 'Mail' });
    const outside = document.createElement('button');
    document.body.appendChild(outside);
    outside.focus();
    await user.pointer({ keys: '[MouseLeft>]', target: within(mail).getByRole('heading', { name: 'Mail' }) });
    expect(mail).toHaveClass('active');
    expect(mail.contains(document.activeElement) && document.activeElement?.tagName === 'BUTTON' && document.activeElement !== outside).toBe(false);
    outside.remove();
  });

  it('Modal: nur das oberste von zwei Dialogen ist bedienbar, Unmount entfernt inert', () => {
    const root = document.createElement('div');
    root.id = 'root';
    document.body.appendChild(root);
    const ui = (n: number) => (
      <>
        <Modal title="Eins"><button>a</button></Modal>
        {n > 1 && <Modal title="Zwei"><button>b</button></Modal>}
      </>
    );
    const { rerender, unmount } = render(ui(1), { container: root });
    expect(root).toHaveAttribute('inert');
    rerender(ui(2));
    const [first, second] = Array.from(document.querySelectorAll('.modal-backdrop'));
    expect(first).toHaveAttribute('inert');
    expect(second).not.toHaveAttribute('inert');
    rerender(ui(1));
    expect(document.querySelector('.modal-backdrop')).not.toHaveAttribute('inert');
    unmount();
    expect(root).not.toHaveAttribute('inert');
    root.remove();
  });

  it('Terminal: Escape leert die Eingabe, das Fenster und der Verlauf bleiben', async () => {
    const { user } = setup(<Desktop />, atTerminal());
    await user.click(screen.getByRole('button', { name: /^Terminal/ }));
    const input = screen.getByRole('textbox');
    await user.type(input, 'help{Enter}whoamu');
    await user.keyboard('{Escape}');
    expect(input).toHaveValue('');
    expect(screen.getByRole('region', { name: 'Terminal' })).toBeInTheDocument();
    expect(screen.getByRole('log')).toHaveTextContent('help');
  });

  it('Escape in einem anderen Eingabefeld schließt das Fenster nicht', async () => {
    const { user } = setup(<Desktop />, afterHack());
    await user.click(screen.getByRole('button', { name: /^Pinnwand/ }));
    const field = screen.getByLabelText(/Zahl\/Zeichen/);
    await user.click(field);
    await user.keyboard('{Escape}');
    expect(screen.getByRole('region', { name: 'Pinnwand' })).toBeInTheDocument();
  });

  it('Hilfe-Panel: „Tipps schließen“ per Klick gibt den Fokus an den Hilfe-Knopf', async () => {
    const user = userEvent.setup();
    render(
      <GameProvider initial={missionStart()}>
        <HintPanel />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: /Hilfe/ }));
    await user.click(screen.getByRole('button', { name: 'Tipps schließen' }));
    expect(screen.getByRole('button', { name: /Hilfe/ })).toHaveFocus();
  });
});

describe('Abschluss von Mission 1 (ein Overlay)', () => {
  it('zeigt Rang, Freischaltungen, Export-Code und Pause in einem Fenster', async () => {
    setup(<Overlays />, atAbschluss());
    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText(/Mission 1 geschafft/)).toBeInTheDocument();
    expect(within(dialog).getByText('Spark')).toBeInTheDocument();
    expect(within(dialog).getByText(/Das Terminal mit den Befehlen/)).toBeInTheDocument();
    expect(within(dialog).getByText(/Spielstand sichern/)).toBeInTheDocument();
    expect(within(dialog).getByText(/keinen Countdown/)).toBeInTheDocument();
    expect(within(dialog).queryByText(/Countdown bis/)).toBeNull();
    await userEvent.click(within(dialog).getByRole('button', { name: 'Zum Laptop zurück' }));
    expect(screen.queryByRole('dialog')).toBeNull();
  });
});

describe('Stilwechsel admin → user', () => {
  const festgefahren = (flags: string[] = []): GameState => {
    const s = missionStart({ style: 'admin' });
    return { ...s, flags: [...s.flags, ...flags], puzzle: { ...s.puzzle!, totalFails: 5, fails: 0, lastProgressAt: Date.now() } };
  };

  it('bietet nach 5 Fehlversuchen an und wechselt auf Wunsch zu user', async () => {
    const { user } = setup(<HintPanel />, festgefahren());
    expect(await screen.findByText(/Vorliebe, keine Prüfung/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /zu „user“ wechseln/ }));
    expect(saved().settings.style).toBe('user');
    expect(screen.queryByText(/Vorliebe, keine Prüfung/)).toBeNull();
  });

  it('lässt sich ablehnen, ohne den Stil zu ändern', async () => {
    const { user } = setup(<HintPanel />, festgefahren());
    await screen.findByText(/Vorliebe, keine Prüfung/);
    await user.click(screen.getByRole('button', { name: 'Nein, ich bleib dran' }));
    expect(screen.queryByText(/Vorliebe, keine Prüfung/)).toBeNull();
  });

  it('zeigt das Angebot nach drei Hinweisen auch im offenen Panel und behält es bis zur Antwort', async () => {
    const s = missionStart({ style: 'admin' });
    const { user } = setup(<HintPanel />, { ...s, puzzle: { ...s.puzzle!, lastProgressAt: Date.now() } });
    await user.click(screen.getByRole('button', { name: /Hilfe/ }));
    await user.click(screen.getByRole('button', { name: 'Tipp zeigen' }));
    await user.click(screen.getByRole('button', { name: 'Nächster Tipp' }));
    await user.click(screen.getByRole('button', { name: 'Lösung zeigen' }));
    expect(await screen.findByText(/Vorliebe, keine Prüfung/)).toBeInTheDocument();
    // Panel schließen und wieder öffnen beantwortet das Angebot nicht.
    await user.click(screen.getByRole('button', { name: /Hilfe/ }));
    expect(screen.getByText(/Vorliebe, keine Prüfung/)).toBeInTheDocument();
    expect(saved().flags).not.toContain('style.suggested:admin');
    await user.click(screen.getByRole('button', { name: 'Nein, ich bleib dran' }));
    expect(screen.queryByText(/Vorliebe, keine Prüfung/)).toBeNull();
    expect(saved().flags).toContain('style.suggested:admin');
  });

  it('wertet Escape als Absage und fragt danach nicht mehr', async () => {
    const { user } = setup(<HintPanel />, festgefahren());
    await screen.findByText(/Vorliebe, keine Prüfung/);
    await user.tab();
    await user.keyboard('{Escape}');
    expect(screen.queryByText(/Vorliebe, keine Prüfung/)).toBeNull();
    expect(saved().flags).toContain('style.suggested:admin');
  });

  it('bietet nicht erneut an, wenn es schon gemacht wurde', async () => {
    setup(<HintPanel />, festgefahren(['style.suggested:admin']));
    await new Promise((r) => setTimeout(r, 1200));
    expect(screen.queryByText(/Vorliebe, keine Prüfung/)).toBeNull();
  });
});

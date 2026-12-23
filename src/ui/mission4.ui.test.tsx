import { act as rtlAct, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in theme.test.ts)
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import type { GameState, Settings } from '../engine/types';
import { KryptolaborApp, DEMO_SENTENCES, WHEEL } from './apps/Kryptolabor';
import { TerminalApp } from './apps/Terminal';
import { MailApp } from './apps/Mail';
import { KistePostApp } from './apps/KistePost';
import { DateienApp } from './apps/Dateien';
import { ChatApp } from './apps/Chat';
import { PageView } from './apps/pages';
import { HintPanel } from './HintPanel';
import { Desktop } from './Desktop';
import { Overlays } from './Overlays';
import { tipPlacement } from './Feedback';
import { RankOverview } from './RankOverview';
import { BACKUP_KEY, NOTE_CHECKSUM, SECRET_MASK } from '../content/de/uebergabe';
import { practiceChecksum } from '../logic/crypto';
import { restoreState } from '../engine/persistence';
import { SAVE_V8_SCAN } from '../engine/fixtures/saveV8';
import { beat4, directM4, M4_INPUT, M4_STEPS, m4Reducer, term4 } from '../test/m4';

/** CSS von der Platte: Vitest liefert importiertes CSS leer aus (Review Kann 10, kein leeres `if (css)`). */
const css: string = readFileSync('src/ui/styles.css', 'utf8');
const withStyle = (s: GameState, settings: Partial<Settings>): GameState => ({ ...s, settings: { ...s.settings, ...settings } });
const accepted = (settings: Partial<Settings> = {}) => M4_STEPS.accept(directM4({ effects: false, ...settings }));
const atHash = (settings: Partial<Settings> = {}) => M4_STEPS.notiz(accepted(settings));
const atPostfach = (settings: Partial<Settings> = {}) => M4_STEPS.hash(atHash(settings));
const atGrenze = (settings: Partial<Settings> = {}) => M4_STEPS.phishing(atPostfach(settings));
const atKey = (settings: Partial<Settings> = {}) => M4_STEPS.grenze(atGrenze(settings), 'b');
const atBericht = (settings: Partial<Settings> = {}) => M4_STEPS.decrypt(M4_STEPS.key(atKey(settings)));
const frame = () => rtlAct(() => new Promise((r) => requestAnimationFrame(() => r(null))));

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
const tabs = () => screen.getAllByRole('tab').map((t) => t.textContent);
/** Markieren mit Grund: Frage öffnen, Umschalter wählen, bestätigen. */
async function markAs(user: ReturnType<typeof userEvent.setup>, ...signs: string[]) {
  await user.click(screen.getByRole('button', { name: 'Als Phishing markieren' }));
  for (const s of signs) await user.click(screen.getByRole('button', { name: s }));
  await user.click(screen.getByRole('button', { name: 'Als Phishing markieren' }));
}
const live = () => screen.getByRole('status', { name: 'Ergebnis' });
const output = () => screen.getByRole('region', { name: 'Ausgabe' });

describe('5.1 Kryptolabor: Reiter nach Freischaltung', () => {
  it('Beat 1: Caesar und Häufigkeit; Beat 3: Prüfsumme; Beat 6: Schlüssel; nie gesperrte Platzhalter', () => {
    const a = setup(<KryptolaborApp />, accepted());
    expect(tabs()).toEqual(['Caesar-Rad', 'Häufigkeit']);
    a.unmount();
    const b = setup(<KryptolaborApp />, atHash());
    expect(tabs()).toEqual(['Caesar-Rad', 'Häufigkeit', 'Prüfsumme']);
    b.unmount();
    setup(<KryptolaborApp />, atKey());
    expect(tabs()).toEqual(['Caesar-Rad', 'Häufigkeit', 'Prüfsumme', 'Schlüssel']);
  });

  it('vor dem Auftrag: kein Fenster-Inhalt mit Werkzeugen', () => {
    setup(<KryptolaborApp />, directM4());
    expect(screen.queryAllByRole('tab')).toEqual([]);
  });

  it('Tastatur: Pfeiltasten, Pos1, Ende und Roving-Tabindex', async () => {
    const { user } = setup(<KryptolaborApp />, atKey());
    const all = screen.getAllByRole('tab');
    expect(all.map((t) => t.tabIndex)).toEqual([0, -1, -1, -1]);
    all[0].focus();
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Häufigkeit' }));
    expect(screen.getByRole('tab', { name: 'Häufigkeit' })).toHaveAttribute('aria-selected', 'true');
    await user.keyboard('{End}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Schlüssel' }));
    await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Caesar-Rad' }));
    await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Schlüssel' }));
    await user.keyboard('{Home}');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Caesar-Rad' }));
    expect(screen.getByRole('tabpanel')).toHaveAttribute('aria-labelledby', screen.getByRole('tab', { name: 'Caesar-Rad' }).id);
  });
});

describe('5.2 Caesar-Rad und Häufigkeit', () => {
  it('Drehfeld 0–25 mit Pfeiltasten, Pos1 und Ende; Rad aria-hidden; Text „A wird zu H“', async () => {
    const { user } = setup(<KryptolaborApp />, accepted());
    const spin = screen.getByRole('spinbutton', { name: 'Verschiebung' });
    expect(spin).toHaveAttribute('aria-valuenow', '0');
    spin.focus();
    await user.keyboard('{End}');
    expect(spin).toHaveAttribute('aria-valuenow', '25');
    await user.keyboard('{ArrowUp}');
    expect(spin).toHaveAttribute('aria-valuenow', '0');
    await user.keyboard('{Home}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(spin).toHaveAttribute('aria-valuenow', '7');
    expect(screen.getByText('A wird zu H')).toBeInTheDocument();
    // Befund B1: Hülle und SVG verborgen, kein Ring-Buchstabe im Zugänglichkeitsbaum.
    expect(document.querySelector('.krypto-wheel')).toHaveAttribute('aria-hidden', 'true');
    expect(document.querySelector('.krypto-wheel svg')).toHaveAttribute('aria-hidden', 'true');
    expect(screen.queryAllByText(/^[A-Z]$/).filter((el) => !el.closest('[aria-hidden="true"]'))).toEqual([]);
  });

  it('Labor und Terminal liefern dieselben Ereignisse; der Befehl wird angezeigt', async () => {
    const viaTerminal = term4(accepted(), 'caesar 7 ~/Uebergabe/notiz-technik-ag.txt');
    const { user } = setup(<KryptolaborApp />, accepted());
    const spin = screen.getByRole('spinbutton', { name: 'Verschiebung' });
    spin.focus();
    await user.keyboard('{ArrowUp}'.repeat(7));
    await user.click(screen.getByRole('button', { name: 'Anwenden' }));
    expect(screen.getByText('caesar 7 ~/Uebergabe/notiz-technik-ag.txt')).toBeInTheDocument();
    expect(current!.flags).toEqual(viaTerminal.flags);
    expect(output()).toHaveTextContent('HALLO NACHFOLGER:INNEN!');
    expect(live()).toHaveTextContent(/^Verschiebung 7: Der Text ist lesbar\.$/);
    // Die Prüfsumme ist im Labor sammelbar wie im Terminal.
    await user.click(screen.getByRole('button', { name: new RegExp(NOTE_CHECKSUM) }));
    expect(current!.clues).toContain('pruefsumme-notiz');
  });

  it('„Alle durchprobieren“ schickt caesar alle; ohne Fehlversuch', async () => {
    const { user } = setup(<KryptolaborApp />, accepted());
    await user.click(screen.getByRole('button', { name: 'Alle durchprobieren' }));
    expect(screen.getByText('caesar alle ~/Uebergabe/notiz-technik-ag.txt')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Eins mehr' }));
    await user.click(screen.getByRole('button', { name: 'Anwenden' }));
    expect(live()).toHaveTextContent(/^Verschiebung 1: noch Zeichensalat\.$/);
    expect(current!.puzzle?.fails).toBe(0);
  });

  it.each(['user', 'admin', 'root'] as const)('Stil %s: Geheimtext und (außer root) die Zeile mit der aktuellen Verschiebung, Buchstabe unter Buchstabe', async (style) => {
    const { user } = setup(<KryptolaborApp />, accepted({ style }));
    expect(screen.getByText('Geheimtext: OHSSV UHJOMVSNLY:PUULU!')).toBeInTheDocument();
    screen.getByRole('spinbutton', { name: 'Verschiebung' }).focus();
    await user.keyboard('{ArrowUp}'.repeat(7));
    const cells = [...document.querySelectorAll('.krypto-cell')];
    expect(document.querySelector('.krypto-words')!.closest('[aria-hidden="true"]')).not.toBeNull();
    if (style === 'root') {
      expect(cells[0].textContent).toBe('O');
      expect(screen.queryByText(/zurückgeschoben/)).toBeNull();
    } else {
      expect(cells.slice(0, 6).map((c) => c.textContent)).toEqual(['OH', 'HA', 'SL', 'SL', 'VO', 'UN']);
      expect(screen.getByText('Um 7 zurückgeschoben: HALLO NACHFOLGER:INNEN!')).toBeInTheDocument();
    }
    expect(screen.getByRole('button', { name: 'Alle durchprobieren' })).toBeEnabled();
  });

  it('Rad ziehen: gegen den Uhrzeigersinn weiter, rastet ein, über A hinaus zurück; ein zweiter Finger stört nicht', () => {
    setup(<KryptolaborApp />, accepted());
    const svg = document.querySelector<SVGSVGElement>('.krypto-wheel svg')!;
    svg.getBoundingClientRect = () => ({ left: 0, top: 0, width: 200, height: 200, right: 200, bottom: 200, x: 0, y: 0, toJSON: () => ({}) });
    const at = (steps: number) => {
      const a = ((-90 - steps * (360 / 26)) * Math.PI) / 180;
      return { clientX: 100 + 60 * Math.cos(a), clientY: 100 + 60 * Math.sin(a), pointerId: 1, button: 0 };
    };
    const spin = screen.getByRole('spinbutton', { name: 'Verschiebung' });
    fireEvent.pointerMove(svg, at(5));
    expect(spin).toHaveAttribute('aria-valuenow', '0');
    fireEvent.pointerDown(svg, at(0));
    for (const n of [2, 4, 6, 7.3]) fireEvent.pointerMove(svg, at(n));
    expect(spin).toHaveAttribute('aria-valuenow', '7');
    fireEvent.pointerMove(svg, { ...at(12), pointerId: 2 });
    expect(spin).toHaveAttribute('aria-valuenow', '7');
    fireEvent.pointerUp(svg, at(7.3));
    // Eingerastet: H steht genau über der Mitte, unter dem A.
    const h = [...svg.querySelectorAll('.wheel-cipher')].find((t) => t.textContent === 'H')!;
    expect(Number(h.getAttribute('x'))).toBeCloseTo(100, 5);
    fireEvent.pointerDown(svg, at(0));
    for (const n of [-4, -8]) fireEvent.pointerMove(svg, at(n));
    fireEvent.pointerUp(svg, at(-8));
    expect(spin).toHaveAttribute('aria-valuenow', '25');
  });

  it('nach „Anwenden“: ganzer Text sofort im Baum, eingeblendet wird nur per CSS unter 1,5 s, jedes Mal neu', async () => {
    const { user } = setup(<KryptolaborApp />, accepted());
    screen.getByRole('spinbutton', { name: 'Verschiebung' }).focus();
    await user.keyboard('{ArrowUp}'.repeat(7));
    await user.click(screen.getByRole('button', { name: 'Anwenden' }));
    const lines = [...document.querySelectorAll('.krypto-reveal')];
    expect(lines).toHaveLength(5);
    expect(lines[4]).toHaveTextContent('EURE TECHNIK-AG');
    await user.click(screen.getByRole('button', { name: 'Anwenden' }));
    expect(document.contains(lines[0])).toBe(false);
    const run = Number(/\.krypto-reveal \{ animation: krypto-reveal ([\d.]+)s/.exec(css)![1]);
    const delays = [...css.matchAll(/\.krypto-reveal:nth-of-type\([^)]*\) \{ animation-delay: ([\d.]+)s/g)].map((m) => Number(m[1]));
    expect(run + Math.max(...delays)).toBeLessThan(1.5);
  });

  it('Häufigkeit: Balken aria-hidden und gleichwertige Tabelle', async () => {
    const { user } = setup(<KryptolaborApp />, accepted());
    await user.click(screen.getByRole('tab', { name: 'Häufigkeit' }));
    await user.click(screen.getByRole('button', { name: 'Buchstaben zählen' }));
    const table = screen.getByRole('table', { name: 'Häufigste Buchstaben' });
    const rows = within(table).getAllByRole('row');
    expect(rows).toHaveLength(7);
    expect(within(rows[1]).getAllByRole('cell').map((c) => c.textContent)).toEqual(['L', '25']);
    expect(document.querySelector('.krypto-bars')).toHaveAttribute('aria-hidden', 'true');
    expect(live()).toHaveTextContent(/^Häufigster Buchstabe: L\.$/);
    expect(current!.flags).toContain('freq.shown:notiz');
  });
});

describe('5.3 Prüfsumme', () => {
  it('Wertfeld mit Muster und höchstens 9 Zeichen; „Von der Pinnwand übernehmen“ erst mit der Karte', async () => {
    const without = setup(<KryptolaborApp />, atHash());
    await without.user.click(screen.getByRole('tab', { name: 'Prüfsumme' }));
    expect(screen.queryByRole('button', { name: 'Von der Pinnwand übernehmen' })).toBeNull();
    const field = screen.getByRole('textbox', { name: /Erwarteter Wert/ });
    expect(field).toHaveAttribute('maxLength', '9');
    expect(field).toHaveAttribute('pattern', '[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}');
    await without.user.type(field, 'xyz4b7d');
    expect(field).toHaveValue('4B7D');
    without.unmount();

    const s = m4Reducer(atHash(), { type: 'collectClue', id: 'pruefsumme-notiz', now: 1 });
    const { user } = setup(<KryptolaborApp />, s);
    await user.click(screen.getByRole('tab', { name: 'Prüfsumme' }));
    await user.click(screen.getByRole('button', { name: 'Von der Pinnwand übernehmen' }));
    expect(screen.getByRole('textbox', { name: /Erwarteter Wert/ })).toHaveValue(NOTE_CHECKSUM);
    await user.click(screen.getByRole('button', { name: 'Prüfen' }));
    expect(current!.crypto?.verified).toEqual(['backup']);
    expect(live()).toHaveTextContent('Stimmt überein.');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Datei' }), 'backup-neu');
    await user.click(screen.getByRole('button', { name: 'Prüfen' }));
    expect(live()).toHaveTextContent('Stimmt nicht überein.');
    expect(current!.flags).toContain('hash.diff:backup-neu');
  });

  it('Vorführung „Ein Buchstabe ändert alles“: nur Knöpfe, mindestens vier andere Stellen', async () => {
    const { user } = setup(<KryptolaborApp />, atHash());
    await user.click(screen.getByRole('tab', { name: 'Prüfsumme' }));
    const group = screen.getByRole('group', { name: 'Sätze für die Vorführung' });
    expect(within(group).getAllByRole('button')).toHaveLength(3);
    expect(screen.getByText(`Prüfsumme: ${practiceChecksum(DEMO_SENTENCES[0])}`)).toBeInTheDocument();
    await user.click(within(group).getByRole('button', { name: DEMO_SENTENCES[1] }));
    const n = Number(screen.getByText(/von 8 Stellen sind anders/).textContent!.match(/\d+/)![0]);
    expect(n).toBeGreaterThanOrEqual(4);
    expect(current!.flags.filter((f) => f.startsWith('hash.'))).toEqual([]);
  });

  it('im ganzen Labor gibt es kein Freitextfeld außer dem Wertfeld', async () => {
    const s = m4Reducer(atKey(), { type: 'collectClue', id: 'pruefsumme-notiz', now: 1 });
    const { user } = setup(<KryptolaborApp />, s);
    const fields: string[] = [];
    for (const name of ['Caesar-Rad', 'Häufigkeit', 'Prüfsumme', 'Schlüssel']) {
      await user.click(screen.getByRole('tab', { name }));
      for (const el of document.querySelectorAll('input, textarea, [contenteditable="true"]')) fields.push(`${name}:${el.getAttribute('maxlength') ?? 'frei'}`);
    }
    expect(fields).toEqual(['Prüfsumme:9']);
  });
});

describe('5.4 Schlüssel', () => {
  it('Gegenüberstellung als Text; Einsetzen erst mit der Karte; Anzeige •••', async () => {
    const without = setup(<KryptolaborApp />, atKey());
    await without.user.click(screen.getByRole('tab', { name: 'Schlüssel' }));
    expect(screen.getByText(/340 Sextillionen/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Schlüssel von der Pinnwand einsetzen' })).toBeNull();
    without.unmount();
    const { user } = setup(<KryptolaborApp />, M4_STEPS.key(atKey()));
    await user.click(screen.getByRole('tab', { name: 'Schlüssel' }));
    expect(screen.getByText(`Schlüssel: ${SECRET_MASK}`)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Schlüssel von der Pinnwand einsetzen' }));
    expect(screen.getByText(`entschluessele ~/Uebergabe/webseite-backup.kiste ${SECRET_MASK}`)).toBeInTheDocument();
    expect(current!.crypto?.decrypted).toEqual(['backup']);
    expect(output()).toHaveTextContent('fotos/ (12 Bilder)');
    expect(document.body.textContent).not.toContain(BACKUP_KEY);
    expect(current!.overlay).toBeNull();
  });

  it.each([true, false])('Hack-Effekt mit Effekten %s: Leuchtschrift (höchstens drei Pulse) nur mit Effekten', async (effects) => {
    const { user } = setup(<KryptolaborApp />, withStyle(M4_STEPS.key(atKey()), { effects }));
    await user.click(screen.getByRole('tab', { name: 'Schlüssel' }));
    await user.click(screen.getByRole('button', { name: 'Schlüssel von der Pinnwand einsetzen' }));
    const banner = within(output()).getByText('ENTSCHLÜSSELT');
    expect(banner.classList.contains('glow3')).toBe(effects);
    expect(live()).toHaveTextContent('ENTSCHLÜSSELT');
    // Das Schloss ist schmückend, einmal da und im gezeichneten Zustand schon offen (ohne Effekte ruht die Animation).
    expect(output().querySelectorAll('svg.lock-art[aria-hidden="true"]')).toHaveLength(1);
    expect(css).toMatch(/\.lock-shackle \{ transform: translateY\(-6px\) rotate\(-20deg\);[^}]*animation: lock-open 1s ease-in-out 0\.3s backwards; \}/);
  });

  it('CSS: drei Pulse, ruht ohne Effekte und bei prefers-reduced-motion', () => {
    expect(css.length).toBeGreaterThan(1000);
    expect(css).toMatch(/\.glow3 \{ animation: glow [\d.]+s ease-in-out 3; \}/);
    expect(css).toMatch(/\.no-effects \.glow3 \{ animation: none; \}/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{\s*\*, \*::before, \*::after \{ animation: none !important;/);
  });

  it('Terminal: „ENTSCHLÜSSELT“ als Leuchtschrift nur mit Effekten', () => {
    const on = setup(<TerminalApp />, withStyle(term4(M4_STEPS.key(atKey()), M4_INPUT.decrypt), { effects: true }));
    const banner = screen.getByText('ENTSCHLÜSSELT');
    expect(banner.classList.contains('glow3')).toBe(true);
    expect(banner.classList.contains('glow')).toBe(false);
    on.unmount();
    setup(<TerminalApp />, term4(M4_STEPS.key(atKey()), M4_INPUT.decrypt));
    expect(screen.getByText('ENTSCHLÜSSELT').tagName).toBe('STRONG');
  });
});

describe('5.5 Live-Region und Ausgabe', () => {
  it('Live-Region nur ein Satz; spätere Terminal-Eingabe erscheint nicht unter der Labor-Aktion', async () => {
    const { user } = setup(
      <>
        <KryptolaborApp />
        <TerminalApp />
      </>,
      atHash(),
    );
    await user.click(screen.getByRole('tab', { name: 'Prüfsumme' }));
    await user.click(screen.getByRole('button', { name: 'Nur Prüfsumme zeigen' }));
    expect(live()).toHaveTextContent(`Prüfsumme: ${NOTE_CHECKSUM}.`);
    expect(live().textContent!.split(/(?<=[.!?“])\s/).filter(Boolean)).toHaveLength(1);
    expect(output()).toHaveTextContent(`webseite-backup.kiste: ${NOTE_CHECKSUM}`);
    await user.type(screen.getByRole('textbox', { name: /kiste-pc/ }), 'haeufigkeit Uebergabe/notiz-technik-ag.txt{Enter}');
    expect(output()).not.toHaveTextContent('Häufigste Buchstaben');
    expect(output()).toHaveTextContent(NOTE_CHECKSUM);
  });
});

describe('5.6 Postfach der Kiste: App auf dem kiste-pc', () => {
  const farApps = () => within(screen.getByRole('list', { name: 'Apps auf kiste-pc' })).getAllByRole('button').map((b) => b.dataset.appIcon);

  it('erst mit m4.postfach und nur im Fenster „Fernwartung“; die eigene Mail zeigt nur eigene Post', () => {
    const a = setup(<Desktop />, atHash());
    expect(farApps()).not.toContain('postfach');
    a.unmount();
    const b = setup(<Desktop />, atPostfach());
    expect(farApps()).toContain('postfach');
    expect(within(screen.getByRole('list', { name: 'Apps' })).queryByRole('button', { name: /Postfach/ })).toBeNull();
    b.unmount();
    setup(<MailApp />, atPostfach());
    expect(tabs()).toEqual(['Mein Postfach', 'Gesendet']);
  });

  it('nach dem Trennen ist es nicht mehr erreichbar, bis man wieder angemeldet ist', async () => {
    const { user } = setup(<Desktop />, atPostfach());
    await user.click(screen.getByRole('button', { name: 'Postfach der Kiste' }));
    expect(screen.getByRole('region', { name: 'Postfach der Kiste – auf kiste-pc' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Verbindung trennen' }));
    expect(screen.queryByRole('list', { name: 'Mails im Postfach der Kiste' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Fernwartung' }));
    expect(screen.getByText('Keine Verbindung')).toBeInTheDocument();
  });

  it('volle Adresse, Linkziel als Text, gesperrter Link und Anhang, kein Antworten oder Löschen', async () => {
    const { user } = setup(<KistePostApp />, atPostfach());
    const list = screen.getByRole('list', { name: 'Mails im Postfach der Kiste' });
    expect(within(list).getAllByRole('button')).toHaveLength(6);
    await user.click(within(list).getByRole('button', { name: /Webspeicher/ }));
    expect(screen.getByText(/^Von: .+ <.+@.+\.(example|test)>$/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Linkziel zeigen' }));
    expect(screen.getByText(/^Das Linkziel ist: /)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /Öffnen/ }));
    expect(screen.getByRole('status', { name: 'Meldung' })).toHaveTextContent('Gesperrt');
    expect(current!.flags).toContain('mail.blocked');
    expect(current!.puzzle?.fails).toBe(0);
    expect(screen.queryByRole('button', { name: /Antworten|Löschen|Weiterleiten/ })).toBeNull();
  });

  it('Tastatur: Mail öffnen, Linkziel zeigen, markieren; Fokus bleibt, Escape gibt ihn an die Liste zurück', async () => {
    const { user } = setup(<KistePostApp />, atPostfach());
    const item = () => within(screen.getByRole('list', { name: 'Mails im Postfach der Kiste' })).getByRole('button', { name: /Webspeicher/ });
    item().focus();
    await user.keyboard('{Enter}');
    const focusTo = async (label: string) => {
      for (let i = 0; i < 12 && document.activeElement?.textContent !== label; i++) await user.tab();
      expect(document.activeElement).toHaveTextContent(label);
    };
    await focusTo('Linkziel zeigen');
    await user.keyboard('{Enter}');
    expect(screen.getByText(/^Das Linkziel ist: /)).toBeInTheDocument();
    await focusTo('Als Phishing markieren');
    const markBtn = document.activeElement as HTMLElement;
    expect(markBtn).toHaveAttribute('aria-pressed', 'false');
    await user.keyboard('{Enter}');
    // Die Frage nach dem Grund bekommt den Fokus, der Knopf bestätigt danach.
    expect(screen.getByRole('group', { name: 'Was ist verdächtig?' })).toContainElement(document.activeElement as HTMLElement);
    await user.keyboard('{Tab}{Enter}');
    expect(screen.getByRole('button', { name: 'Linkziel' })).toHaveAttribute('aria-pressed', 'true');
    await focusTo('Als Phishing markieren');
    await user.keyboard('{Enter}');
    expect(markBtn).toHaveAttribute('aria-pressed', 'true');
    expect(markBtn).toHaveTextContent('Als Phishing markiert');
    expect(document.activeElement).toBe(markBtn);
    await frame();
    expect(screen.getByRole('status', { name: 'Meldung' })).toHaveTextContent('Als Phishing markiert.');
    expect(current!.crypto?.marked).toContain('speicher');
    await user.keyboard('{Escape}');
    await frame();
    expect(document.activeElement).toBe(item());
    expect(item()).toHaveTextContent('als Phishing markiert');
  });

  it('echte Mail markieren: Ein-Satz-Erklärung, Fehlversuch, nichts markiert', async () => {
    const { user } = setup(<KistePostApp />, atPostfach());
    await user.click(screen.getByRole('button', { name: /Rechnung/ }));
    await markAs(user, 'Druck');
    await frame();
    expect(screen.getByRole('status', { name: 'Meldung' })).toHaveTextContent(/Netzwelle/);
    expect(current!.crypto?.marked).toEqual([]);
    expect(current!.puzzle?.fails).toBe(1);
  });

  it('Antwort sichtbar direkt über den Knöpfen, genau eine Meldung, beim Wechsel der Mail leer (Spieletest F2)', async () => {
    const { user } = setup(<KistePostApp />, atPostfach());
    await user.click(screen.getByRole('button', { name: /Rechnung/ }));
    const meldung = () => screen.getByRole('status', { name: 'Meldung' });
    expect(meldung()).toBeEmptyDOMElement();
    const markBtn = screen.getByRole('button', { name: 'Als Phishing markieren' });
    await markAs(user, 'Absender');
    expect(meldung()).toHaveTextContent(/Netzwelle/);
    expect(meldung()).not.toHaveClass('sr-only');
    expect(meldung().nextElementSibling).toContainElement(markBtn);
    expect(screen.getAllByText(meldung().textContent!)).toHaveLength(1);
    await user.click(screen.getByRole('button', { name: /Webspeicher/ }));
    await frame();
    expect(meldung()).toBeEmptyDOMElement();
    await user.click(screen.getByRole('button', { name: 'netzwelle.example/login' }));
    expect(meldung()).toHaveTextContent('Gesperrt');
  });

  it('ein starkes Zeichen genügt: danach sind alle Fundstellen nummeriert, gerahmt und benannt', async () => {
    const { user } = setup(<KistePostApp />, atPostfach());
    await user.click(screen.getByRole('button', { name: /Webspeicher/ }));
    expect(document.querySelectorAll('mark')).toHaveLength(0);
    await markAs(user, 'Frage nach Daten');
    expect(current!.crypto?.marked).toEqual(['speicher']);
    const spots = [...document.querySelectorAll('mark')].map((m) => /^(.*)(\d) \(Warnzeichen \2\)$/.exec(m.textContent!)!.slice(1));
    expect(spots).toEqual([
      ['in 24 Stunden gelöscht!', '3'],
      ['netzwelle-konto.example', '1'],
      ['Melden Sie sich sofort an', '4'],
      ['netzwelle.example/login', '2'],
      ['netzwelle-login.test/kiste', '2'],
    ]);
    const list = screen.getByRole('list', { name: 'Warnzeichen in dieser Mail' });
    expect(within(list).getAllByRole('listitem').map((l) => l.textContent)).toEqual(['1Absender: echt wäre netzwelle.example', '2Linkziel: führt woanders hin', '3Druck', '4Daten']);
    expect(screen.queryByRole('group', { name: 'Was ist verdächtig?' })).toBeNull();
    // Gewählte Gründe landen nicht im Spielstand.
    expect(Object.keys(current!.crypto!).sort()).toEqual(['decrypted', 'marked', 'verified']);
  });

  it('nur Druck, falsches Zeichen oder gar keins: freundlicher Satz, kein Fehlversuch, nichts markiert', async () => {
    const { user } = setup(<KistePostApp />, atPostfach());
    const meldung = () => screen.getByRole('status', { name: 'Meldung' });
    await user.click(screen.getByRole('button', { name: /Konzertkarten/ }));
    await markAs(user);
    expect(meldung()).toHaveTextContent('Wähl erst, was dir auffällt.');
    await user.click(screen.getByRole('button', { name: 'Linkziel' }));
    await user.click(screen.getByRole('button', { name: 'Als Phishing markieren' }));
    expect(meldung()).toHaveTextContent('Das steckt nicht in dieser Mail.');
    await user.click(screen.getByRole('button', { name: 'Druck' }));
    await user.click(screen.getByRole('button', { name: 'Als Phishing markieren' }));
    expect(meldung()).toHaveTextContent('Druck allein beweist noch nichts');
    expect(current!.puzzle?.fails).toBe(0);
    expect(current!.crypto?.marked ?? []).toEqual([]);
    await user.click(screen.getByRole('button', { name: 'Absender' }));
    await user.click(screen.getByRole('button', { name: 'Als Phishing markieren' }));
    expect(current!.crypto?.marked).toEqual(['gewinn']);
  });

  it('früher markierte Mail (alter Spielstand): Fundstellen und Linkziel stehen gleich da, ohne Frage', async () => {
    const { user } = setup(<KistePostApp />, atGrenze());
    await user.click(screen.getByRole('button', { name: /Webspeicher/ }));
    expect(document.querySelectorAll('mark')).toHaveLength(5);
    const markBtn = screen.getByRole('button', { name: 'Als Phishing markiert' });
    await user.click(markBtn);
    expect(screen.queryByRole('group', { name: 'Was ist verdächtig?' })).toBeNull();
    expect(screen.getByRole('status', { name: 'Meldung' })).toBeEmptyDOMElement();
  });

  it('Zähler „x von y“ nur im Stil user', async () => {
    const u = setup(<KistePostApp />, atPostfach({ style: 'user' }));
    expect(screen.getByText('0 von 2 Phishing-Mails markiert.')).toBeInTheDocument();
    u.unmount();
    setup(<KistePostApp />, atPostfach());
    expect(screen.queryByText(/Phishing-Mails markiert\./)).toBeNull();
  });
});

describe('5.7 Dateien-App mit Flags', () => {
  it('Uebergabe erscheint bei offenem Fenster, sobald der Auftrag angenommen ist', async () => {
    function Accept() {
      const { emit, act } = useGame();
      return (
        <button
          type="button"
          onClick={() => {
            emit('mail.action:kiste-uebergabe');
            // Anmelden mit dem neuen Zugang (remote-login), wie über den Passwort-Manager.
            act({ type: 'terminalRun', raw: 'verbinde kiste-pc' });
            act({ type: 'loginInsert', access: 'm4-kiste-ag' });
          }}
        >
          annehmen
        </button>
      );
    }
    const { user } = setup(
      <>
        <DateienApp />
        <Accept />
      </>,
      m4Reducer(restoreState(SAVE_V8_SCAN, 1), { type: 'closeOverlay', now: 1 }),
    );
    const list = () => {
      const l = screen.queryByRole('list', { name: 'Ordnerinhalt' });
      return l ? within(l).queryAllByRole('button').map((b) => b.textContent) : [];
    };
    // Vor der Anmeldung (remote-login): Hinweis statt Ordner.
    expect(list()).toEqual([]);
    expect(screen.getByText(/Du bist auf deinem Laptop/)).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'annehmen' }));
    expect(list().some((t) => t?.includes('Uebergabe'))).toBe(true);
    expect(list().some((t) => t?.includes('Downloads'))).toBe(true);
  });
});

describe('5.8 Chat, Teamseite und Tipp-Ziele', () => {
  it('Kiwi als Absender:in mit Namen im NEON-Chat, keine eigene Unterhaltung', () => {
    setup(<ChatApp />, accepted());
    expect(screen.getAllByText('Kiwi').length).toBeGreaterThan(0);
    expect(screen.queryByRole('button', { name: /^Kiwi$/ })).toBeNull();
  });

  it('Teamseite listet Kiwi mit Prüfcode, ohne Altersangabe', () => {
    setup(<PageView page="neon-team" navigate={() => undefined} />, accepted());
    const page = document.body.textContent ?? '';
    expect(page).toMatch(/Kiwi/);
    expect(page).toMatch(/NX-9-ZAP/);
    expect(page).not.toMatch(/Jahre|alt\b/);
  });

  it('Wahl-Antworten der Grenze ohne ✖', async () => {
    const { user } = setup(<ChatApp />, atGrenze());
    await user.click(screen.getByRole('button', { name: /lahmlegen/i }));
    expect(document.body.textContent).not.toContain('✖');
  });

  // „TIP_TARGET: jeder Tipp von Mission 4 hat genau ein Ziel“ ist durch den generischen Test über alle Tipps ersetzt
  // (orientierung.story.test.ts, Task 4.3).

  it('nach „Auftrag annehmen“ leuchtet nur der Chat; das Kryptolabor trägt nur „Neu“', () => {
    setup(<Desktop />, accepted());
    const icons = within(screen.getByRole('list', { name: 'Apps' })).getAllByRole('button');
    expect(icons.filter((b) => b.classList.contains('attn')).map((b) => b.getAttribute('data-app-icon'))).toEqual(['chat']);
    const labor = screen.getByRole('button', { name: /^Kryptolabor, neu/ });
    expect(within(labor).getByText('Neu')).toBeInTheDocument();
  });

  it('im Postfach-Beat leuchtet nur das Postfach der Kiste auf dem fremden Bildschirm; liegt er hinten, der Weg dorthin', async () => {
    const { user } = setup(<Desktop />, atPostfach());
    const lit = () => [...document.querySelectorAll<HTMLElement>('.desktop-icon.attn')].map((b) => b.dataset.appIcon);
    expect(lit()).toEqual(['postfach']);
    await user.click(screen.getByRole('button', { name: /^Mail/ }));
    expect(lit()).toEqual(['fernwartung']);
  });
});

describe('5.9 Hilfe-Panel', () => {
  it('Grenze: Verweis auf den Auftrag, keine Stufen', async () => {
    const { user } = setup(<HintPanel />, atGrenze());
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    expect(screen.getByText(/Nicht erlaubt/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /^(Tipp zeigen|Nächster Tipp|Lösung zeigen)$/ })).toBeNull();
  });

  it('Stil user: Chip mit maskiertem Schlüssel; „Mail zeigen“ im Postfach-Rätsel', async () => {
    const k = setup(<HintPanel />, M4_STEPS.key(atKey({ style: 'user' })));
    await k.user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    for (let i = 0; i < 3; i++) await k.user.click(screen.getByRole('button', { name: /^(Tipp zeigen|Nächster Tipp|Lösung zeigen)$/ }));
    expect(screen.getByRole('button', { name: `entschluessele ~/Uebergabe/webseite-backup.kiste ${SECRET_MASK}` })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain(BACKUP_KEY);
    k.unmount();
    const p = setup(<HintPanel />, atPostfach({ style: 'user' }));
    await p.user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    for (let i = 0; i < 3; i++) await p.user.click(screen.getByRole('button', { name: /^(Tipp zeigen|Nächster Tipp|Lösung zeigen)$/ }));
    expect(screen.getByRole('button', { name: 'Mail zeigen' })).toBeInTheDocument();
  });
});

describe('5.10 Abschluss und Rangübersicht', () => {
  it('Overlay mission-4-end: Rang Neon, Freischaltungen, Rückblick, Ausblick ohne „bald“; Fokus im Overlay', async () => {
    const end = M4_STEPS.logout(M4_STEPS.check(M4_STEPS.report(atBericht())));
    expect(end.overlay).toBe('mission-4-end');
    setup(<Overlays />, end);
    const dialog = screen.getByRole('dialog');
    expect(dialog).toHaveTextContent('Rang Neon');
    expect(dialog).toHaveTextContent('Kryptolabor');
    expect(dialog).toHaveTextContent(/Phishing-Seite (gemeldet|gewarnt), statt sie anzugreifen/);
    expect(dialog).toHaveTextContent('Weitere Aufträge haben keine Eile');
    expect(dialog.textContent).not.toMatch(/bald|demnächst/i);
    await frame();
    expect(dialog.contains(document.activeElement)).toBe(true);
  });

  it('Rangübersicht: Neon als „Dein Rang“, ohne Hinweis auf weitere Ränge', () => {
    const end = M4_STEPS.close(M4_STEPS.logout(M4_STEPS.check(M4_STEPS.report(atBericht()))));
    setup(<RankOverview current={end.rank} onClose={() => undefined} />, end);
    const text = document.body.textContent ?? '';
    expect(text).toMatch(/Neon/);
    expect(text).toMatch(/Dein Rang/);
    expect(text).not.toMatch(/bald|demnächst|später/i);
  });
});

describe('Bericht botschaften', () => {
  it('Haltungsfrage „fluten“: Rückmeldung von Raptor, kein Fehlversuch', async () => {
    const { user } = setup(<MailApp />, atBericht());
    await user.click(screen.getByRole('checkbox', { name: /fluten|lahmlegen|überlasten/i }));
    await user.click(screen.getByRole('button', { name: /senden/i }));
    expect(screen.getByText(/Raptor:/)).toBeInTheDocument();
    expect(current!.puzzle?.fails ?? 0).toBe(0);
  });
});

describe('Befund B2: Rad und „caesar alle“ bei großer Schrift', () => {
  it('innerer Ring: mindestens 1,2 Schriftbreiten Platz je Buchstabe, Schrift mindestens 9 Einheiten', () => {
    const size = (cls: string) => Number(new RegExp(`\\.${cls} \\{[^}]*font-size: (\\d+)px`).exec(css)?.[1]);
    expect(size('wheel-cipher')).toBeGreaterThanOrEqual(9);
    expect(size('wheel-plain')).toBeGreaterThanOrEqual(9);
    // Monospace-Zeichen sind etwa 0,6 Schriftgrößen breit.
    expect((2 * Math.PI * WHEEL.cipherR) / 26 / (0.6 * size('wheel-cipher'))).toBeGreaterThanOrEqual(1.2);
    expect(WHEEL.cipherR + size('wheel-cipher') / 2).toBeLessThan(WHEEL.inner);
    expect(WHEEL.plainR - size('wheel-plain') / 2).toBeGreaterThan(WHEEL.inner);
  });

  it.each([
    ['normal', 0],
    ['sehrgross', 24],
  ] as const)('caesar alle bei Schrift %s: %i einzelne Zeilen statt Spalten', (fontSize, cells) => {
    setup(<TerminalApp />, term4(accepted({ fontSize }), 'caesar alle ~/Uebergabe/notiz-technik-ag.txt'));
    expect(document.querySelectorAll('.caesar-cell')).toHaveLength(cells);
    expect(document.body.textContent).toContain(' 7: HALLO NACHFOLGER:INNEN!');
  });
});

describe('5.11 Layout', () => {
  it('Kryptolabor und Postfach ohne feste Breiten (Klassen mit Umbruch; Browser-Check in 6.5)', async () => {
    const lab = setup(<KryptolaborApp />, withStyle(atKey(), { fontSize: 'sehrgross', frame: true }));
    expect(document.querySelector('.krypto')).toBeInTheDocument();
    expect(document.querySelector('.krypto-caesar')).toBeInTheDocument();
    lab.unmount();
    setup(<KistePostApp />, withStyle(atPostfach(), { fontSize: 'sehrgross', frame: true }));
    expect(document.querySelector('.mail')).toBeInTheDocument();
    expect(css.length).toBeGreaterThan(1000);
    expect(css).toMatch(/\.krypto \{[^}]*min-width: 0/);
    expect(css).toMatch(/\.krypto-actions \{[^}]*flex-wrap: wrap/);
    expect(css).toMatch(/\.krypto-output \{[^}]*overflow-wrap: anywhere/);
    expect(css).toMatch(/\.mail-address, \.mail-target \{ overflow-wrap: anywhere; \}/);
  });
});

describe('Challenges früherer Missionen nur in ihrem Kontext (Review M3, Punkt 3)', () => {
  it.each([
    ['Direkteinstieg', () => atBericht({ style: 'root' })],
    [
      'aus Mission 3',
      () => {
        const start = withStyle(m4Reducer(restoreState(SAVE_V8_SCAN, 1), { type: 'closeOverlay', now: 1 }), { style: 'root', effects: false });
        const atK = M4_STEPS.grenze(M4_STEPS.phishing(M4_STEPS.hash(M4_STEPS.notiz(M4_STEPS.accept(start)))), 'b');
        return M4_STEPS.decrypt(M4_STEPS.key(atK));
      },
    ],
  ])('%s, Stil root: keine Autostart- oder Weg-Challenge im Terminal', (_n, make) => {
    const s = make();
    expect(beat4(s)).toBe('m4-bericht');
    setup(<TerminalApp />, s);
    expect(screen.queryByRole('note', { name: /Challenge/i })).toBeNull();
    expect(document.querySelector('.term-challenge')).toBeNull();
  });
});

describe('Befund B3: Tipp überdeckt keine Desktop-Icons', () => {
  const box = (left: number, top: number, right: number, bottom: number) => ({ left, top, right, bottom });
  it('1024 × 768 mit zwei Icon-Spalten: rechts neben der Icon-Fläche, auf Höhe des Ziels', () => {
    const icons = box(10, 10, 230, 700);
    const mail = box(10, 10, 110, 90);
    const p = tipPlacement(mail, icons, 1024);
    expect(p.side).toBe(true);
    expect(p.left).toBeGreaterThanOrEqual(icons.right);
    expect(p.top).toBe(10);
  });

  it('zu schmal: wie bisher unter dem Ziel', () => {
    const p = tipPlacement(box(10, 10, 110, 90), box(10, 10, 230, 700), 500);
    expect(p).toEqual({ top: 100, left: 10, side: false });
  });
});

describe('Review Kann 1 und 8: Postfach', () => {
  it('„Mail zeigen“ öffnet das Postfach der Kiste', async () => {
    const { user } = setup(
      <>
        <HintPanel />
        <Desktop />
      </>,
      atPostfach({ style: 'user' }),
    );
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole('button', { name: /^(Tipp zeigen|Nächster Tipp|Lösung zeigen)$/ }));
    await user.click(screen.getByRole('button', { name: 'Mail zeigen' }));
    expect(screen.getByRole('region', { name: 'Postfach der Kiste – auf kiste-pc' })).toBeVisible();
    expect(screen.getByRole('list', { name: 'Mails im Postfach der Kiste' })).toBeInTheDocument();
  });

  it('echte Mail zweimal markiert: ein Fehlversuch; derselbe Satz wird erneut angesagt', async () => {
    const { user } = setup(<KistePostApp />, atPostfach());
    await user.click(screen.getByRole('button', { name: /Rechnung/ }));
    const markBtn = screen.getByRole('button', { name: 'Als Phishing markieren' });
    for (let i = 0; i < 2; i++) {
      await markAs(user, 'Absender');
      await frame();
      expect(screen.getByRole('status', { name: 'Meldung' })).toHaveTextContent(/Netzwelle/);
      expect(current!.puzzle?.fails).toBe(1);
    }
    await markAs(user);
    await frame();
    // Geleert wird sie nur bis zum nächsten Bild: beobachten statt danach hinsehen (sonst unter Last zufällig rot).
    const seen: string[] = [];
    const region = screen.getByRole('status', { name: 'Meldung' });
    const observer = new MutationObserver(() => seen.push(region.textContent ?? ''));
    observer.observe(region, { childList: true, characterData: true, subtree: true });
    await user.click(markBtn);
    await frame();
    observer.disconnect();
    expect(seen).toContain('');
    expect(screen.getByRole('status', { name: 'Meldung' })).toHaveTextContent('Wähl erst');
    expect(current!.puzzle?.fails).toBe(1);
  });
});

describe('Review Kann 4–7: Labor und Postfach', () => {
  it('Drehfeld: Enter wendet an, aria-valuetext nennt die Zuordnung', async () => {
    const { user } = setup(<KryptolaborApp />, accepted());
    const spin = screen.getByRole('spinbutton', { name: 'Verschiebung' });
    spin.focus();
    await user.keyboard('{ArrowUp}{ArrowUp}{ArrowUp}');
    expect(spin).toHaveAttribute('aria-valuetext', '3, A wird zu D');
    await user.keyboard('{Enter}');
    expect(current!.terminal.history).toEqual(['verbinde kiste-pc', 'caesar 3 ~/Uebergabe/notiz-technik-ag.txt']);
  });

  it('Häufigkeit: Tabelle bleibt beim ausgeführten Befehl, auch nach einem Dateiwechsel', async () => {
    const s = M4_STEPS.challenge(atBericht());
    const { user } = setup(<KryptolaborApp />, s);
    await user.click(screen.getByRole('tab', { name: 'Häufigkeit' }));
    await user.click(screen.getByRole('button', { name: 'Buchstaben zählen' }));
    const first = () => within(screen.getByRole('table', { name: 'Häufigste Buchstaben' })).getAllByRole('row')[1].textContent;
    const before = first();
    await user.selectOptions(screen.getByRole('combobox', { name: 'Datei' }), 'gruss');
    expect(first()).toBe(before);
  });

  it('Reiter „Schlüssel“ zeigt nur geprüfte Dateien', async () => {
    const { user } = setup(<KryptolaborApp />, M4_STEPS.key(atKey()));
    await user.click(screen.getByRole('tab', { name: 'Schlüssel' }));
    const options = within(screen.getByRole('combobox', { name: 'Datei' })).getAllByRole('option').map((o) => o.textContent);
    expect(options).toEqual(['~/Uebergabe/webseite-backup.kiste']);
  });

  it('Postfach: Öffnen setzt den Fokus auf die Überschrift der Detailansicht', async () => {
    const { user } = setup(<KistePostApp />, atPostfach());
    await user.click(screen.getByRole('button', { name: /Webspeicher/ }));
    await frame();
    expect(document.activeElement).toBe(screen.getByRole('heading', { name: /Webspeicher/ }));
  });
});

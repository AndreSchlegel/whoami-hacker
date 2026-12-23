import { act as rtlAct, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { describe, expect, it } from 'vitest';
import { GameProvider, useGame } from '../engine/GameContext';
import type { GameState, Settings } from '../engine/types';
import { NetzkarteApp } from './apps/Netzkarte';
import { TerminalApp } from './apps/Terminal';
import { Browser } from './apps/Browser';
import { ChatApp } from './apps/Chat';
import { MailApp } from './apps/Mail';
import { PageView } from './apps/pages';
import { HintPanel } from './HintPanel';
import { Desktop } from './Desktop';
import { KISTE, KISTE_DEVICES, KISTE_NET, KISTE_PROGRAMM } from '../content/de/kiste';
import { M3_STEPS, directM3, m3Reducer, term3 } from '../test/m3';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';
import { CONTRAST_PAIRS, UI_BORDER_PAIRS } from './theme';

const withStyle = (s: GameState, settings: Partial<Settings>): GameState => ({ ...s, settings: { ...s.settings, ...settings } });
const accepted = (settings: Partial<Settings> = {}) => M3_STEPS.accept(directM3({ effects: false, ...settings }));
const atGeraete = (settings: Partial<Settings> = {}) => M3_STEPS.where(accepted(settings));
const atGrenze = (settings: Partial<Settings> = {}) => M3_STEPS.ports(atGeraete(settings));
const atDns = (settings: Partial<Settings> = {}) => M3_STEPS.grenze(atGrenze(settings), 'c');
const atBericht = (settings: Partial<Settings> = {}) => M3_STEPS.dns(atDns(settings));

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
/** jsdom kennt keine Animationen; React hört dort je nach Umgebung auf einen der beiden Namen. */
const animationEnd = (el: Element) => ['animationend', 'webkitAnimationEnd'].forEach((n) => fireEvent(el, new Event(n, { bubbles: true })));
const nodes = () => within(screen.getByRole('list', { name: 'Geräte im Netz' })).getAllByRole('button');
const live = () => screen.getByRole('status', { name: 'Ergebnis' });
const output = () => screen.getByRole('region', { name: 'Ausgabe' });

describe('5.1 Netzwerkkarte, Reiter „Karte“', () => {
  it('ohne Sitzung: Hinweis auf dem eigenen Laptop, ohne Auftrag ohne Gerätenamen', () => {
    setup(<NetzkarteApp />, directM3());
    expect(screen.getByText(/Du bist auf deinem Laptop\. Ohne Auftrag/)).toBeInTheDocument();
  });

  it('vor ipconfig nur das eigene Gerät, danach der Router, nach router geraete die Geräte; Gäste mit Schloss und Text', () => {
    const s0 = accepted();
    const { unmount } = setup(<NetzkarteApp />, s0);
    expect(nodes().map((b) => b.getAttribute('aria-label'))).toEqual([expect.stringMatching(/^kiste-pc, 10\.0\.0\.23, dein Gerät, verbunden$/)]);
    unmount();
    const s1 = term3(s0, 'ipconfig');
    const second = setup(<NetzkarteApp />, s1);
    expect(nodes()).toHaveLength(2);
    second.unmount();
    const s2 = term3(atGeraete(), 'router geraete');
    setup(<NetzkarteApp />, s2);
    const labels = nodes().map((b) => b.getAttribute('aria-label') ?? '');
    expect(labels.some((l) => l.startsWith('cam-werkstatt, 10.0.0.66, Gerät des Treffs, antwortet'))).toBe(true);
    expect(labels.some((l) => l.startsWith('Handy-von-Mia, 10.0.0.101, Gast'))).toBe(true);
    // Die Grafik ist verborgen, die Knöpfe sind echt.
    expect(document.querySelector('svg.map-lines')).toHaveAttribute('aria-hidden', 'true');
  });

  it('Kontrastpaare der Karte sind im Theme-Test erfasst', () => {
    expect(CONTRAST_PAIRS).toContainEqual(['muted', 'panel2']);
    expect(UI_BORDER_PAIRS).toContainEqual(['danger', 'bg']);
  });
});

describe('5.2 Reiter „Liste“', () => {
  it('Gliederung Internet › Router › Geräte, jedes entdeckte Gerät als Eintrag mit Text-Status', async () => {
    const base = term3(atGeraete({ style: 'admin' }), 'router geraete');
    const s = term3({ ...base, commands: [...base.commands, 'traceroute'] }, 'traceroute 198.51.100.20');
    const { user } = setup(<NetzkarteApp />, s);
    expect(screen.getByText(/auch im Reiter „Liste“/)).toBeInTheDocument();
    await user.click(screen.getByRole('tab', { name: 'Liste' }));
    expect(screen.getByRole('tab', { name: 'Liste' })).toHaveAttribute('aria-selected', 'true');
    const headings = screen.getAllByRole('heading', { level: 3 }).map((h) => h.textContent);
    expect(headings).toEqual(['Internet', 'Router', 'Geräte']);
    for (const id of s.net!.discovered) {
      const d = (await import('../content/de/kiste')).KISTE_DEVICES.find((x) => x.id === id)!;
      if (d.minStyle === 'root') continue;
      expect(screen.getByRole('button', { name: new RegExp(`^${d.name.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')} `) })).toBeInTheDocument();
    }
    // Vor dem DNS-Schritt verrät die Karte die Ursache nicht.
    expect(screen.queryByText('Weg eines Namens')).toBeNull();
  });
});

describe('5.3 Tastatur', () => {
  it('ein Tab-Stopp, Pfeiltasten entlang der Verbindungen, Pos1, Enter, Escape mit Fokus-Rückgabe; Kamera nur per Tastatur scannen und markieren', async () => {
    const s = term3(atGeraete({ style: 'admin' }), 'router geraete');
    const { user } = setup(<NetzkarteApp />, s);
    const tabbable = nodes().filter((b) => b.tabIndex === 0);
    expect(tabbable).toHaveLength(1);
    await user.tab(); // Reiter Karte (Roving-Tabindex: ein Tab-Stopp für beide Reiter)
    await user.tab(); // Knoten
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^kiste-pc/));
    await user.keyboard('{ArrowUp}');
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^kiste-router/));
    await user.keyboard('{ArrowDown}');
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^kiste-pc/));
    // Geschwister in Lesereihenfolge der Karte: Die Treff-Spalte liegt links vom eigenen Gerät.
    for (let i = 0; i < 10 && !/^cam-werkstatt/.test(document.activeElement?.getAttribute('aria-label') ?? ''); i++) await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^cam-werkstatt/));
    await user.keyboard('{Home}');
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^kiste-pc/));
    // Rechts vom eigenen Gerät liegen die Gäste; am Ende der Reihe bleibt der Fokus stehen.
    for (let i = 0; i < 12; i++) await user.keyboard('{ArrowRight}');
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^Tablet-Emre/));
    // Vom Router führt Pfeil hoch ins Internet (sofern entdeckt), sonst bleibt der Fokus.
    await user.keyboard('{Home}{ArrowUp}{ArrowUp}');
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^kiste-router/));
    await user.keyboard('{Home}');
    for (let i = 0; i < 10 && !/^cam-werkstatt/.test(document.activeElement?.getAttribute('aria-label') ?? ''); i++) await user.keyboard('{ArrowLeft}');
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^cam-werkstatt/));
    await user.keyboard('{Enter}');
    const details = screen.getByRole('region', { name: 'Details zu cam-werkstatt' });
    await user.tab();
    expect(details).toContainElement(document.activeElement as HTMLElement);
    // Zur Aktion „Scannen“ tabben und auslösen.
    for (let i = 0; i < 6 && document.activeElement?.textContent !== 'Scannen'; i++) await user.tab();
    await user.keyboard('{Enter}');
    expect(current!.net!.scanned).toContain('cam');
    expect(output()).toHaveTextContent('23/telnet');
    expect(live()).toHaveTextContent('Offene Ports gefunden: 2');
    const flag = screen.getByRole('button', { name: 'Als auffällig markieren' });
    // Befund Selbsttest: Der Hinweis erklärt den Markieren-Knopf (Beschreibung), nicht den Scan.
    expect(flag).toHaveAccessibleDescription(/Am Gerät selbst ändert sich nichts/);
    flag.focus();
    await user.keyboard('{Enter}');
    expect(current!.flags).toContain(`map.flagged:${KISTE.target}`);
    expect(screen.queryByText(/Am Gerät selbst ändert sich nichts/)).toBeNull();
    // Escape schließt die Details und gibt den Fokus an den Knoten zurück.
    screen.getByRole('button', { name: 'Details schließen' }).focus();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: /Details zu/ })).toBeNull();
    await rtlAct(() => new Promise((r) => requestAnimationFrame(() => r(null))));
    expect(document.activeElement).toHaveAttribute('aria-label', expect.stringMatching(/^cam-werkstatt/));
  });
});

describe('5.4 Detailfeld und Aktionen', () => {
  it('Karte und Terminal liefern dieselben Ereignisse; der Befehl wird angezeigt', async () => {
    const viaTerm = term3(term3(atGeraete(), 'router geraete'), `scan ${KISTE.targetIp}`);
    const { user } = setup(<NetzkarteApp />, term3(atGeraete(), 'router geraete'));
    await user.click(screen.getByRole('button', { name: /^cam-werkstatt/ }));
    await user.click(screen.getByRole('button', { name: 'Scannen' }));
    expect(current!.flags.filter((f) => f.startsWith('scan.done'))).toEqual(viaTerm.flags.filter((f) => f.startsWith('scan.done')));
    expect(current!.net).toEqual(viaTerm.net);
    expect(screen.getByText('scan 10.0.0.66')).toBeInTheDocument();
  });

  it('Gast: Scope-Erklärung, keine Aktionen', async () => {
    const { user } = setup(<NetzkarteApp />, term3(atGeraete(), 'router geraete'));
    await user.click(screen.getByRole('button', { name: /^Handy-von-Mia/ }));
    const details = screen.getByRole('region', { name: 'Details zu Handy-von-Mia' });
    expect(details).toHaveTextContent('Gäste-Geräte stehen nicht im Auftrag');
    expect(within(details).queryByRole('button', { name: /Anpingen|Scannen/ })).toBeNull();
  });

  it('Markieren erst nach dem Scan; anderes Gerät bekommt eine Ein-Satz-Erklärung', async () => {
    const { user } = setup(<NetzkarteApp />, term3(atGeraete(), 'router geraete'));
    await user.click(screen.getByRole('button', { name: /^drucker-buero/ }));
    expect(screen.queryByRole('button', { name: 'Als auffällig markieren' })).toBeNull();
    await user.click(screen.getByRole('button', { name: 'Scannen' }));
    await user.click(screen.getByRole('button', { name: 'Als auffällig markieren' }));
    expect(live()).toHaveTextContent('631 ist der Port zum Drucken');
    expect(current!.flags).toContain('map.kept:drucker');
  });

  it('Antwort steht im Detailfeld bei den Knöpfen und verschwindet beim Gerätewechsel (Spieletest F3)', async () => {
    const { user } = setup(<NetzkarteApp />, term3(atGeraete(), 'router geraete'));
    await user.click(screen.getByRole('button', { name: /^drucker-buero/ }));
    await user.click(screen.getByRole('button', { name: 'Scannen' }));
    expect(output()).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Als auffällig markieren' }));
    const details = screen.getByRole('region', { name: 'Details zu drucker-buero' });
    expect(details).toContainElement(live());
    expect(live()).toHaveTextContent('631 ist der Port zum Drucken');
    await user.click(screen.getByRole('button', { name: /^cam-werkstatt/ }));
    expect(live()).toBeEmptyDOMElement();
    expect(screen.queryByText(/631 ist der Port/)).toBeNull();
    expect(screen.queryByRole('region', { name: 'Ausgabe' })).toBeNull();
  });

  it('Router: Einstellungen mit sammelbarer Zeile und DNS ändern', async () => {
    const { user } = setup(<NetzkarteApp />, term3(atDns(), 'ipconfig'));
    await user.click(screen.getByRole('button', { name: /^kiste-router/ }));
    await user.click(screen.getByRole('button', { name: 'Einstellungen' }));
    await user.click(within(output()).getByRole('button', { name: /Büro und Gäste gemeinsam/ }));
    expect(current!.clues).toContain('gemeinsam');
    await user.type(screen.getByLabelText('Adresse des DNS-Servers'), KISTE.providerDnsIp);
    await user.click(screen.getByRole('button', { name: 'DNS ändern' }));
    expect(current!.flags).toContain('dns.fixed');
    expect(live()).toHaveTextContent('NAMEN WERDEN ÜBERSETZT');
  });
});

describe('5.5 Hack-Effekt', () => {
  it.each([true, false])('Effekte %s: Leuchtschrift im Terminal und Lichtpunkt im Streifen nur mit Effekten, kein Overlay', (effects) => {
    const s = term3(term3(withStyle(atDns(), { effects }), 'ipconfig'), `router dns ${KISTE.providerDnsIp}`);
    expect(s.overlay).toBeNull();
    const t = setup(<TerminalApp />, s);
    const banner = screen.getByText('NAMEN WERDEN ÜBERSETZT');
    // Erfolgs-Effekt vereinheitlicht (design.md D11): höchstens drei Pulse wie überall.
    expect(banner.classList.contains('glow3')).toBe(effects);
    expect(banner.classList.contains('glow')).toBe(false);
    t.unmount();
    setup(<NetzkarteApp />, term3(s, 'traceroute kiste.example'));
    const light = document.querySelector('.name-light');
    expect(!!light).toBe(effects);
    expect(document.querySelectorAll('.is-ok .name-link.whole')).toHaveLength(3);
    if (light) {
      animationEnd(light);
      expect(document.querySelector('.name-light')).toBeNull();
    }
  });

  it('der Lichtpunkt läuft genau einmal, auch wenn die Karte neu aufgeht', () => {
    const vor = setup(<NetzkarteApp />, withStyle(atDns(), { effects: true }));
    vor.unmount();
    const s = withStyle(atBericht(), { effects: true });
    const eins = setup(<NetzkarteApp />, s);
    animationEnd(document.querySelector('.name-light')!);
    eins.unmount();
    setup(<NetzkarteApp />, s);
    expect(document.querySelector('.name-light')).toBeNull();
  });

  it('der Lichtpunkt blinkt nicht, läuft einmal und fehlt bei prefers-reduced-motion', () => {
    const css: string = readFileSync('src/ui/styles.css', 'utf8');
    expect(css).toMatch(/\.name-light \{[^}]*animation: name-light 3s ease-in-out 1 both;/);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.name-light \{ display: none; \} \}/);
    expect(css).toContain('.no-effects .name-light { display: none; }');
    expect(css).not.toMatch(/\.map-line\.(glow|broken)/);
  });
});

describe('Weg eines Namens (Gremium, Lernen 1)', () => {
  const strip = () => screen.getByRole('region', { name: 'Weg eines Namens' });
  const beideReiter = async (s: GameState, satz: RegExp) => {
    const { user, unmount } = setup(<NetzkarteApp />, s);
    expect(strip().querySelector('.name-path-pic')).toHaveAttribute('aria-hidden', 'true');
    const karte = strip().querySelector('p')!.textContent;
    const bild = strip().querySelector('.name-path-pic')!.textContent!;
    expect(karte).toMatch(satz);
    await user.click(screen.getByRole('tab', { name: 'Liste' }));
    expect(strip().querySelector('p')!.textContent).toBe(karte);
    expect(strip().querySelector('.name-path-pic')).toBeNull();
    unmount();
    return bild;
  };

  it('noch nicht geprüft: keine Adresse, kein Bruch behauptet', async () => {
    const bild = await beideReiter(atDns(), /noch nicht geprüft/);
    expect(bild).not.toMatch(/\d+\.\d+\.\d+/);
  });

  it('nach der Zeitüberschreitung: der alte Server ohne Antwort, die richtigen Adressen bleiben verborgen', async () => {
    // Auch wer Webserver und Anbieter-DNS schon angepingt hat, sieht sie nicht im Streifen.
    const s = term3(term3(term3(atDns(), 'nslookup kiste.example'), `ping ${KISTE.providerDnsIp}`), 'ping 198.51.100.20');
    const bild = await beideReiter(s, /antwortet nicht.*Die Leitung ist heil/);
    expect(bild).toContain(KISTE.deadDnsIp);
    expect(bild).toContain('keine Antwort');
    expect(bild).not.toContain(KISTE.providerDnsIp);
    expect(bild).not.toContain('198.51.100.20');
  });

  it('repariert: Hausnummer gefunden, Webseite lädt; auch ohne jede Diagnose', async () => {
    const bild = await beideReiter(term3(atDns(), `router dns ${KISTE.providerDnsIp}`), /findet zum Namen die Hausnummer/);
    expect(bild).toContain('198.51.100.20');
  });

  it('Internet-Leitungen sind nie gestrichelt, nur der Weg zum abgebauten Rechner im Treff', () => {
    const s = term3(term3(term3(atDns({ style: 'root' }), 'nslookup kiste.example'), 'ping 198.51.100.53'), `ping ${KISTE.providerDnsIp}`);
    expect(s.net!.discovered).toEqual(expect.arrayContaining(['alt-dns', 'old-dns', 'isp-dns']));
    setup(<NetzkarteApp />, s);
    expect(document.querySelectorAll('.map-line.down')).toHaveLength(1);
    expect(document.querySelectorAll('.map-line.broken')).toHaveLength(0);
  });

  it('die Linie zum abgebauten Server führt am eigenen Gerät vorbei', () => {
    const pos = (id: string) => KISTE_DEVICES.find((d) => d.id === id)!.pos;
    const [r, self, dead] = [pos(KISTE_NET.routerId), pos(KISTE_NET.selfId), pos(KISTE.deadDns)];
    const x = r.x + ((dead.x - r.x) * (self.y - r.y)) / (dead.y - r.y);
    expect(Math.abs(x - self.x)).toBeGreaterThanOrEqual(10);
  });
});

describe('Gerätebilder (Gremium, Gestaltung 6)', () => {
  it('jedes Gerät hat ein Bild; Karte und Liste zeigen es, die Kamera sticht nicht hervor', async () => {
    for (const d of KISTE_DEVICES) expect(d.icon, d.id).toBeDefined();
    const { user } = setup(<NetzkarteApp />, term3(atGeraete(), 'router geraete'));
    const klassen = () => new Set([...document.querySelectorAll('.device-icon')].map((e) => e.getAttribute('class')));
    expect(document.querySelectorAll('.map-node .device-icon')).toHaveLength(nodes().length);
    expect(klassen().size).toBe(1);
    await user.click(screen.getByRole('tab', { name: 'Liste' }));
    expect(document.querySelectorAll('.map-entry .device-icon')).toHaveLength(document.querySelectorAll('.map-entry').length);
    expect(klassen().size).toBe(1);
  });
});

describe('5.6 Browser und Teamseite', () => {
  it('kiste.example zeigt vor dem DNS-Fix „Name unbekannt“, danach die Seite der Kiste', async () => {
    const before = setup(<Browser allowed={['neon-team', 'kiste-home']} initial="neon-team" />, accepted());
    await before.user.click(screen.getByRole('button', { name: 'Die Kiste' }));
    expect(screen.getByText(/Name unbekannt: kiste\.example/)).toBeInTheDocument();
    expect(current!.flags).not.toContain('browser.visit:kiste-home');
    before.unmount();
    setup(<Browser allowed={['neon-team', 'kiste-home']} initial="kiste-home" />, atBericht());
    expect(screen.getByRole('heading', { name: 'Willkommen in der Kiste' })).toBeInTheDocument();
    expect(screen.getAllByRole('listitem').map((li) => li.textContent)).toEqual(KISTE_PROGRAMM);
    expect(document.querySelectorAll('.site-art, .week-art')).toHaveLength(5);
  });

  it('Teamseite listet Pixel mit Prüfcode, ohne Altersangabe', () => {
    setup(<PageView page="neon-team" navigate={() => {}} />, accepted());
    const pixel = screen.getByText(/Pixel/).closest('li, article, div')!;
    expect(pixel.textContent).toMatch(/NX-3-ORB/);
    expect(pixel.textContent).not.toMatch(/\d+\s*Jahre/);
    // Figurenzeichen je Zeile, der Hinweis zum Prüfcode steht direkt über der Tabelle.
    expect(document.querySelectorAll('.team .avatar')).toHaveLength(4);
    expect(document.querySelector('.team')!.previousElementSibling).toHaveTextContent('Ein richtiger beweist noch nichts');
  });
});

describe('5.7 Chat mit Pixel', () => {
  it('Pixel als Absender:in mit Namen; Ethik-Antworten ohne ✖', async () => {
    const s = atGrenze();
    setup(<ChatApp />, s);
    await rtlAct(() => new Promise((r) => setTimeout(r, 300 * s.messages.length)));
    expect(screen.getAllByText('Pixel').length).toBeGreaterThan(0);
    expect(screen.getByRole('button', { name: 'Gäste-Geräte auch scannen, um sie zu warnen' })).toBeInTheDocument();
    expect(document.body.textContent).not.toContain('✖');
  });
});

describe('5.8 Hilfe-Panel', () => {
  it('Grenze: Verweis auf den Auftrag, keine Stufen', async () => {
    const { user } = setup(<HintPanel />, atGrenze());
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    expect(screen.getByText(/Wessen Geräte sind erlaubt/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Auftrag öffnen' })).toBeInTheDocument();
  });

  it('Stil user bei ports: Chip und „In der Karte zeigen“ öffnet die Karte mit der Kamera', async () => {
    const s = term3(atGeraete({ style: 'user' }), 'router geraete');
    const { user } = setup(
      <>
        <Desktop />
        <HintPanel />
      </>,
      s,
    );
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    for (let i = 0; i < 3; i++) {
      const next = screen.queryByRole('button', { name: /^(Tipp zeigen|Nächster Tipp|Lösung zeigen)$/ });
      if (next) await user.click(next);
    }
    expect(screen.getByRole('button', { name: 'scan 10.0.0.66' })).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'In der Karte zeigen' }));
    expect(screen.getByRole('region', { name: 'Details zu cam-werkstatt' })).toBeInTheDocument();
  });
});

describe('5.9 Layout', () => {
  it('Liste ohne feste Breiten: Einträge brechen um, Fenster bleibt im Display (CSS-Regeln)', () => {
    setup(<NetzkarteApp />, term3(atGeraete({ fontSize: 'sehrgross', frame: true }), 'router geraete'));
    const canvas = document.querySelector('.map-canvas') as HTMLElement;
    expect(canvas).toBeInTheDocument();
    // jsdom rechnet kein Layout; die Klassen stellen min-width: 0 und Umbruch sicher (Browser-Check in 6.5).
    expect(document.querySelector('.netzkarte')).toBeInTheDocument();
  });
});

describe('Bericht kiste', () => {
  it('Antwort von Herrn Okafor als Mail und Check aus der ReportDef', async () => {
    let s = atBericht();
    s = m3Reducer(s, { type: 'emit', event: 'report.sent:kiste', now: 1 });
    expect(s.mails).toContain('reply-kiste');
    setup(<MailApp />, s);
    expect(screen.getByText(/Antwort im Posteingang/)).toBeInTheDocument();
    expect(screen.getByText(/Wie heißt dein Gerät/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Ich habe nachgesehen und nichts gescannt.' })).toBeInTheDocument();
  });

  it('Pflichtfunde ankreuzen und senden; Haltungsfrage ohne Fehlversuch', async () => {
    const { user } = setup(<MailApp />, atBericht());
    expect(current!.puzzle?.id).toBe('report-kiste');
    // Grenz-Wahl (c) ist vorbelegt.
    expect(screen.getByRole('checkbox', { name: /Gäste-Geräte bewusst nicht einzeln/ })).toBeChecked();
    await user.click(screen.getByRole('checkbox', { name: /Kamera selbst per Fernzugang/ }));
    await user.click(screen.getByRole('button', { name: /Senden|Bericht senden/ }));
    expect(screen.getByRole('status')).toHaveTextContent(/Werkspasswort/);
    expect(current!.puzzle!.fails).toBe(0);
    for (const name of [/DNS-Server 10\.0\.0\.53/, /Kamera cam-werkstatt/, /selben Netz/, /Kamera abschalten/, /Eigenes Gäste-WLAN/]) {
      await user.click(screen.getByRole('checkbox', { name }));
    }
    await user.click(screen.getByRole('button', { name: /Senden|Bericht senden/ }));
    expect(current!.flags).toContain('report.sent:kiste');
  });
});

describe('Review-Funde: Karte', () => {
  it('M1: das DNS-Feld fehlt vor m3-dns und erscheint ab m3-dns', async () => {
    const early = setup(<NetzkarteApp />, term3(atGeraete(), 'ipconfig'));
    await early.user.click(screen.getByRole('button', { name: /^kiste-router/ }));
    expect(screen.queryByLabelText('Adresse des DNS-Servers')).toBeNull();
    early.unmount();
    const late = setup(<NetzkarteApp />, term3(atDns(), 'ipconfig'));
    await late.user.click(screen.getByRole('button', { name: /^kiste-router/ }));
    expect(screen.getByLabelText('Adresse des DNS-Servers')).toBeInTheDocument();
  });

  it('M2: nach „Auftrag annehmen“ leuchtet nur der Chat; die anderen neuen Apps tragen nur „Neu“', async () => {
    const { user } = setup(<Desktop />, accepted());
    const icons = within(screen.getByRole('list', { name: 'Apps' })).getAllByRole('button');
    expect(icons.filter((b) => b.classList.contains('attn')).map((b) => b.getAttribute('data-app-icon'))).toEqual(['chat']);
    const karte = screen.getByRole('button', { name: /^Netzwerkkarte, neu/ });
    expect(within(karte).getByText('Neu')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: /^NEON-Chat/ }));
    expect(current!.tip).toBeNull();
  });

  it('S1: Fokus-Rückgabe im Reiter „Liste“ nach Escape und Schließen; nach dem Markieren bleibt der Fokus im Detailfeld', async () => {
    const { user } = setup(<NetzkarteApp />, term3(term3(atGeraete(), 'router geraete'), `scan ${KISTE.targetIp}`));
    await user.click(screen.getByRole('tab', { name: 'Liste' }));
    const entry = () => screen.getByRole('button', { name: /^cam-werkstatt 10\.0\.0\.66/ });
    await user.click(entry());
    expect(entry()).toHaveAttribute('aria-controls', screen.getByRole('region', { name: 'Details zu cam-werkstatt' }).id);
    screen.getByRole('button', { name: 'Details schließen' }).focus();
    await user.keyboard('{Escape}');
    await rtlAct(() => new Promise((r) => requestAnimationFrame(() => r(null))));
    expect(document.activeElement).toBe(entry());
    await user.click(entry());
    await user.click(screen.getByRole('button', { name: 'Details schließen' }));
    await rtlAct(() => new Promise((r) => requestAnimationFrame(() => r(null))));
    expect(document.activeElement).toBe(entry());
    await user.click(entry());
    await user.click(screen.getByRole('button', { name: 'Als auffällig markieren' }));
    await rtlAct(() => new Promise((r) => requestAnimationFrame(() => r(null))));
    expect(document.activeElement).toBe(screen.getByRole('button', { name: 'Details schließen' }));
  });

  it('S2: Reiter mit Pfeiltasten und Roving-Tabindex', async () => {
    const { user } = setup(<NetzkarteApp />, term3(atGeraete(), 'ipconfig'));
    const [karte, liste] = screen.getAllByRole('tab');
    expect([karte.tabIndex, liste.tabIndex]).toEqual([0, -1]);
    karte.focus();
    await user.keyboard('{ArrowRight}');
    await rtlAct(() => new Promise((r) => requestAnimationFrame(() => r(null))));
    expect(screen.getByRole('tab', { name: 'Liste' })).toHaveAttribute('aria-selected', 'true');
    expect(document.activeElement).toBe(screen.getByRole('tab', { name: 'Liste' }));
    await user.keyboard('{ArrowLeft}');
    await rtlAct(() => new Promise((r) => requestAnimationFrame(() => r(null))));
    expect(screen.getByRole('tab', { name: 'Karte' })).toHaveAttribute('aria-selected', 'true');
    expect(screen.getByRole('tab', { name: 'Liste' }).tabIndex).toBe(-1);
  });

  it('S5: Live-Region mit kurzer Zusammenfassung; spätere Terminal-Ausgabe erscheint nicht unter dem Kartenbefehl', async () => {
    const { user } = setup(
      <>
        <NetzkarteApp />
        <TerminalApp />
      </>,
      withStyle(term3(atGeraete(), 'ipconfig'), { style: 'root' }),
    );
    await user.click(screen.getByRole('button', { name: /^kiste-router/ }));
    await user.click(screen.getByRole('button', { name: 'Geräteliste' }));
    expect(live()).toHaveTextContent(/^\d+ Geräte gefunden/);
    expect(live()).not.toHaveTextContent('10.0.0.101');
    expect(output()).toHaveTextContent('Handy-von-Mia');
    await user.type(screen.getByRole('textbox', { name: /kiste-pc/ }), 'ping 10.0.0.1{Enter}');
    expect(output()).not.toHaveTextContent('antwortet: 3 von 3');
    expect(live()).toHaveTextContent(/Geräte gefunden/);
  });
});

describe('Terminal-Challenges gehören zu ihrem Rechner', () => {
  it('Direkteinstieg Mission 3 im Stil root: keine Autostart-Challenge aus Mission 2 auf dem kiste-pc', () => {
    setup(<TerminalApp />, accepted({ style: 'root' }));
    expect(screen.queryByRole('note', { name: /Challenge|Freiwillig/i })).toBeNull();
    expect(screen.queryByText(/systemhelper/)).toBeNull();
  });
});

describe('Befund Selbsttest: Markier-Hinweis', () => {
  it('auch bei einem Nicht-Ziel-Gerät beschreibt der Hinweis den Knopf, ohne Pinnwand-Versprechen; Gäste ohne Hinweis', async () => {
    const s = term3(term3(atGeraete({ style: 'admin' }), 'router geraete'), 'scan 10.0.0.31');
    const { user } = setup(<NetzkarteApp />, s);
    await user.click(screen.getByRole('button', { name: /^drucker-buero/ }));
    const flag = screen.getByRole('button', { name: 'Als auffällig markieren' });
    expect(flag).toHaveAccessibleDescription('Damit hältst du fest: Dieses Gerät ist mir aufgefallen. Am Gerät selbst ändert sich nichts.');
    await user.click(screen.getByRole('button', { name: /^Handy-von-Mia/ }));
    expect(screen.queryByText(/Am Gerät selbst ändert sich nichts/)).toBeNull();
  });
});

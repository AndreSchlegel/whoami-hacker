/** Neon-Optik in der Oberfläche (add-neon-optik 3.1–3.5, 4.1, 4.3; Capabilities `app-icons`, `attention-highlight`). */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { GameProvider } from '../engine/GameContext';
import type { AppId, GameState } from '../engine/types';
import { beforeDesktop, missionStart, readAllBut } from '../test/states';
import { beatOf, playAll } from '../test/story';
import { Desktop } from './Desktop';
import { Phone } from './Phone';
import { HintPanel } from './HintPanel';
import { MailApp } from './apps/Mail';
import { ICONS } from './icons';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readdirSync, readFileSync } from 'node:fs';


const css: string = readFileSync('src/ui/styles.css', 'utf8');
const plain = css.replace(/\/\*[\s\S]*?\*\//g, '');
/** Alle Regeln als [Selektor, Deklarationen], @media/@supports-Blöcke aufgelöst. */
const rules = [...plain.matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]] as const);

function setup(node: ReactNode, state: GameState) {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider initial={state}>{node}</GameProvider>) };
}

let all: GameState[] | null = null;
const ALL = () => (all ??= playAll());
/** Letzter Stand von Mission 4: alle Apps freigeschaltet, nichts mehr neu. */
const everything = (): GameState => {
  const s = ALL()[ALL().length - 1];
  return { ...readAllBut(s), readMails: [...s.mails], tip: null, overlay: null, newApps: [], newHandbook: [], cluesSeen: s.clues.length };
};
const iconOf = (el: Element | null) => el?.querySelector<SVGElement>('svg.app-icon')?.dataset.icon;

describe('3.1 Symbole an Desktop, Fenstertitel und Taskleiste', () => {
  it('jede freigeschaltete App: Kachel mit Symbol der App, Name bleibt sichtbar', () => {
    const s = everything();
    setup(<Desktop />, s);
    const apps = screen.getByRole('list', { name: 'Apps' });
    const btns = within(apps).getAllByRole('button');
    // Auch Passwort-Werkstatt, Passwort-Manager, Lexikon und Fernwartung; Dateien, Karte und Kryptolabor liegen darin.
    for (const b of btns) {
      const id = b.getAttribute('data-app-icon') as AppId;
      const svg = b.querySelector<SVGElement>('.icon > svg.app-icon')!;
      expect(svg.dataset.icon).toBe(id);
      expect(svg.classList.contains('app-icon--tile')).toBe(true);
      expect(svg.classList.contains(`app-icon--${ICONS[id].group}`)).toBe(true);
      expect(svg.closest('[aria-hidden="true"]')).not.toBeNull();
      expect(b.textContent?.trim().length).toBeGreaterThan(0);
    }
    expect(btns.map((b) => b.getAttribute('data-app-icon')).sort()).toEqual(expect.arrayContaining(['fernwartung', 'lexikon', 'pwmanager', 'werkstatt']));
  });

  it('Terminal und Mail: Titel und Fensterknopf mit Symbol vor dem Namen; Namen unverändert', async () => {
    const { user } = setup(<Desktop />, everything());
    const apps = screen.getByRole('list', { name: 'Apps' });
    await user.click(within(apps).getByRole('button', { name: 'Terminal' }));
    await user.click(within(apps).getByRole('button', { name: 'Mail' }));
    for (const [name, id] of [['Terminal', 'terminal'], ['Mail', 'mail']] as const) {
      const win = screen.getByRole('region', { name });
      const title = win.querySelector('.window-title')!;
      expect(iconOf(title)).toBe(id);
      // Symbol vor dem Namen und außerhalb von <h2>
      const heading = within(win).getByRole('heading', { level: 2, name });
      expect(heading.querySelector('svg')).toBeNull();
      expect(title.querySelector('svg.app-icon')!.compareDocumentPosition(heading) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      expect(within(win).getByRole('button', { name: `${name} schließen` })).toBeInTheDocument();
      const nav = screen.getByRole('navigation', { name: 'Offene Fenster' });
      const btn = within(nav).getByRole('button', { name });
      expect(iconOf(btn)).toBe(id);
      expect(btn.querySelector('svg')!.getAttribute('aria-hidden')).toBe('true');
      expect(btn.querySelector('svg')!.nextElementSibling).toHaveTextContent(name);
    }
  });

  it('„Neu“ und Zahl bleiben sichtbar und im Namen, das Symbol überdeckt sie nicht', () => {
    const s = ALL().find((x) => beatOf(x) === 'm2-bericht')!;
    setup(<Desktop />, { ...readAllBut(s, ['nyx']), tip: null });
    const chat = document.querySelector<HTMLElement>('[data-app-icon="chat"]')!;
    expect(chat).toHaveAccessibleName(/, 1 ungelesene Nachricht$/);
    expect(chat.querySelector('.count')).not.toBeNull();
    // Befund Selbsttest: Die Zahl sitzt oben rechts auf dem Symbol, nach dem SVG (wird darüber gezeichnet), nie im SVG.
    expect(chat.querySelector('svg .count')).toBeNull();
    const count = chat.querySelector('.icon > .count')!;
    const svg = chat.querySelector('.icon > svg')!;
    expect(svg.compareDocumentPosition(count) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    const mail = screen.getByRole('button', { name: /^Mail, neu/ });
    expect(mail.querySelector('.badge')).toBeVisible();
    // Befund Selbsttest: „Neu“ sitzt wie die Zahl auf der Kachel (nach dem SVG, also darüber), nie im SVG.
    expect(mail.querySelector('svg .badge')).toBeNull();
    const mailSvg = mail.querySelector('.icon > svg')!;
    expect(mailSvg.compareDocumentPosition(mail.querySelector('.icon > .badge')!) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});

describe('3.3 Smartphone im Prolog', () => {
  it('Nachrichten, Browser und NEON zeigen Symbole aus demselben Satz; Browser wie auf dem Desktop', () => {
    setup(<Phone />, readAllBut(beforeDesktop()));
    const ids = ['messages', 'phoneBrowser', 'neon'];
    const tiles = [...document.querySelectorAll('.phone-icon')];
    expect(tiles.map(iconOf)).toEqual(ids);
    for (const t of tiles) expect(t.querySelector('svg')!.classList.contains('app-icon--tile')).toBe(true);
    expect(ICONS.phoneBrowser.paths).toEqual(ICONS.browser.paths);
    expect(ICONS.phoneBrowser.group).toBe(ICONS.browser.group);
  });
});

describe('3.4 Bediensymbole: Textfarbe, kein Schein', () => {
  it('Hilfe-Knopf: Glühbirne statt 💡, Name „Hilfe“', () => {
    setup(<HintPanel />, missionStart());
    const btn = screen.getByRole('button', { name: 'Hilfe' });
    expect(btn.textContent).not.toMatch(/💡/);
    expect(btn.querySelector('svg.app-icon--ui[data-icon="help"]')).not.toBeNull();
  });

  it('Geräte-Kennung: Notebook bzw. Pfeile als Bediensymbol', () => {
    setup(<Desktop />, everything());
    const dev = document.querySelector('.taskbar-device')!;
    expect(dev.querySelector('svg.app-icon--ui[data-icon="device"]')).not.toBeNull();
    expect(dev.textContent).not.toMatch(/💻|⇄/);
  });

  it('Reiter „Bericht verfassen“: Blatt mit Haken, Name unverändert', () => {
    setup(<MailApp />, ALL().find((x) => beatOf(x) === 'm2-bericht')!);
    const tab = screen.getByRole('tab', { name: 'Bericht verfassen', selected: true });
    expect(tab.querySelector('svg.app-icon--ui[data-icon="report"]')).not.toBeNull();
    for (const other of screen.getAllByRole('tab').filter((t) => t !== tab)) expect(other.querySelector('svg')).toBeNull();
  });

});

describe('Fern-Fenster: Symbol behält die Gruppenfarbe (app-icons „Keine Verwechslung mit dem fremden Gerät“)', () => {
  it('Terminal auf ag-pc: Fenster mit Akzent, Symbol weiter in Gruppe Werkzeuge', async () => {
    const s = ALL().find((x) => beatOf(x) === 'm2-finden')!;
    const { user } = setup(<Desktop />, { ...s, tip: null });
    await user.click(within(screen.getByRole('list', { name: 'Apps auf ag-pc' })).getByRole('button', { name: /^Terminal/ }));
    const win = screen.getByRole('region', { name: 'Terminal – auf ag-pc' });
    expect(win.closest('.window.remote')).not.toBeNull();
    const svg = win.querySelector<SVGElement>('.rdp-app-title svg.app-icon')!;
    expect(svg.dataset.icon).toBe('terminal');
    expect(svg.getAttribute('class')).toBe('app-icon app-icon--werkzeug app-icon--inline');
  });

  it('CSS: keine .remote-Regel greift auf Symbole oder setzt --icon-c; Symbole färben über --icon-c, nicht über die Titelfarbe', () => {
    for (const [sel, body] of rules.filter(([sel]) => /\.remote/.test(sel))) {
      expect(sel).not.toMatch(/\.app-icon|svg|\.icon\b/);
      expect(body, sel).not.toMatch(/--icon-c/);
    }
    for (const g of ['komm', 'web', 'wissen', 'werkzeug', 'sicherheit']) expect(rules.find(([sel]) => sel === `.app-icon--${g}`)?.[1]).not.toMatch(/currentColor/);
  });
});

describe('3.5 Gleich in jedem Spielstil', () => {
  it.each(['user', 'admin', 'root'] as const)('%s: dieselben Symbole auf Desktop und in der Taskleiste', async (style) => {
    const s = everything();
    const { user } = setup(<Desktop />, { ...s, settings: { ...s.settings, style } });
    const apps = screen.getByRole('list', { name: 'Apps' });
    const tiles = [...apps.querySelectorAll<SVGElement>('svg.app-icon')];
    expect(tiles.length).toBe(within(apps).getAllByRole('button').length);
    for (const t of tiles) expect(t.getAttribute('class')).toBe(`app-icon app-icon--${ICONS[t.dataset.icon as AppId].group} app-icon--tile`);
    await user.click(within(apps).getByRole('button', { name: /^Mail/ }));
    const nav = screen.getByRole('navigation', { name: 'Offene Fenster' });
    expect(nav.querySelector('.taskbar-win svg')!.getAttribute('class')).toBe('app-icon app-icon--komm app-icon--inline');
  });
});

describe('3.6 Keine App-Emoji mehr in der Oberfläche', () => {
  /** Frühere App-Symbole und die ersetzten Bediensymbole. */
  const APP_CHARS = /✉|📖|🌐|📌|🔧|🗂|🖧|🔐|🗝|📚|💬|💻|⇄|💡|◆|>_/gu;
  /** Bewusst Text geblieben (design.md D6a): Datei → erlaubte Zeichen. Alles andere ist ein Fund. */
  const ALLOWED: Record<string, string[]> = {
    'src/ui/Feedback.tsx': ['💡'], // Marke vor Tipp-Texten, keine App
    'src/content/de/ui/m1.ts': ['💡'], // check.tipYes/tipNo: Tipp im Selbstcheck, keine App
    'src/ui/apps/mail/ReportCompose.tsx': ['💬'], // Rückmeldung von Nyx im Bericht, keine App
  };
  const files = (dir: string): string[] =>
    (readdirSync(dir, { withFileTypes: true }) as Array<{ name: string; isDirectory: () => boolean }>).flatMap((e) =>
      e.isDirectory() ? files(`${dir}/${e.name}`) : e.name.endsWith('.tsx') && !e.name.includes('.test.') ? [`${dir}/${e.name}`] : [],
    );

  it('src/ui/**/*.tsx und content/de/ui: keine App-Zeichen außer den dokumentierten Ausnahmen, kein Feld icon', () => {
    const uiTexts = (readdirSync('src/content/de/ui') as string[]).map((f) => `src/content/de/ui/${f}`);
    expect(uiTexts.length).toBeGreaterThan(5);
    const all = [...files('src/ui'), ...uiTexts];
    expect(all.length).toBeGreaterThan(40);
    for (const f of all) {
      const src: string = readFileSync(f, 'utf8');
      const hits = [...new Set(src.match(APP_CHARS) ?? [])].filter((c) => !(ALLOWED[f] ?? []).includes(c));
      expect(hits, f).toEqual([]);
      expect(src, f).not.toMatch(/\bicon: '/);
    }
  });

  it('NEON-Website-Logo zeigt das Raute-Symbol der App NEON (Review S6)', () => {
    const src: string = readFileSync('src/ui/apps/pages.tsx', 'utf8');
    expect(src.match(/<AppIcon app="neon" plain \/> NEON/g)).toHaveLength(2);
  });

  it('jede Ausnahme wird noch gebraucht (Liste veraltet nicht)', () => {
    for (const [f, chars] of Object.entries(ALLOWED)) for (const c of chars) expect(readFileSync(f, 'utf8'), `${f}: ${c}`).toContain(c);
  });
});

describe('4.1 Neon-Stil: ruhiger Schein, klar getrennt von der Hervorhebung', () => {
  const iconRules = rules.filter(([sel]) => /\.app-icon/.test(sel));

  it('Regeln für .app-icon ohne outline, box-shadow, animation und transition', () => {
    expect(iconRules.length).toBeGreaterThan(3);
    for (const [sel, body] of iconRules) expect(body, sel).not.toMatch(/outline|box-shadow|animation|transition/);
  });

  it('Glow: 2 px an der Kachel, 1 px inline, nur als drop-shadow an den Linien', () => {
    const base = rules.find(([sel]) => sel === '.app-icon')![1];
    expect(base).toMatch(/filter:\s*drop-shadow\(0 0 2px color-mix\(in srgb, var\(--icon-c\) 60%, transparent\)\)/);
    const inline = rules.find(([sel]) => sel === '.app-icon--inline')![1];
    expect(inline).toMatch(/filter:\s*drop-shadow\(0 0 1px color-mix\(in srgb, var\(--icon-c\) 60%, transparent\)\)/);
  });

  it('fünf Gruppen setzen --icon-c aus den Theme-Tokens', () => {
    for (const [g, c] of [['komm', 'cyan'], ['web', 'sky'], ['wissen', 'magenta'], ['werkzeug', 'lime'], ['sicherheit', 'violet']])
      expect(plain).toMatch(new RegExp(`\\.app-icon--${g} \\{ --icon-c: var\\(--c-${c}\\); \\}`));
  });

  it('Effekte aus, forced-colors und Bediensymbole: filter none', () => {
    expect(rules.find(([sel]) => sel === '.no-effects .app-icon')?.[1]).toMatch(/filter:\s*none/);
    const forced = /@media \(forced-colors: active\) \{([\s\S]*?)\n\}/.exec(plain)?.[1] ?? '';
    expect(forced).toMatch(/\.app-icon \{[^}]*filter:\s*none/);
    expect(forced).toMatch(/\.app-icon \{[^}]*color:\s*currentColor/);
    expect(forced).toMatch(/\.icon \{[^}]*border-color:\s*ButtonBorder/);
  });

  it('CSS: Bediensymbole erben die Textfarbe und haben keinen Filter', () => {
    const ui = rules.filter(([sel]) => sel.split(',').map((x) => x.trim()).includes('.app-icon--ui'));
    expect(ui.length).toBeGreaterThan(0);
    expect(ui.some(([, b]) => /filter:\s*none/.test(b))).toBe(true);
    expect(ui.some(([, b]) => /color:\s*currentColor/.test(b))).toBe(true);
    for (const [, b] of ui) expect(b).not.toMatch(/--icon-c|drop-shadow/);
  });
  it('kein .attn- oder .tip-target-Selektor verändert .app-icon', () => {
    for (const [sel] of rules) if (/\.app-icon/.test(sel)) expect(sel).not.toMatch(/\.attn|\.tip-target|:hover|:focus/);
    // Auch nicht über Umwege (Review S5): kein svg, keine Kachel .icon, kein filter oder --icon-c an der Hervorhebung.
    const highlight = rules.filter(([sel]) => /\.attn|\.tip-target/.test(sel));
    expect(highlight.length).toBeGreaterThan(3);
    for (const [sel, body] of highlight) {
      expect(sel).not.toMatch(/svg|\.icon\b|\.app-icon|path/);
      expect(body, sel).not.toMatch(/filter|--icon-c/);
    }
  });

  it('Reihenfolge und „Bewegung reduzieren“: Bediensymbole überschreiben den Schein, reduzierte Bewegung lässt ihn stehen (Review K4)', () => {
    const idx = (sel: string) => rules.findIndex(([s]) => s === sel);
    expect(idx('.app-icon')).toBeGreaterThanOrEqual(0);
    expect(idx('.app-icon--ui')).toBeGreaterThan(idx('.app-icon'));
    expect(idx('.app-icon--inline')).toBeGreaterThan(idx('.app-icon'));
    for (const m of plain.matchAll(/@media \(prefers-reduced-motion: reduce\)\s*\{([\s\S]*?)\n\}/g)) expect(m[1]).not.toMatch(/\.app-icon|filter/);
  });

  it('der Hinweis-Rahmen bleibt deutlich stärker: 3-px-Umriss, Schein ≥ 0,7 rem, Puls', () => {
    const attn = rules.find(([sel]) => sel === '.attn, .tip-target')![1];
    expect(attn).toMatch(/outline:\s*3px solid var\(--c-attn\)/);
    expect(attn).toMatch(/box-shadow:\s*0 0 0\.7rem/);
    expect(attn).toMatch(/animation:\s*attn-pulse/);
  });
});

describe('4.3 Symbol-Schein ist keine Hervorhebung (attention-highlight)', () => {
  it('Desktop ohne Neues: kein Symbol trägt attn', () => {
    setup(<Desktop />, everything());
    expect(document.querySelector('.desktop-icons .attn')).toBeNull();
    expect(document.querySelectorAll('.desktop-icons svg.app-icon').length).toBeGreaterThan(8);
  });

  it('Tipp-Ziel Chat: nur die Kachel hat attn, das SVG dieselben Klassen wie ohne Hervorhebung', () => {
    const s = everything();
    const r = setup(<Desktop />, s);
    const before = document.querySelector('[data-app-icon="chat"] svg')!.getAttribute('class');
    r.unmount();
    setup(<Desktop />, { ...s, tip: 'tip.m4.grenze' });
    const chat = document.querySelector('[data-app-icon="chat"]')!;
    expect(chat.classList.contains('attn')).toBe(true);
    expect(document.querySelectorAll('.desktop-icons .attn')).toHaveLength(1);
    expect(chat.querySelector('svg')!.getAttribute('class')).toBe(before);
    expect(chat.querySelector('svg .attn, svg.attn')).toBeNull();
  });

  /** Klassen aller Symbole je App, um Zustände zu vergleichen. */
  const svgClasses = () =>
    Object.fromEntries([...document.querySelectorAll<SVGElement>('.desktop-icons svg.app-icon')].map((e) => [e.dataset.icon, e.getAttribute('class')]));

  it('Mehrere neue Apps: höchstens ein Hervorhebungsrahmen, Symbole unverändert wie ohne Neues', () => {
    const calm = everything();
    const r = setup(<Desktop />, calm);
    const reference = svgClasses();
    r.unmount();
    const s = { ...calm, newApps: ['browser', 'pinnwand', 'werkstatt'] as AppId[] };
    expect(s.newApps.length).toBeGreaterThan(1);
    const r2 = setup(<Desktop />, s);
    expect(document.querySelectorAll('.desktop-icons .badge').length).toBeGreaterThanOrEqual(3);
    expect(document.querySelectorAll('.desktop-icons .attn').length).toBeLessThanOrEqual(1);
    expect(svgClasses()).toEqual(reference);
    r2.unmount();
    // Mit ungelesener Nachricht leuchtet genau ein Symbol (der Chat); die Symbole bleiben trotzdem gleich.
    setup(<Desktop />, { ...readAllBut(s, ['nyx']), readMails: [...s.mails] });
    const lit = document.querySelectorAll('.desktop-icons .attn');
    expect(lit).toHaveLength(1);
    expect(lit[0].getAttribute('data-app-icon')).toBe('chat');
    expect(svgClasses()).toEqual(reference);
  });
});

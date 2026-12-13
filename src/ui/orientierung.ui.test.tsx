/** Orientierung und Hinweise (Change `add-orientierung-und-hinweise`): Komponententests. */
import { act as rtlAct, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { GameProvider, useGame } from '../engine/GameContext';
import { HintPanel } from './HintPanel';
import { ChatApp } from './apps/Chat';
import { loadLocal } from '../engine/persistence';
import type { GameState } from '../engine/types';
import { Desktop } from './Desktop';
import { Phone } from './Phone';
import { colors, contrastRatio } from './theme';
import { atNyx, missionStart, phoneStart, readAllBut } from '../test/states';
import { M4_INPUT, M4_STEPS, directM4 } from '../test/m4';
import { playAll, beatOf } from '../test/story';
import { saveLocal } from '../engine/persistence';
import { App } from './App';
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

const css: string = readFileSync('src/ui/styles.css', 'utf8');
/** Regeln als [Selektor, Deklarationen], Kommentare entfernt. */
const rules = [...css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(/([^{}]+)\{([^{}]*)\}/g)].map((m) => [m[1].trim(), m[2]] as const);

function setup(ui: ReactNode, state?: GameState) {
  const user = userEvent.setup();
  const utils = render(<GameProvider initial={state}>{ui}</GameProvider>);
  return { user, ...utils };
}
const saved = (): GameState => loadLocal()!;

/** Hängt n weitere Nachrichten an eine Unterhaltung (ungelesen). */
function withNyxMessages(s: GameState, n: number): GameState {
  const extra = Array.from({ length: n }, (_, i) => ({ id: `extra${i}`, conv: 'nyx' as const, textId: 'nyx.hello' as const }));
  return { ...readAllBut(s), messages: [...s.messages, ...extra] };
}
const icons = () => screen.getByRole('list', { name: 'Apps' });

describe('2 Zahl ungelesener Nachrichten (attention-highlight)', () => {
  it('2.1 Mail öffnen → Zahl verschwindet (die vorgewählte neueste Mail gilt als gelesen)', async () => {
    const s = readAllBut(missionStart());
    const { user } = setup(<Desktop />, { ...s, tip: null, newApps: [] });
    const mail = within(icons()).getByRole('button', { name: /^Mail/ });
    expect(mail).toHaveAccessibleName('Mail, 1 ungelesene Mail');
    expect(within(mail).getByText('1')).toHaveClass('count');
    await user.click(mail);
    const after = within(icons()).getByRole('button', { name: /^Mail/ });
    expect(after).toHaveAccessibleName('Mail');
    expect(after.querySelector('.count')).toBeNull();
    expect(saved().readMails).toContain('auftrag');
  });

  it('2.1 Kiste-Postfach erzeugt keine Zahl', () => {
    let s = directM4();
    s = M4_STEPS.accept(s);
    s = { ...s, readMails: [...s.mails] };
    setup(<Desktop />, { ...s, tip: null, flags: [...s.flags, 'm4.postfach'] });
    expect(within(icons()).getByRole('button', { name: /^Mail/ }).querySelector('.count')).toBeNull();
  });

  it.each([
    [0, null],
    [2, '2'],
    [12, '9+'],
  ])('2.2 NEON-Chat mit %i ungelesenen Nachrichten zeigt %s', (n, shown) => {
    const s = withNyxMessages(missionStart(), n);
    setup(<Desktop />, { ...s, tip: null });
    const chat = within(icons()).getByRole('button', { name: /^NEON-Chat/ });
    expect(chat.querySelector('.count')?.textContent ?? null).toBe(shown);
    expect(chat).not.toHaveTextContent('✉');
  });

  it.each([
    [0, null],
    [2, '2'],
    [12, '9+'],
  ])('2.2 Mail mit %i ungelesenen Mails zeigt %s', (n, shown) => {
    const s = readAllBut(missionStart());
    const mails = n === 0 ? [] : Array.from({ length: n }, (_, i) => ['auftrag', 'ag-anfrage', 'kiste-anfrage', 'kiste-uebergabe', 'kiste-frage'][i % 5]);
    // Nur echte IDs; für die Zählung reicht die Länge (Duplikate zählen hier wie Mails).
    setup(<Desktop />, { ...s, tip: null, mails, readMails: [] });
    const mail = within(icons()).getByRole('button', { name: /^Mail/ });
    expect(mail.querySelector('.count')?.textContent ?? null).toBe(shown);
  });

  it.each([
    [0, null],
    [2, '2'],
    [12, '9+'],
  ])('2.2 Smartphone: NEON-App mit %i ungelesenen Nachrichten zeigt %s', (n, shown) => {
    const s = withNyxMessages(atNyx(), n);
    setup(<Phone />, { ...s, newApps: [] });
    const neon = screen.getByRole('button', { name: /^NEON/ });
    expect(neon.querySelector('.count')?.textContent ?? null).toBe(shown);
  });

  it('2.2 Smartphone: Nachrichten-App zeigt Aylas ungelesene Nachrichten', () => {
    setup(<Phone />, phoneStart());
    const msgs = screen.getByRole('button', { name: /^Nachrichten/ });
    expect(msgs.querySelector('.count')?.textContent).toBe('2');
    expect(msgs).toHaveAccessibleName('Nachrichten, neu, 2 ungelesene Nachrichten');
  });

  it('2.2 Chat-Menü am Smartphone: Zahl statt „neu“ je Unterhaltung', async () => {
    const s = readAllBut(atNyx(), ['nyx']);
    const { user } = setup(<Phone />, { ...s, newApps: [] });
    await user.click(screen.getByRole('button', { name: /^NEON/ }));
    const nyx = screen.getByRole('button', { name: /^Nyx,/ });
    expect(nyx).toHaveAccessibleName('Nyx, 1 ungelesene Nachricht');
    expect(within(nyx).queryByText('neu')).toBeNull();
  });

  it('2.3 Zugänglicher Name mit Zahl in Worten: „NEON-Chat, 3 ungelesene Nachrichten“', () => {
    const s = withNyxMessages(missionStart(), 3);
    setup(<Desktop />, { ...s, tip: null, newApps: [] });
    expect(within(icons()).getByRole('button', { name: /^NEON-Chat/ })).toHaveAccessibleName('NEON-Chat, 3 ungelesene Nachrichten');
  });

  it('2.4 CSS .count: ruhig, ohne Rot und Warnfarbe, ohne Animation, Kontrast ≥ 4,5:1', () => {
    const count = rules.filter(([sel]) => /(^|[\s,])\.count\b/.test(sel));
    expect(count.length).toBeGreaterThan(0);
    for (const [sel, body] of count) {
      expect(body, sel).not.toMatch(/animation|transition/);
      expect(body, sel).not.toMatch(/--c-(danger|warn|magenta)/);
    }
    const main = count.find(([sel]) => sel === '.count')![1];
    expect(main).toMatch(/background:\s*var\(--c-panel2\)/);
    expect(main).toMatch(/color:\s*var\(--c-text\)/);
    expect(contrastRatio(colors.text, colors.panel2)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.cyan, colors.panel2)).toBeGreaterThanOrEqual(3);
  });
});

describe('3 Vorrang-Regel (attention-highlight)', () => {
  const ALL = playAll();

  it('3.4 Story-Treiber p2-phone bis m4-neon: je Zustand höchstens ein leuchtendes Symbol', () => {
    for (const st of ALL) {
      const desktop = !beatOf(st)!.startsWith('p');
      const r = render(<GameProvider initial={st}>{desktop ? <Desktop /> : <Phone />}</GameProvider>);
      const lit = r.container.querySelectorAll(desktop ? '.desktop-icons .attn' : '.phone-icon.attn, .notification.attn');
      expect(lit.length, `${beatOf(st)}`).toBeLessThanOrEqual(1);
      r.unmount();
    }
  });

  it('3.6 Vorrang-Regel nach dem Neuladen: Tipp weg, drei neue Apps, ungelesener Chat → nur der Chat leuchtet, Zahl stimmt', async () => {
    const base = ALL.find((x) => beatOf(x) === 'm3-profile')!;
    const s: GameState = {
      ...readAllBut(base, ['nyx']),
      readMails: [...base.mails],
      tip: null,
      apps: [...new Set([...base.apps, 'pinnwand', 'werkstatt'] as const)],
      newApps: ['browser', 'pinnwand', 'werkstatt'],
      newHandbook: [],
    };
    saveLocal(s);
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    const list = await screen.findByRole('list', { name: 'Apps' });
    const lit = list.querySelectorAll('.attn');
    expect(lit).toHaveLength(1);
    expect(lit[0]).toHaveAttribute('data-app-icon', 'chat');
    expect(within(list).getByRole('button', { name: /^NEON-Chat/ }).querySelector('.count')?.textContent).toBe('1');
    expect(within(list).getAllByText('Neu')).toHaveLength(3);
  });

  it('3.7 Vorrang-Regel: Handbuch-Symbol „Neu“ bei neuen Einträgen, ohne Leuchten', () => {
    const base = readAllBut(missionStart());
    setup(<Desktop />, { ...base, readMails: [...base.mails], tip: null, newApps: [], newHandbook: ['prozesse' as never] });
    const hb = within(icons()).getByRole('button', { name: /^Handbuch/ });
    expect(hb).toHaveAccessibleName('Handbuch, neue Einträge');
    expect(within(hb).getByText('Neu')).toBeInTheDocument();
    expect(hb).not.toHaveClass('attn');
  });

  it('3.8 CSS: kein „infinite“ an .attn, .tip-target, .glow3, .count und den Hack-Meldungen; .glow entfernt', () => {
    const watched = /(^|[\s,])\.(attn|tip-target|glow3|count|hack-banner|term-hack|krypto-hack|rank-name)\b/;
    for (const [sel, body] of rules.filter(([sel]) => watched.test(sel))) expect(body, sel).not.toMatch(/infinite/);
    expect(rules.some(([sel]) => /(^|[\s,])\.glow\s*$/.test(sel))).toBe(false);
    expect(css).toMatch(/prefers-reduced-motion: reduce\) \{ \.glow3 \{ animation: none; \} \}/);
  });
});

describe('4 Tipps an Chat-Wahlen und Grenz-Hilfen', () => {
  let grab: ReturnType<typeof useGame>;
  function Grab() {
    grab = useGame();
    return null;
  }
  const ALL = playAll({ effects: false });
  const before = (id: string) => ALL[ALL.findIndex((x) => beatOf(x) === id) - 1];

  it('4.2 Mail schon offen (hinten), Tipp auf die Mail kommt, nach vorn holen über die Taskleiste → Tipp weg', async () => {
    const s = { ...before('m4-postfach'), tip: null, overlay: null };
    const { user } = setup(
      <>
        <Desktop />
        <Grab />
      </>,
      s,
    );
    await user.click(within(icons()).getByRole('button', { name: /^Mail/ }));
    await user.click(within(icons()).getByRole('button', { name: /^Terminal/ }));
    rtlAct(() => {
      grab.act({ type: 'terminalRun', raw: M4_INPUT.hashReal });
      grab.act({ type: 'terminalRun', raw: M4_INPUT.hashFake });
    });
    expect(grab.state.tip).toBe('tip.m4.postfach');
    await user.click(within(screen.getByRole('navigation', { name: /Fenster/ })).getByRole('button', { name: 'Mail' }));
    expect(grab.state.tip).toBeNull();
  });

  it('4.2 Chat offen, Grenze beginnt → Tipp endet, sobald die wartende Nachricht zu sehen ist', async () => {
    const s = { ...before('m2-grenze'), tip: null, overlay: null };
    setup(
      <>
        <ChatApp />
        <Grab />
      </>,
      s,
    );
    rtlAct(() => {
      for (const raw of ['cd ~', 'ls -a', 'cat .skingen/config.txt', 'cat .skingen/log.txt']) grab.act({ type: 'terminalRun', raw });
    });
    expect(beatOf(grab.state)).toBe('m2-grenze');
    expect(grab.state.tip).toBe('tip.m2.grenze');
    await waitFor(() => expect(grab.state.tip).toBeNull(), { timeout: 4000 });
    expect(screen.getAllByRole('button', { name: /fragen|Lena/i }).length).toBeGreaterThan(0);
  });

  it.each(['m2-grenze', 'm3-grenze', 'm4-grenze'])('4.4 %s: Hilfe nennt den NEON-Chat, „Chat öffnen“ öffnet den Chat, keine Hinweisstufe', async (id) => {
    const s = { ...ALL.find((x) => beatOf(x) === id)!, tip: null };
    const { user } = setup(
      <>
        <Desktop />
        <HintPanel />
      </>,
      s,
    );
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    const panel = screen.getByRole('dialog', { name: 'Tipps' });
    expect(panel).toHaveTextContent('Die Frage wartet im NEON-Chat.');
    expect(within(panel).queryByRole('list')).toBeNull();
    expect(within(panel).getAllByRole('button').map((b) => b.textContent)).toEqual(['✕', 'Chat öffnen', 'Auftrag öffnen']);
    await user.click(within(panel).getByRole('button', { name: 'Chat öffnen' }));
    expect(screen.getByRole('region', { name: 'NEON-Chat' })).toBeInTheDocument();
  });

  it('4.4 Grenze M4: Text wörtlich wie in der Spec', async () => {
    const s = { ...ALL.find((x) => beatOf(x) === 'm4-grenze')!, tip: null };
    const { user } = setup(<HintPanel />, s);
    await user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    expect(screen.getByRole('dialog', { name: 'Tipps' })).toHaveTextContent(
      'Hier gibt es nichts zu erraten. Die Frage wartet im NEON-Chat. Schau vorher in den Auftrag: Was steht unter ‚Nicht erlaubt‘?',
    );
  });
});

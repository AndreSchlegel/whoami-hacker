/** Orientierung und Hinweise (Change `add-orientierung-und-hinweise`): Komponententests. */
import { act as rtlAct, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import type { ReactNode } from 'react';
import { GameProvider, useGame } from '../engine/GameContext';
import { HintPanel } from './HintPanel';
import { MailApp } from './apps/Mail';
import { PinnwandApp } from './apps/Pinnwand';
import { MISSIONS } from '../content/de/missions';
import { BEATS } from '../content/de/story';
import { createReducer, DEFAULT_SETTINGS, initialState } from '../engine/reducer';
import { ui } from '../logic/text';
import type { UiKey } from '../content/de/ui';
import { exportCode, importCode, loadLocal, serialize } from '../engine/persistence';
import type { GameState } from '../engine/types';
import { Desktop } from './Desktop';
import { Phone } from './Phone';
import { colors, contrastRatio } from './theme';
import { atNyx, missionStart, phoneStart, readAllBut } from '../test/states';
import { M4_INPUT, M4_STEPS, directM4 } from '../test/m4';
import { atStoryEnd, beatOf, endOf, lastBeat, playAll } from '../test/story';
import { restoreState, saveLocal } from '../engine/persistence';
import { SAVE_V9_M3 } from '../engine/fixtures/saveV9M3';
import { MAILS } from '../content/de/mails';
import { App } from './App';
import { unreadCount, unreadMailCount } from '../engine/selectors';
import { Feedback } from './Feedback';
import { Overlays } from './Overlays';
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
let allStates: GameState[] | null = null;
const ALL_STATES = () => (allStates ??= playAll());

describe('2 Zahl ungelesener Nachrichten (attention-highlight)', () => {
  it('2.1 Mail öffnen → Zahl verschwindet (die vorgewählte neueste Mail gilt als gelesen)', async () => {
    const s = readAllBut(missionStart());
    const { user } = setup(<Desktop />, { ...s, tip: null, newApps: [] });
    const mail = within(icons()).getByRole('button', { name: /^Mail/ });
    expect(mail).toHaveAccessibleName('Mail, 1 ungelesene Mail');
    expect(within(mail).getByText('1')).toHaveClass('count');
    // Befund Selbsttest: Die Zahl sitzt auf dem Symbol (oben rechts), nicht als eigene Zeile im Knopf.
    expect(within(mail).getByText('1').parentElement).toHaveClass('icon');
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
    const onIcon = count.find(([sel]) => sel === '.icon > .count')![1];
    expect(onIcon).toMatch(/position:\s*absolute/);
    expect(css).toMatch(/\.desktop-icon \.icon \{ position: relative;/);
    expect(css).toMatch(/\.phone-icon \.icon \{ position: relative;/);
    expect(rules.find(([sel]) => sel === '.icon > .badge')![1]).toMatch(/position:\s*absolute/);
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
  }, 30000); // rendert jeden Beat einzeln: auf langsamen CI-Rechnern über 5 s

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

  it('4.2 Tipp auf das Postfach der Kiste: Fernwartung über die Taskleiste nach vorn, Postfach öffnen → Tipp weg', async () => {
    const s = { ...before('m4-postfach'), tip: null, overlay: null };
    const { user } = setup(
      <>
        <Desktop />
        <Grab />
      </>,
      s,
    );
    await user.click(within(icons()).getByRole('button', { name: /^Mail/ }));
    rtlAct(() => {
      grab.act({ type: 'terminalRun', raw: M4_INPUT.hashReal });
      grab.act({ type: 'terminalRun', raw: M4_INPUT.hashFake });
    });
    expect(grab.state.tip).toBe('tip.m4.postfach');
    await user.click(within(screen.getByRole('navigation', { name: /Fenster/ })).getByRole('button', { name: 'Fernwartung' }));
    // Der fremde Bildschirm allein genügt nicht: Der Tipp zeigt dort auf das Postfach und endet erst mit dem Öffnen.
    expect(grab.state.tip).toBe('tip.m4.postfach');
    await user.click(screen.getByRole('button', { name: 'Postfach der Kiste' }));
    expect(grab.state.tip).toBeNull();
  });

  it('B2: Mail-Fenster vorn, Tipp auf die Mail kommt → Tipp endet sofort und verdeckt das Fenster nicht', async () => {
    const s = { ...before('m4-postfach'), tip: null, overlay: null };
    const { user } = setup(
      <>
        <Desktop />
        <Grab />
      </>,
      s,
    );
    await user.click(within(icons()).getByRole('button', { name: /^Mail/ }));
    rtlAct(() => grab.act({ type: 'load', state: { ...grab.state, tip: 'tip.m4.mail' } }));
    expect(grab.state.tip).toBeNull();
  });

  it('S1: Mail öffnen an der Grenze von M4 lässt den Chat-Tipp stehen; das Chat-Symbol beendet ihn', async () => {
    const s = { ...ALL.find((x) => beatOf(x) === 'm4-grenze')!, overlay: null };
    expect(s.tip).toBe('tip.m4.grenze');
    const { user } = setup(
      <>
        <Desktop />
        <Grab />
      </>,
      s,
    );
    await user.click(within(icons()).getByRole('button', { name: /^Mail/ }));
    expect(grab.state.tip).toBe('tip.m4.grenze');
    await user.click(within(icons()).getByRole('button', { name: /^NEON-Chat/ }));
    expect(grab.state.tip).toBeNull();
  });

  it('4.2 Chat offen hinter dem Terminal, Grenze beginnt → Tipp bleibt, bis der Chat vorn ist und gelesen', async () => {
    const s = { ...before('m2-grenze'), tip: null, overlay: null };
    const { user } = setup(
      <>
        <Desktop />
        <Grab />
      </>,
      s,
    );
    await user.click(within(icons()).getByRole('button', { name: /^NEON-Chat/ }));
    await user.click(within(icons()).getByRole('button', { name: /^Terminal/ }));
    rtlAct(() => {
      for (const raw of ['cd ~', 'ls -a', 'cat .skingen/config.txt', 'cat .skingen/log.txt']) grab.act({ type: 'terminalRun', raw });
    });
    expect(beatOf(grab.state)).toBe('m2-grenze');
    expect(grab.state.tip).toBe('tip.m2.grenze');
    // Länger als die Tipp-Animation aller wartenden Nachrichten: Der Chat ist hinten, der Tipp bleibt.
    await rtlAct(() => new Promise((r) => setTimeout(r, 3500)));
    expect(grab.state.tip).toBe('tip.m2.grenze');
    expect(unreadCount(grab.state, 'nyx')).toBeGreaterThan(0);
    await user.click(within(screen.getByRole('navigation', { name: /Fenster/ })).getByRole('button', { name: /NEON-Chat/ }));
    await waitFor(() => expect(grab.state.tip).toBeNull(), { timeout: 4000 });
    await waitFor(() => expect(unreadCount(grab.state, 'nyx')).toBe(0), { timeout: 4000 });
  }, 15000);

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

describe('5 Aufgabenanzeige (task-display)', () => {
  const ALL = playAll();
  const at = (id: string) => ALL.find((x) => beatOf(x) === id)!;
  const taskBtn = () => screen.getByRole('button', { name: /^Aufgabe:/ });

  it('5.4 Taskleiste zeigt „M2“ und die Wahl im NEON-Chat; Enter klappt auf, Escape zu, Fokus zurück', async () => {
    const { user } = setup(<Desktop />, { ...at('m2-grenze'), tip: null });
    const btn = taskBtn();
    expect(btn).toHaveTextContent('M2');
    expect(btn).toHaveAccessibleName('Aufgabe: M2 · Antworte im NEON-Chat: Was passiert mit Lenas Ordner?');
    expect(btn).toHaveAccessibleDescription('Mission 2: Unter der Oberfläche');
    expect(btn).toHaveAttribute('aria-expanded', 'false');
    btn.focus();
    await user.keyboard('{Enter}');
    expect(btn).toHaveAttribute('aria-expanded', 'true');
    const pop = screen.getByRole('region', { name: 'Aufgabe' });
    expect(pop).toHaveTextContent('Mission 2: Unter der Oberfläche');
    expect(pop).toHaveTextContent('Antworte im NEON-Chat: Was passiert mit Lenas Ordner?');
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('region', { name: 'Aufgabe' })).toBeNull();
    expect(btn).toHaveFocus();
  });

  it('5.4 Klick außerhalb schließt; Anzeige ohne Zähler, Balken oder Animation', async () => {
    const { user } = setup(<Desktop />, { ...at('m4-board'), tip: null });
    await user.click(taskBtn());
    expect(screen.getByRole('region', { name: 'Aufgabe' })).toBeInTheDocument();
    await user.click(document.body);
    expect(screen.queryByRole('region', { name: 'Aufgabe' })).toBeNull();
    expect(taskBtn().textContent).not.toMatch(/\d+ ?\/ ?\d+|%/);
    expect(document.querySelector('.task-wrap progress, .task-wrap [role="progressbar"]')).toBeNull();
    for (const [sel, body] of rules.filter(([sel]) => /\.task-|\.phone-bar/.test(sel))) expect(body, sel).not.toMatch(/animation|transition/);
  });

  it('5.4 Stil root: Text ohne App-Name, Schritt-Wechsel nach „fragen“', () => {
    const s = at('m2-grenze');
    const r = setup(<Desktop />, { ...s, tip: null, flags: [...s.flags, 'grenze.fragen'], settings: { ...s.settings, style: 'root' } });
    expect(taskBtn()).toHaveAccessibleName(/Lies, was Lena freigegeben hat\.$/);
    r.unmount();
  });

  it('5.5 Ansage „Neue Aufgabe: …“ beim Beat-Wechsel, nicht beim ersten Rendern, verzögert bis zum Schließen des Overlays', async () => {
    let grab!: ReturnType<typeof useGame>;
    function Grab() {
      grab = useGame();
      return null;
    }
    const s = { ...at('m4-board'), tip: null };
    render(
      <GameProvider initial={s}>
        <Feedback />
        <Grab />
      </GameProvider>,
    );
    const announce = () => document.querySelector('.announce')?.textContent ?? '';
    expect(announce()).not.toMatch(/Neue Aufgabe/);
    // Passwort richtig → Hack-Overlay: keine Ansage, solange es offen ist.
    rtlAct(() => {
      grab.act({ type: 'attemptPassword', candidate: 'Krümel2014' });
    });
    expect(grab.state.overlay).toBe('hack');
    expect(announce()).not.toMatch(/Neue Aufgabe/);
    rtlAct(() => grab.act({ type: 'closeOverlay' }));
    rtlAct(() => grab.act({ type: 'closeOverlay' }));
    expect(beatOf(grab.state)).toBe('m8-workshop');
    expect(announce()).toContain('Neue Aufgabe: Bau in der Werkstatt ein starkes Passwort.');
    expect(announce().match(/Neue Aufgabe/g)).toHaveLength(1);
  });

  it('5.6 Prolog: Leiste unter dem Smartphone zeigt „Prolog“ und die Aufgabe zur Nachricht, außerhalb von .phone', () => {
    setup(<Phone />, phoneStart());
    const bar = screen.getByRole('group', { name: 'Aufgabe' });
    expect(bar.closest('.phone')).toBeNull();
    expect(within(bar).getByRole('button', { name: /^Aufgabe:/ })).toHaveTextContent('Prolog');
    expect(within(bar).getByRole('button', { name: /^Aufgabe:/ })).toHaveAccessibleName(/Nachricht oben/);
  });

  it('5.7 Abschluss-Overlay offen → Anzeige liegt im inerten Hintergrund; nach dem Schließen gilt am Ende der Geschichte task.end', async () => {
    const root = document.body.appendChild(Object.assign(document.createElement('div'), { id: 'root' }));
    const end = at('m4-neon');
    const user = userEvent.setup();
    const r = render(
      <GameProvider initial={end}>
        <Desktop />
        <Overlays />
      </GameProvider>,
      { container: root },
    );
    expect(end.overlay).toBe('mission-4-end');
    expect(taskBtn().closest('[inert]')).not.toBeNull();
    const dialog = screen.getByRole('dialog');
    const closeBtn = within(dialog).getAllByRole('button').pop()!;
    await user.click(closeBtn);
    expect(screen.queryByRole('dialog')).toBeNull();
    expect(taskBtn().closest('[inert]')).toBeNull();
    if (endOf('m4') === lastBeat()) expect(taskBtn()).toHaveAccessibleName(/Geschichte bis hierhin geschafft/);
    else expect(taskBtn()).not.toHaveAccessibleName(/Geschichte bis hierhin geschafft/);
    expect(taskBtn().textContent).not.toMatch(/bald|demnächst/);
    r.unmount();
    const last = render(
      <GameProvider initial={atStoryEnd(end)}>
        <Desktop />
      </GameProvider>,
    );
    expect(taskBtn()).toHaveAccessibleName(/Geschichte bis hierhin geschafft/);
    last.unmount();
    root.remove();
  });
});

describe('6 Taskleiste und Hilfe-Knopf (fake-desktop, hint-system)', () => {
  const ALL = playAll();
  const at = (id: string) => ALL.find((x) => beatOf(x) === id)!;
  const bar = () => document.querySelector('footer.taskbar') as HTMLElement;
  async function playApp(state: GameState) {
    const r = setup(<App />, state);
    await r.user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    return r;
  }

  it('6.1 vier Zonen in fester Reihenfolge mit Namen; Fensterzone ist „Offene Fenster“', async () => {
    const { user } = await playApp({ ...at('m3-geraete'), tip: null });
    await user.click(within(icons()).getByRole('button', { name: /^Mail/ }));
    const zones = [...bar().children] as HTMLElement[];
    expect(zones.map((z) => z.getAttribute('aria-label'))).toEqual(['Du und dein Gerät', 'Aufgabe', 'Offene Fenster', 'System']);
    expect(zones[2].tagName).toBe('NAV');
    for (const z of zones) expect(z).toHaveClass('taskbar-zone');
    // System-Zone enthält Hilfe (aktives Rätsel) und Einstellungen.
    expect(within(zones[3]).getByRole('button', { name: /Hilfe$/ })).toBeInTheDocument();
    expect(within(zones[3]).getByRole('button', { name: 'Einstellungen' })).toBeInTheDocument();
  });

  it('6.1 Leere Fensterzone: System bleibt rechts (System flex none, margin-left auto)', () => {
    setup(<Desktop />, { ...missionStart(), tip: null });
    expect(within(screen.getByRole('navigation', { name: 'Offene Fenster' })).queryAllByRole('button')).toHaveLength(0);
    const rule = (sel: string) => rules.find(([s]) => s === sel)?.[1] ?? '';
    expect(rule('.taskbar-system')).toMatch(/flex:\s*none/);
    expect(rule('.taskbar-system')).toMatch(/margin-left:\s*auto/);
    expect(rule('.taskbar-zone + .taskbar-zone')).toMatch(/border-left:\s*1px solid var\(--c-line\)/);
  });

  it('6.2 Hilfe-Knopf liegt in der Taskleiste; Escape schließt das Panel und gibt den Fokus zurück', async () => {
    const { user } = await playApp({ ...at('m3-geraete'), tip: null });
    const help = within(bar()).getByRole('button', { name: /Hilfe$/ });
    expect(help).toHaveClass('taskbar-item', 'taskbar-tool');
    await user.click(help);
    expect(screen.getByRole('dialog', { name: 'Tipps' }).closest('.hint-area')).not.toBeNull();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Tipps' })).toBeNull();
    expect(help).toHaveFocus();
  });

  it('6.2 Szenenwechsel Smartphone → Desktop behält die Hilfe (Leiste unter dem Smartphone, dann Taskleiste)', async () => {
    let grab!: ReturnType<typeof useGame>;
    function Grab() {
      grab = useGame();
      return null;
    }
    saveLocal({ ...ALL.find((x) => beatOf(x) === 'p3-hidden')!, tip: null });
    const user = userEvent.setup();
    render(
      <GameProvider>
        <App />
        <Grab />
      </GameProvider>,
    );
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    expect(within(document.querySelector('.phone-bar') as HTMLElement).getByRole('button', { name: /Hilfe$/ })).toBeInTheDocument();
    rtlAct(() => grab.act({ type: 'load', state: { ...at('m3-geraete'), tip: null } }));
    await waitFor(() => expect(within(bar()).getByRole('button', { name: /Hilfe$/ })).toBeInTheDocument());
    expect(screen.getAllByRole('button', { name: /Hilfe$/ })).toHaveLength(1);
  });

  it('6.2 Hilfe ohne Platz (kein Desktop) bleibt an der festen Stelle', () => {
    setup(<HintPanel />, { ...at('m3-geraete'), tip: null });
    const help = screen.getByRole('button', { name: /Hilfe$/ });
    expect(help.closest('.hint-area')).not.toBeNull();
    expect(help).not.toHaveClass('taskbar-tool');
  });

  it('6.3 Port-Rätsel → die Aufgabe steht über den Hinweisstufen; auch an der Grenze', async () => {
    const r = setup(<HintPanel />, { ...at('m3-geraete'), tip: null });
    await r.user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    const panel = screen.getByRole('dialog', { name: 'Tipps' });
    const task = within(panel).getByText(/^Deine Aufgabe:/);
    expect(task).toHaveTextContent('Finde das auffällige Gerät und markiere es in der Karte.');
    const btn = within(panel).getAllByRole('button', { name: /Tipp/ }).pop()!;
    expect(task.compareDocumentPosition(btn) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    r.unmount();
    const g = setup(<HintPanel />, { ...at('m4-grenze'), tip: null });
    await g.user.click(screen.getByRole('button', { name: /Hilfe$/ }));
    expect(screen.getByRole('dialog', { name: 'Tipps' })).toHaveTextContent('Deine Aufgabe: Antworte im NEON-Chat auf Herrn Okafors Frage.');
  });

  it('6.4 CSS: gleiche Grundform, Rang ohne Rahmen und Fläche, Fensterknopf mit beidem, Kontraste', () => {
    const rule = (sel: string) => rules.find(([s]) => s === sel)?.[1] ?? '';
    expect(rule('.taskbar-item')).toMatch(/min-height:\s*2rem/);
    for (const sel of ['.taskbar-status', '.taskbar-tool', '.taskbar-win', '.task-btn']) expect(rule(sel), sel).not.toMatch(/min-height/);
    expect(rule('.taskbar-status')).toMatch(/background:\s*none/);
    expect(rule('.taskbar-status')).toMatch(/border:\s*none/);
    expect(rule('.rank-btn')).not.toMatch(/border|background/);
    expect(rule('.taskbar-win')).toMatch(/background:\s*var\(--c-panel2\)/);
    expect(rule('.taskbar-win')).toMatch(/border:\s*1px solid/);
    expect(rule('.taskbar-tool')).toMatch(/background:\s*none/);
    expect(rule('.taskbar-tool')).toMatch(/border:\s*1px solid/);
    expect(rule('.taskbar-win[aria-current="true"]')).toMatch(/inset 0 -3px 0 var\(--c-cyan\)/);
    expect(rule('.taskbar-win[aria-current="true"]')).toMatch(/font-weight:\s*700/);
    for (const [sel, body] of rules.filter(([s]) => /taskbar/.test(s))) expect(body, sel).not.toMatch(/transition|animation/);
    expect(rule('.hint-btn.taskbar-tool')).toMatch(/color:\s*var\(--c-warn\)/);
    expect(rule('.taskbar')).toMatch(/flex-wrap:\s*nowrap/);
    expect(css).not.toMatch(/padding-right:\s*9rem/);
    expect(contrastRatio(colors.warn, colors.panel)).toBeGreaterThanOrEqual(4.5);
    expect(contrastRatio(colors.cyan, colors.panel2)).toBeGreaterThanOrEqual(3);
  });

  it('6.5 Platz (Regeln): Aufgabentext mit Ellipse zuerst kürzbar, Fensterbeschriftung danach, Name, Rang und System nie', () => {
    const rule = (sel: string) => rules.find(([s]) => s === sel)?.[1] ?? '';
    expect(rule('.task-text')).toMatch(/text-overflow:\s*ellipsis/);
    // B1: Aufgabe mit Basis 0 (bekommt nur den Rest), höchstens volle Länge; Fenster mit voller Basis, schrumpfen nur
    // bis auf die Symbole; kein Scrollbalken in der Taskleiste.
    expect(rule('.taskbar-task')).toMatch(/flex:\s*1 1 0/);
    expect(rule('.taskbar-task')).toMatch(/min-width:\s*clamp\(4\.5rem, calc\(var\(--dw\) \* 0\.16\), 14rem\)/);
    expect(rule('.taskbar-task')).toMatch(/max-width:\s*max-content/);
    expect(rule('.taskbar-windows')).toMatch(/flex:\s*0 1000 auto/);
    expect(rule('.taskbar-windows')).toMatch(/overflow:\s*hidden/);
    expect(rule('.taskbar-win')).toMatch(/min-width:\s*2\.6rem/);
    expect(rule('.task-text')).toMatch(/min-width:\s*0/);
    expect(css).not.toMatch(/\.taskbar[^{]*\{[^}]*overflow(-x)?:\s*(auto|scroll)/);
    expect(rule('.taskbar-win-label')).toMatch(/text-overflow:\s*ellipsis/);
    expect(rule('.app-icon')).toMatch(/flex:\s*none/);
    expect(rule('.taskbar-status')).toMatch(/flex:\s*none/);
    expect(rule('.taskbar-tool')).toMatch(/flex:\s*none/);
    expect(rule('.taskbar-system')).toMatch(/flex:\s*none/);
    expect(rule('.taskbar-item')).toMatch(/white-space:\s*nowrap/);
  });

  it('6.6 Fensterknöpfe: „Mail“ mit aria-hidden-Symbol; nach vorn geholter Chat trägt als einziger aria-current', async () => {
    const s = { ...readAllBut(missionStart()), tip: null };
    const { user } = setup(<Desktop />, { ...s, apps: [...s.apps, 'chat'] });
    await user.click(within(icons()).getByRole('button', { name: /^Mail/ }));
    await user.click(within(icons()).getByRole('button', { name: /^NEON-Chat/ }));
    const nav = screen.getByRole('navigation', { name: 'Offene Fenster' });
    const mail = within(nav).getByRole('button', { name: 'Mail' });
    expect(mail.querySelector('.app-icon')).toHaveAttribute('aria-hidden', 'true');
    await user.click(mail);
    await user.click(within(nav).getByRole('button', { name: 'NEON-Chat' }));
    expect(nav.querySelectorAll('[aria-current]')).toHaveLength(1);
    expect(within(nav).getByRole('button', { name: 'NEON-Chat' })).toHaveAttribute('aria-current', 'true');
    expect(mail).not.toHaveAttribute('aria-current');
  });

  it('6.7 Desktop: Einstellungen-Knopf in der Taskleiste, öffnet den Dialog, Fokus kehrt zurück', async () => {
    const { user } = await playApp({ ...missionStart(), tip: null });
    const btn = within(bar()).getByRole('button', { name: 'Einstellungen' });
    expect(document.querySelector('.settings-btn')).toBeNull();
    await user.click(btn);
    expect(screen.getByRole('dialog', { name: 'Einstellungen' })).toBeInTheDocument();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Einstellungen' })).toBeNull();
    expect(btn).toHaveFocus();
  });

  it('6.7 Smartphone: Einstellungen bleiben oben rechts', async () => {
    await playApp(phoneStart());
    expect(document.querySelector('.settings-btn')).toBeInTheDocument();
  });
});

describe('7 Gelesen-Zustand im Chat (design.md D13)', () => {
  let grab!: ReturnType<typeof useGame>;
  function Grab() {
    grab = useGame();
    return null;
  }
  /** Zwei neue Nyx-Nachrichten (Hinweis gesammelt, Passwort richtig). */
  const twoMessages = () =>
    rtlAct(() => {
      grab.act({ type: 'collectClue', id: 'kruemel' });
      grab.act({ type: 'attemptPassword', candidate: 'Krümel2014' });
    });
  const chatIcon = () => within(icons()).getByRole('button', { name: /^NEON-Chat/ });
  const chatRegion = () => screen.getByRole('region', { name: 'NEON-Chat' });

  /** Gemockter IntersectionObserver: Sichtbarkeit je Index steuerbar. */
  class FakeIO {
    static all: FakeIO[] = [];
    static visible = (_i: number) => true;
    els: Element[] = [];
    constructor(private cb: IntersectionObserverCallback) {
      FakeIO.all.push(this);
    }
    observe(el: Element) {
      this.els.push(el);
      this.fire();
    }
    fire() {
      const entries = this.els.map((el) => {
        const v = FakeIO.visible(Number((el as HTMLElement).dataset.index));
        return { target: el, isIntersecting: v, intersectionRatio: v ? 1 : 0 } as unknown as IntersectionObserverEntry;
      });
      this.cb(entries, this as unknown as IntersectionObserver);
    }
    disconnect() {
      FakeIO.all = FakeIO.all.filter((x) => x !== this);
    }
    unobserve() {}
    takeRecords() {
      return [];
    }
  }
  afterEach(() => {
    // @ts-expect-error Testaufräumen
    delete globalThis.IntersectionObserver;
    FakeIO.visible = () => true;
  });

  it('7.1 Chat hinten → bleibt ungelesen, Zahl; Chat vorn → sofort gelesen, keine Zahl (Rückfall ohne Observer)', async () => {
    const s = readAllBut(missionStart({ effects: false }));
    const { user } = setup(
      <>
        <Desktop />
        <Grab />
      </>,
      { ...s, tip: null },
    );
    await user.click(chatIcon());
    await user.click(within(icons()).getByRole('button', { name: /^Handbuch/ }));
    twoMessages();
    await waitFor(() => expect(chatRegion().querySelectorAll('.bubble.them:not(.typing)').length).toBe(grab.state.messages.filter((m) => m.conv === 'nyx').length), { timeout: 3000 });
    expect(chatIcon().querySelector('.count')?.textContent).toBe('2');
    await user.click(within(screen.getByRole('navigation', { name: 'Offene Fenster' })).getByRole('button', { name: 'NEON-Chat' }));
    expect(chatIcon().querySelector('.count')).toBeNull();
    expect(chatRegion().querySelectorAll('.bubble.attn')).toHaveLength(2);
  });

  it('7.1 mit Observer: weggescrollt → ungelesen; sichtbar → gelesen', async () => {
    globalThis.IntersectionObserver = FakeIO as unknown as typeof IntersectionObserver;
    const s = readAllBut(missionStart({ effects: false }));
    const n = s.messages.filter((m) => m.conv === 'nyx').length;
    FakeIO.visible = (i) => i < n; // die neuen Blasen liegen unterhalb des sichtbaren Bereichs
    const { user } = setup(
      <>
        <Desktop />
        <Grab />
      </>,
      { ...s, tip: null },
    );
    await user.click(chatIcon());
    twoMessages();
    await waitFor(() => expect(chatRegion().querySelectorAll('.bubble.them:not(.typing)')).toHaveLength(n + 2), { timeout: 3000 });
    expect(chatIcon().querySelector('.count')?.textContent).toBe('2');
    FakeIO.visible = () => true;
    rtlAct(() => FakeIO.all.forEach((io) => io.fire()));
    expect(chatIcon().querySelector('.count')).toBeNull();
  });

  it('7.2 Chat bleibt offen, zehn Nachrichten nacheinander → nie mehr als die gerade neuen mit attn (Effekte aus: statisch)', async () => {
    const s = readAllBut(missionStart({ effects: false }));
    const { user } = setup(
      <>
        <Desktop />
        <Grab />
      </>,
      { ...s, tip: null },
    );
    await user.click(chatIcon());
    const base = s.messages.length;
    for (let k = 0; k < 10; k++) {
      rtlAct(() => {
        grab.act({ type: 'load', state: { ...grab.state, messages: [...grab.state.messages, { id: `x${k}`, conv: 'nyx', textId: 'nyx.hello' }] } });
      });
      await waitFor(() => expect(grab.state.readUpTo.nyx).toBe(grab.state.messages.filter((m) => m.conv === 'nyx').length));
      const lit = chatRegion().querySelectorAll('.bubble.attn');
      expect(lit.length, `nach Nachricht ${k + 1}`).toBe(1);
      expect(lit[0]?.textContent).toMatch(/^Neu:/);
    }
    expect(grab.state.messages.length).toBe(base + 10);
  });

  it('7.2 mit Effekten verschwindet das Leuchten nach den drei Pulsen', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    try {
      const s = readAllBut(missionStart({ effects: true }), ['nyx']);
      const { user } = setup(<Desktop />, { ...s, tip: null });
      await user.click(chatIcon());
      expect(chatRegion().querySelectorAll('.bubble.attn')).toHaveLength(1);
      rtlAct(() => vi.advanceTimersByTime(4300));
      expect(chatRegion().querySelectorAll('.bubble.attn')).toHaveLength(0);
    } finally {
      vi.useRealTimers();
    }
  });

  it('7.3 Neuladen → gelesene Nachrichten leuchten nicht erneut; useSeen ist entfernt', async () => {
    const s = readAllBut(missionStart({ effects: false }));
    saveLocal({ ...s, tip: null });
    const { user } = setup(<App />);
    await user.click(screen.getByRole('button', { name: 'Weiterspielen' }));
    await user.click(await screen.findByRole('button', { name: /^NEON-Chat/ }));
    expect(chatRegion().querySelectorAll('.bubble.attn')).toHaveLength(0);
    const files = Object.keys(import.meta.glob('/src/**/*.{ts,tsx}'));
    // Leerer Glob (z. B. nach einer Pfadänderung) darf nicht grün durchlaufen (Review S6).
    expect(files.length).toBeGreaterThan(50);
    expect(files.some((f) => /useSeen/.test(f))).toBe(false);
  });

  it('7.4 Konsistenz für jeden Beat: Zahl am Symbol = leuchtende Blasen beim nächsten Öffnen', async () => {
    for (const st of playAll({ effects: false }).filter((x) => !beatOf(x)!.startsWith('p') && x.apps.includes('chat'))) {
      const s = { ...st, tip: null };
      const user = userEvent.setup();
      const r = render(
        <GameProvider initial={s}>
          <Desktop />
        </GameProvider>,
      );
      const shown = within(icons()).getByRole('button', { name: /^NEON-Chat/ }).querySelector('.count')?.textContent ?? '0';
      const n = unreadCount(s, 'nyx');
      expect(shown, beatOf(st)).toBe(n >= 10 ? '9+' : String(n));
      await user.click(within(icons()).getByRole('button', { name: /^NEON-Chat/ }));
      expect(chatRegion().querySelectorAll('.bubble.attn').length, beatOf(st)).toBe(unreadCount(s, 'nyx'));
      r.unmount();
    }
  }, 30000); // rendert je Beat mit Chat neu: auf langsamen CI-Rechnern über 5 s
});

describe('8 Fragen an Nyx (chat-free-text)', () => {
  let grab!: ReturnType<typeof useGame>;
  function Grab() {
    grab = useGame();
    return null;
  }
  const field = () => screen.getByRole('textbox', { name: 'Frag Nyx' });
  async function openChat(state: GameState) {
    const user = userEvent.setup();
    render(
      <GameProvider initial={{ ...state, tip: null }}>
        <Desktop />
        <Grab />
      </GameProvider>,
    );
    await user.click(within(icons()).getByRole('button', { name: /^NEON-Chat/ }));
    return user;
  }
  const chat = () => screen.getByRole('region', { name: 'NEON-Chat' });

  it('8.3 Frage per Tastatur: Tab ins Feld, „was jetzt?“, Enter → Platzhalter, Antwort, Feld leer und fokussiert', async () => {
    const s = { ...readAllBut(ALL_STATES().find((x) => beatOf(x) === 'm3-geraete')!), settings: { ...missionStart().settings, effects: false } };
    const user = await openChat(s);
    expect(field()).toHaveAttribute('maxLength', '200');
    expect(field()).toHaveAccessibleDescription(`${ui('ask.hint')} ${ui('ask.care')}`);
    field().focus();
    await user.keyboard('was jetzt?{Enter}');
    expect(field()).toHaveValue('');
    expect(field()).toHaveFocus();
    expect(within(chat()).getByText('Du hast Nyx etwas gefragt.')).toBeInTheDocument();
    const body = chat().querySelector('.conv-body')!;
    expect(body).toHaveAttribute('aria-live', 'polite');
    await waitFor(() => expect(within(chat()).getByText(/Gerade dran: Finde das auffällige Gerät/)).toBeInTheDocument());
    expect(body.contains(within(chat()).getByText(/Gerade dran:/))).toBe(true);
    expect(chat()).not.toHaveTextContent('was jetzt?');
  });

  it('8.3 leere Eingabe wird ignoriert; maxLength 200', async () => {
    const user = await openChat(readAllBut(missionStart({ effects: false })));
    field().focus();
    await user.keyboard('   {Enter}');
    expect(within(chat()).queryByText('Du hast Nyx etwas gefragt.')).toBeNull();
    await user.type(field(), 'x'.repeat(250));
    expect((field() as HTMLInputElement).value.length).toBe(200);
  });

  it('8.3 kein Feld bei Ayla und beim Fake-Konto', async () => {
    const s = { ...atNyx(), newApps: [] };
    const { user } = setup(<Phone />, s);
    await user.click(screen.getByRole('button', { name: /^Nachrichten/ }));
    expect(screen.queryByRole('textbox', { name: 'Frag Nyx' })).toBeNull();
    await user.click(screen.getByRole('button', { name: /Home|Start/ }));
    await user.click(screen.getByRole('button', { name: /^NEON/ }));
    await user.click(screen.getByRole('button', { name: /^Nyx_offiziell/ }));
    expect(screen.queryByRole('textbox', { name: 'Frag Nyx' })).toBeNull();
  });

  it('8.3 nach Schließen und Öffnen sind Platzhalter und Antwort weg, Story-Nachrichten unverändert', async () => {
    const user = await openChat(readAllBut(missionStart({ effects: false })));
    const before = chat().querySelectorAll('.bubble.them:not(.typing)').length;
    field().focus();
    await user.keyboard('hallo{Enter}');
    await waitFor(() => expect(within(chat()).getByText('Hallo! Schön, dass du da bist.')).toBeInTheDocument());
    await user.click(within(chat()).getByRole('button', { name: 'NEON-Chat schließen' }));
    await user.click(within(icons()).getByRole('button', { name: /^NEON-Chat/ }));
    expect(within(chat()).queryByText('Du hast Nyx etwas gefragt.')).toBeNull();
    expect(within(chat()).queryByText('Hallo! Schön, dass du da bist.')).toBeNull();
    expect(chat().querySelectorAll('.bubble.them:not(.typing)')).toHaveLength(before);
  });

  it('8.4 Datenschutz: „Zebra123Test“ steht weder im Spielstand noch im Export-Code noch im localStorage', async () => {
    const user = await openChat(readAllBut(missionStart({ effects: false })));
    field().focus();
    await user.keyboard('Zebra123Test{Enter}');
    await waitFor(() => expect(chat().querySelectorAll('.asked .bubble.them:not(.typing)').length).toBeGreaterThan(0));
    // Noch eine Story-Aktion, damit sicher neu gespeichert wurde.
    rtlAct(() => grab.act({ type: 'openedApp', app: 'handbook' }));
    expect(JSON.stringify(grab.state)).not.toContain('Zebra123Test');
    expect(JSON.stringify(serialize(grab.state))).not.toContain('Zebra123Test');
    const code = await exportCode(grab.state);
    expect(code).not.toContain('Zebra123Test');
    expect(JSON.stringify(await importCode(code))).not.toContain('Zebra123Test');
    expect(localStorage.length).toBeGreaterThan(0);
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)!;
      expect(k).not.toContain('Zebra123Test');
      expect(localStorage.getItem(k) ?? '').not.toContain('Zebra123Test');
    }
    expect(document.body.textContent).not.toContain('Zebra123Test');
  });

  it('Hilfe in Not: Antwort in der Live-Region, nichts davon im Spielstand oder im localStorage', async () => {
    const user = await openChat(readAllBut(missionStart({ effects: false })));
    const strip = (x: GameState) => JSON.stringify({ ...x, puzzle: x.puzzle ? { ...x.puzzle, startedAt: 0, lastProgressAt: 0 } : null });
    const before = strip(grab.state);
    field().focus();
    await user.keyboard('in der schule werde ich gemobbt{Enter}');
    const answer = await within(chat()).findByText(/Du bist nicht schuld/, {}, { timeout: 3000 });
    expect(answer).toHaveTextContent('116 111');
    expect(chat().querySelector('.conv-body')!.contains(answer)).toBe(true);
    expect(chat()).not.toHaveTextContent(/gemobbt|Gerade dran/);
    expect(strip(grab.state)).toBe(before);
    rtlAct(() => grab.act({ type: 'openedApp', app: 'handbook' }));
    const stored = JSON.stringify(serialize(grab.state)) + Array.from({ length: localStorage.length }, (_, i) => localStorage.getItem(localStorage.key(i)!)).join();
    expect(stored).not.toMatch(/mobb|distress|danger|116 111/i);
  });

  it('8.4 zehn Fragen ändern den Spielstand nicht (bis auf Zeitangaben)', async () => {
    const s = readAllBut(missionStart({ effects: false }));
    const user = await openChat(s);
    const strip = (x: GameState) => JSON.stringify({ ...x, puzzle: x.puzzle ? { ...x.puzzle, startedAt: 0, lastProgressAt: 0 } : null });
    const before = strip(grab.state);
    field().focus();
    for (const q of ['hallo', 'was jetzt', 'danke', 'wer bist du', 'treffen?', '0171 2345678', 'passwort', 'hilfe', '<b>x</b>', 'ok']) await user.keyboard(`${q}{Enter}`);
    await waitFor(() => expect(chat().querySelectorAll('.asked .typing')).toHaveLength(0));
    expect(strip(grab.state)).toBe(before);
  });

  it('8.4 HTML wird nie ausgewertet: kein <b>, kein dangerouslySetInnerHTML im Code', async () => {
    const user = await openChat(readAllBut(missionStart({ effects: false })));
    field().focus();
    await user.keyboard('<b>hallo</b>{Enter}');
    await waitFor(() => expect(chat().querySelectorAll('.asked .bubble.them:not(.typing)').length).toBeGreaterThan(0));
    expect(chat().querySelector('b')).toBeNull();
    const sources = import.meta.glob<string>('/src/**/*.{ts,tsx}', { query: '?raw', import: 'default', eager: true });
    expect(Object.keys(sources).length).toBeGreaterThan(50);
    const offenders = Object.entries(sources).filter(([f, src]) => !f.includes('.test.') && src.includes('dangerouslySetInnerHTML'));
    expect(offenders.map(([f]) => f)).toEqual([]);
  });

  it('8.4 Antworten auf Fragen zählen nicht als ungelesen', async () => {
    const user = await openChat(readAllBut(missionStart({ effects: false })));
    field().focus();
    await user.keyboard('hallo{Enter}');
    await user.click(within(icons()).getByRole('button', { name: /^Handbuch/ }));
    await waitFor(() => expect(chat().querySelectorAll('.asked .typing')).toHaveLength(0));
    expect(within(icons()).getByRole('button', { name: /^NEON-Chat/ }).querySelector('.count')).toBeNull();
  });
});

describe('9 Eigenes vs. fremdes Gerät (device-context)', () => {
  const at = (id: string) => ALL_STATES().find((x) => beatOf(x) === id)!;
  const device = () => document.querySelector('.taskbar-device') as HTMLElement;

  it('9.2 M1: „Dein Notebook“; M2 angemeldet: „Angemeldet auf ag-pc (Fernwartung)“, Kurzform „ag-pc“, nie leer', () => {
    const r = setup(<Desktop />, { ...at('m4-board'), tip: null });
    expect(within(device()).getByText('Dein Notebook', { selector: '.sr-only' })).toBeInTheDocument();
    expect(device()).not.toHaveClass('remote');
    expect(device().querySelector('svg[data-icon="device"]')).not.toBeNull();
    r.unmount();
    setup(<Desktop />, { ...at('m2-finden'), tip: null });
    expect(device()).toHaveClass('remote');
    expect(device().querySelector('.sr-only')).toHaveTextContent('Angemeldet auf ag-pc (Fernwartung)');
    expect(device().querySelector('.device-short')).toHaveTextContent('ag-pc');
    expect(device().querySelector('svg[data-icon="remote"]')).not.toBeNull();
    const cq = css.match(/@container taskbar \(max-width: [\d.]+em\) \{([\s\S]*?)\n\}/);
    expect(cq?.[1]).toMatch(/\.device-long \{ display: none; \}/);
    expect(cq?.[1]).toMatch(/\.device-short \{ display: inline; \}/);
  });

  it('9.3 M3: Terminal und Mail offen → nur das Terminal hat remote und „– auf kiste-pc“', async () => {
    const { user } = setup(<Desktop />, { ...readAllBut(at('m3-orientieren')), tip: null });
    await user.click(within(icons()).getByRole('button', { name: /^Mail/ }));
    await user.click(within(icons()).getByRole('button', { name: /^Terminal/ }));
    const term = screen.getByRole('region', { name: 'Terminal – auf kiste-pc' });
    expect(term).toHaveClass('remote');
    const mail = screen.getByRole('region', { name: 'Mail' });
    expect(mail).not.toHaveClass('remote');
    expect(term.querySelector('label[for="term-input"] .prompt-host')).toHaveTextContent('kiste-pc');
  });

  it('9.3 M1: Terminal ohne remote, Prompt ohne Akzent', async () => {
    const { user } = setup(<Desktop />, { ...at('m12-whoami'), tip: null });
    await user.click(within(icons()).getByRole('button', { name: /^Terminal/ }));
    const term = screen.getByRole('region', { name: 'Terminal' });
    expect(term).not.toHaveClass('remote');
    expect(term.querySelector('.prompt-host')).toBeNull();
  });

  it('9.4 --c-remote: Kontrast als Text ≥ 4,5:1 und als Rahmen ≥ 3:1, Abstand zu attn, warn, danger, keine Animation', () => {
    for (const bg of ['panel', 'panel2', 'term', 'bg'] as const) expect(contrastRatio(colors.remote, colors[bg]), bg).toBeGreaterThanOrEqual(4.5);
    const rgb = (h: string) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
    const dist = (a: string, b: string) => Math.hypot(...rgb(a).map((v, i) => v - rgb(b)[i]));
    for (const other of [colors.attn, colors.warn, colors.danger]) expect(dist(colors.remote, other)).toBeGreaterThan(70);
    for (const [sel, body] of rules.filter(([s]) => /\.remote|prompt-host|taskbar-device/.test(s))) expect(body, sel).not.toMatch(/animation|transition|box-shadow/);
    expect(rules.find(([s]) => s === '.window.remote')?.[1]).toMatch(/double/);
  });

  it('9.5 Anmeldung M3 → einmal „Angemeldet auf kiste-pc (Fernwartung)“; Neuladen → keine Ansage; Abmelden → „Zurück“', () => {
    let grab!: ReturnType<typeof useGame>;
    function Grab() {
      grab = useGame();
      return null;
    }
    const post = { ...at('m3-post'), tip: null };
    const r = render(
      <GameProvider initial={post}>
        <Feedback />
        <Grab />
      </GameProvider>,
    );
    const announce = () => document.querySelector('.announce')?.textContent ?? '';
    expect(announce()).not.toMatch(/Angemeldet/);
    rtlAct(() => grab.act({ type: 'emit', event: 'mail.action:kiste-anfrage' }));
    // Annehmen allein meldet nicht an; die Anmeldung läuft, die Kennung zeigt das, angesagt wird erst das Ergebnis.
    expect(announce()).not.toMatch(/Angemeldet/);
    rtlAct(() => grab.act({ type: 'terminalRun', raw: 'verbinde kiste-pc' }));
    expect(announce()).not.toMatch(/Angemeldet/);
    rtlAct(() => grab.act({ type: 'loginInsert', access: 'm3-kiste-netz' }));
    expect(announce().match(/Angemeldet auf kiste-pc \(Fernwartung\)/g)).toHaveLength(1);
    r.unmount();
    const r2 = render(
      <GameProvider initial={grab.state}>
        <Feedback />
        <Grab />
      </GameProvider>,
    );
    expect(announce()).not.toMatch(/Angemeldet/);
    rtlAct(() => grab.act({ type: 'terminalRun', raw: 'trennen' }));
    expect(announce().match(/Zurück auf deinem Notebook/g)).toHaveLength(1);
    r2.unmount();
  });
});

describe('10 Bericht in der Mail-App (report-mail, design.md D17)', () => {
  const all = playAll();
  const at = (id: string) => all.find((s) => beatOf(s) === id)!;
  let live: ReturnType<typeof useGame> | null = null;
  function Probe() {
    live = useGame();
    return null;
  }
  const tabNames = () => screen.getAllByRole('tab').map((t) => t.textContent);

  it('vor m10-report kein Reiter „Bericht verfassen“', () => {
    const s = all.find((x) => x.apps.includes('mail') && beatOf(x) === 'm8-workshop')!;
    setup(<MailApp />, s);
    expect(screen.queryByRole('tab', { name: /Bericht verfassen/ })).toBeNull();
    expect(tabNames()).toEqual(['Mein Postfach', 'Gesendet']);
  });

  it('M2: Mail öffnet auf „Bericht verfassen“ mit An: Frau Demir und setzt report.opened:ag', () => {
    const s = at('m2-bericht');
    expect(s.flags).not.toContain('report.opened:ag');
    setup(
      <>
        <MailApp />
        <Probe />
      </>,
      s,
    );
    expect(screen.getByRole('tab', { name: 'Bericht verfassen', selected: true })).toBeInTheDocument();
    expect(screen.getByText(/^Frau Demir/)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Bericht senden' })).toBeInTheDocument();
    expect(live!.state.flags).toContain('report.opened:ag');
  });

  it('Mail-Fenster schon offen, Bericht-Beat beginnt → wechselt auf „Bericht verfassen“ (Review S3)', () => {
    const before = all[all.findIndex((s) => beatOf(s) === 'm2-bericht') - 1];
    setup(
      <>
        <MailApp />
        <Probe />
      </>,
      before,
    );
    expect(screen.queryByRole('tab', { name: /Bericht verfassen/ })).toBeNull();
    expect(screen.getByRole('tab', { name: 'Mein Postfach', selected: true })).toBeInTheDocument();
    // Übergang in den Bericht-Beat, während das Mail-Fenster offen ist (Stand wie im echten Spiel).
    rtlAct(() => live!.act({ type: 'load', state: at('m2-bericht') }));
    expect(screen.getByRole('tab', { name: 'Bericht verfassen', selected: true })).not.toHaveTextContent('Neu');
    expect(screen.getByRole('button', { name: 'Bericht senden' })).toBeInTheDocument();
    expect(live!.state.flags).toContain('report.opened:ag');
  });

  it('abgewählter vorbelegter Punkt fehlt in „Gesendet“; Senden erzeugt keine Zahl, die Antwort genau eine', async () => {
    const s = all.find((x) => beatOf(x) === 'm2-bericht')!;
    const withKopie: GameState = { ...s, flags: [...s.flags, 'grenze.kopie'], readMails: [...s.mails] };
    const { user } = setup(
      <>
        <MailApp />
        <Probe />
      </>,
      withKopie,
    );
    const kopie = screen.getByRole('checkbox', { name: 'Kopie in Lenas Ordner bestätigt' });
    expect(kopie).toBeChecked();
    await user.click(kopie);
    for (const name of [/Getarnter Prozess/, /Versteckter Ordner/, /Drei gemerkte/, /Passwörter der drei/, /entfernen lassen/, /Generatoren/]) {
      await user.click(screen.getByRole('checkbox', { name }));
    }
    expect(unreadMailCount(live!.state)).toBe(0);
    await user.click(screen.getByRole('button', { name: 'Bericht senden' }));
    expect(live!.state.sentReports).toEqual([{ id: 'ag', options: expect.not.arrayContaining(['kopie']) }]);
    expect(unreadMailCount(live!.state)).toBe(1);
    expect(live!.state.mails.at(-1)).toBe('reply-ag');
    await user.click(screen.getByRole('tab', { name: 'Gesendet' }));
    const view = document.querySelector('.mail-view')!;
    expect(view).toHaveTextContent('Bericht zum AG-Laptop');
    expect(view).toHaveTextContent(/Getarnter Prozess/);
    expect(view).not.toHaveTextContent(/Kopie in Lenas Ordner/);
    expect(view).toHaveTextContent('Viele Grüße');
  });

  it('„Gesendet“ nach M2 zeigt zwei Berichte, neueste zuerst; leer mit Leertext; Tastatur wie die übrigen Reiter', async () => {
    const s: GameState = { ...at('m3-post'), sentReports: [{ id: 'mika', options: [] }, { id: 'ag', options: ['prozess'] }] };
    const { user, unmount } = setup(<MailApp />, s);
    screen.getByRole('tab', { name: 'Mein Postfach' }).focus();
    await user.keyboard('{ArrowRight}');
    expect(screen.getByRole('tab', { name: 'Gesendet', selected: true })).toHaveFocus();
    const items = within(screen.getByRole('list', { name: 'Gesendete Mails' })).getAllByRole('button');
    expect(items.map((b) => b.querySelector('strong')!.textContent)).toEqual(['Bericht zum AG-Laptop', 'Bericht zu Friedrichs Testkonto']);
    expect(screen.queryByRole('textbox')).toBeNull();
    unmount();
    const { user: u2 } = setup(<MailApp />, { ...at('m3-post'), sentReports: [] });
    await u2.click(screen.getByRole('tab', { name: 'Gesendet' }));
    expect(screen.getByText('Noch nichts gesendet.')).toBeInTheDocument();
  });
});

describe('11 Pinnwand nach Missionen (clue-board, design.md D18)', () => {
  const all = playAll();
  const m3 = all.find((s) => beatOf(s) === 'm3-orientieren') ?? all.find((s) => beatOf(s)?.startsWith('m3-') && beatOf(s) !== 'm3-post')!;
  const mixed = (seen = 3): GameState => ({ ...m3, clues: ['kruemel', 'skingen-pro', 'gemeinsam'], cluesSeen: seen });
  const group = (name: RegExp) => screen.getByRole('heading', { name }).closest('.mission-group') as HTMLElement;
  const isOpen = (g: HTMLElement) => g.querySelector('.mission-group-toggle')!.getAttribute('aria-expanded') === 'true';

  it('M3 zeigt M1 bis M3, nur M3 offen; Überschrift mit Zahl', () => {
    setup(<PinnwandApp />, mixed());
    const titles = [...document.querySelectorAll('.mission-group-title')].map((h) => h.textContent);
    expect(titles).toEqual(['Mission 1 (1)', 'Mission 2 (1)', 'Mission 3 (1)']);
    expect(isOpen(group(/^Mission 1/))).toBe(false);
    expect(isOpen(group(/^Mission 2/))).toBe(false);
    expect(isOpen(group(/^Mission 3/))).toBe(true);
  });

  it('Enter auf dem Knopf in der Überschrift klappt auf; nach Schließen und Öffnen wieder Standard; nichts gespeichert', async () => {
    const { user, unmount } = setup(<PinnwandApp />, mixed());
    const toggle = within(screen.getByRole('heading', { name: /^Mission 1/, level: 4 })).getByRole('button', { expanded: false });
    expect(group(/^Mission 1/).querySelector('.mission-group-body')).toHaveAttribute('hidden');
    toggle.focus();
    await user.keyboard('{Enter}');
    await waitFor(() => expect(isOpen(group(/^Mission 1/))).toBe(true));
    const stored = JSON.stringify({ ...localStorage });
    expect(stored).not.toMatch(/openGroups|mission-group|"open"/);
    unmount();
    setup(<PinnwandApp />, mixed());
    expect(isOpen(group(/^Mission 1/))).toBe(false);
    expect(isOpen(group(/^Mission 3/))).toBe(true);
  });

  it('aktuelle Mission ohne Karten: „Noch keine Hinweise“; leere frühere Gruppen fehlen', () => {
    setup(<PinnwandApp />, { ...m3, clues: ['kruemel'], cluesSeen: 1 });
    const titles = [...document.querySelectorAll('.mission-group-title')].map((h) => h.textContent);
    expect(titles).toEqual(['Mission 1 (1)', 'Mission 3 (0)']);
    expect(within(group(/^Mission 3/)).getByText('Noch keine Hinweise')).toBeInTheDocument();
  });

  it('Krümel gesammelt → Pinnwand-Symbol „Neu“, kein attn', () => {
    const s = all.find((x) => x.clues.includes('kruemel'))!;
    const fresh: GameState = { ...readAllBut(s), cluesSeen: s.clues.length - 1, tip: null };
    setup(<Desktop />, fresh);
    const icon = within(icons()).getByRole('button', { name: /^Pinnwand/ });
    expect(icon).toHaveAccessibleName(expect.stringMatching(/neue Hinweise/));
    expect(icon).toHaveTextContent('Neu');
    expect(icon).not.toHaveClass('attn');
  });

  it('Pinnwand öffnen → neue Karte leuchtet einmal, danach nicht mehr neu', () => {
    let live: GameState | null = null;
    function Probe() {
      live = useGame().state;
      return null;
    }
    const s = mixed(2);
    setup(
      <>
        <PinnwandApp />
        <Probe />
      </>,
      s,
    );
    expect(live!.cluesSeen).toBe(3);
    const card = screen.getByText(/Büro und Gäste/).closest('li')!;
    expect(card).toHaveClass('attn');
  });

  it('neue Karte in zugeklappter Gruppe → Überschrift „Neu“, bleibt neu', () => {
    let live: GameState | null = null;
    function Probe() {
      live = useGame().state;
      return null;
    }
    // Karte von Mission 2 ungesehen, während Mission 3 läuft (z. B. migrierter Sonderfall): Gruppe zu.
    setup(
      <>
        <PinnwandApp />
        <Probe />
      </>,
      { ...m3, clues: ['kruemel', 'skingen-pro'], cluesSeen: 1 },
    );
    expect(isOpen(group(/^Mission 2/))).toBe(false);
    expect(screen.getByRole('heading', { name: /^Mission 2 \(1\)/ })).toHaveTextContent('Mission 2 (1) · Neu');
    expect(live!.cluesSeen).toBe(1);
  });

  it('11.5 Direkteinstieg: nur die Gruppe der gewählten Mission', () => {
    for (const m of MISSIONS.filter((x) => x.id !== 'prolog')) {
      const s = createReducer(BEATS)(initialState(), { type: 'startMission', mission: m.id, settings: DEFAULT_SETTINGS, name: 'Nova', now: 1 });
      expect(s.clues, m.id).toEqual([]);
      const { unmount } = setup(<PinnwandApp />, s);
      const titles = [...document.querySelectorAll('.mission-group-title')].map((h) => h.textContent);
      // Am Tor eines Auftrags mit Vorwarnung steht noch die Mission davor (`shownMission`), das Thema bleibt verborgen.
      const shown = m.sensitive ? MISSIONS[MISSIONS.indexOf(m) - 1] : m;
      expect(titles, m.id).toEqual([`${ui(`mission.${shown.id}.title` as UiKey).split(':')[0]} (0)`]);
      // B3: „Noch keine Hinweise“ genau einmal (allgemeiner Hinweis oben).
      expect(screen.getAllByText(/^Noch keine Hinweise/), m.id).toHaveLength(1);
      unmount();
    }
  });
});

describe('Review S2/S3: Mail-App nach Migration und bei neuem Formular', () => {
  let grab!: ReturnType<typeof useGame>;
  function Grab() {
    grab = useGame();
    return null;
  }
  it('S2: migrierter Stand vom Anfang von Mission 3 → vorgewählt ist der neue Auftrag, nicht die gelesene Antwort', () => {
    const s = restoreState(structuredClone(SAVE_V9_M3), 1);
    expect(s.mails.at(-1)).toBe('reply-ag');
    setup(
      <>
        <MailApp />
        <Grab />
      </>,
      s,
    );
    expect(screen.getByRole('heading', { level: 3 })).toHaveTextContent(MAILS['kiste-anfrage'].subject);
    expect(unreadMailCount(grab.state)).toBe(0);
  });
});

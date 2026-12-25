/** App „Dachkatze“ (add-mission-9-der-cheat): jeder Schritt, alle Stile, Neuladen mittendrin, falsche Eingaben, Werkstatt. */
import { act as rtlAct, fireEvent, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { bauDial, GRENZE_TASK, KARTE_TASK, M9, RUNDE_DIAL } from '../../../content/de/arcade';
import { GameProvider, useGame } from '../../../engine/GameContext';
import type { GameState, Settings, Style } from '../../../engine/types';
import { replay } from '../../../logic/arcade/core';
import { BOOST_DEMO, DACH, DACH_DEMO, STANDARD } from '../../../logic/arcade/levels';
import { dialOf, marksOf } from '../../../logic/registers';
import { beat9, directM9, M9_STEPS, playM9 } from '../../../test/m9';
import { DachkatzeApp } from '../../apps/Dachkatze';
import type { ArcadeGameProps, ArcadeReplayProps } from '../props';
import { kette, leseZahl, schrittVon, vorspiel, zahl } from './logik';
import { SpielwerkstattOhneStand } from './Spielwerkstatt';

let feld: ArcadeGameProps;
let geist: ArcadeReplayProps | null;
vi.mock('../lazy', () => ({
  ArcadeGame: (p: ArcadeGameProps) => {
    feld = p;
    return <div data-testid="feld" />;
  },
  ArcadeReplay: (p: ArcadeReplayProps) => {
    geist = p;
    return <div data-testid="geist" />;
  },
}));
beforeEach(() => {
  geist = null;
});

let game: ReturnType<typeof useGame>;
const Spy = () => {
  game = useGame();
  return null;
};
const at = (id: string, settings: Partial<Settings> = {}): GameState => playM9(directM9(settings)).find((s) => beat9(s) === id)!;
const open = (s: GameState) => {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider initial={s}><DachkatzeApp /><Spy /></GameProvider>) };
};
const btn = (name: string | RegExp) => screen.getByRole('button', { name });
const titel = () => screen.getByRole('heading', { level: 3 }).textContent;
const an = () => document.querySelectorAll('.lampe[data-an="true"]').length;
const mitP = () => document.querySelectorAll('.lampe.pixel').length;
const status = () => screen.getAllByRole('status').map((r) => r.textContent).filter(Boolean).join(' ');
/** Eine Runde im gemockten Feld: Züge laufen durch den echten Kern. */
const runde = (moves: readonly (typeof DACH_DEMO)[number][]) => rtlAct(() => feld.onDone?.(replay(DACH, feld.rules, moves)));
const STILE: Style[] = ['user', 'admin', 'root'];

describe('Rechnungen', () => {
  it('Zahlen: Punkt, echtes Minus, nur Ziffern und Minus', () => {
    expect(zahl(999_999)).toBe('999.999');
    expect(zahl(-5)).toBe('−5');
    expect(leseZahl(' -5 ')).toEqual({ n: -5 });
    expect(leseZahl('−5')).toEqual({ n: -5 });
    expect(Object.is((leseZahl('-0') as { n: number }).n, 0)).toBe(true);
    expect(leseZahl('')).toEqual({ fehler: 'leer' });
    for (const t of ['abc', '1e5', '999.999', '--4', '-', '3 4', '0x10']) expect(leseZahl(t), t).toEqual({ fehler: 'zeichen' });
    expect(leseZahl('1000000')).toEqual({ fehler: 'gross' });
    expect(leseZahl('-999999')).toEqual({ n: -999_999 });
  });
  it('Lichterkette: 12 von Pixel, höchstens 40, nie unter 0', () => {
    expect(kette(0)).toEqual({ an: 12, erkennbar: true });
    expect(kette(6)).toEqual({ an: 18, erkennbar: true });
    expect(kette(40)).toEqual({ an: 40, erkennbar: false });
    expect(kette(-5)).toEqual({ an: 7, erkennbar: false });
    expect(kette(-999_999).an).toBe(0);
  });
  it('Vorspielen nur für Werte, zu denen eine fertige Runde passt', () => {
    expect(vorspiel(STANDARD)).toBe(DACH_DEMO);
    expect(vorspiel({ ...STANDARD, sprungkraft: 4 })).toBe(BOOST_DEMO);
    expect(vorspiel({ ...STANDARD, sprungkraft: 5 })).toBeUndefined();
    expect(vorspiel({ ...STANDARD, drohnen: 2 })).toBeUndefined();
  });
  it('Ansicht aus dem Spielstand; abgeschlossen oder andere Mission heißt Werkstatt', () => {
    expect(schrittVon(at('m9-grenze'))).toBe('grenze');
    expect(schrittVon(at('m9-ende'))).toBe('werkstatt');
    expect(schrittVon({ beat: 3, flags: ['mission.closed:m9'] })).toBe('werkstatt');
  });
});

describe('Schritte', () => {
  it('Spielen: Zettel und Lampen, dann Weiter mit Fokus auf der neuen Überschrift', async () => {
    const { user } = open(at('m9-spielen'));
    expect(an()).toBe(12);
    expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull();
    runde(DACH_DEMO);
    expect(game.state.flags).toContain(M9.gespielt);
    expect(titel()).toBe('Spiel eine Runde');
    expect(an()).toBe(18);
    expect(mitP()).toBe(12);
    expect(status()).toContain('6 Funken');
    await user.click(btn('Weiter'));
    expect(titel()).toBe('Ändere den Zettel');
    expect(screen.getByRole('heading', { level: 3 })).toHaveFocus();
  });

  it('Spielen: Eine zweite Runde vor „Weiter“ schreibt einen neuen Zettel', () => {
    open(at('m9-spielen'));
    runde(DACH_DEMO);
    const kurz = 'RRRRSRRRRSRRRRRLSR'.split('').map((c) => ({ R: 'rechts', L: 'links', S: 'springen' })[c]) as typeof DACH_DEMO;
    runde(kurz);
    expect(dialOf(game.state, RUNDE_DIAL)).toBe(4);
    expect(an()).toBe(16);
  });

  it('Zettel im Stil user: Knöpfe, alle 40 Lampen an, Pixels sind nicht mehr zu erkennen', async () => {
    const { user } = open(at('m9-zettel', { style: 'user' }));
    expect(screen.queryByRole('textbox')).toBeNull();
    expect(mitP()).toBe(12);
    await user.click(btn('999.999'));
    expect(btn('999.999')).toHaveAttribute('aria-pressed', 'true');
    await user.click(btn('Abschicken'));
    expect(an()).toBe(40);
    expect(mitP()).toBe(0);
    expect(status()).toContain('999.999 Lampen. Wir haben nur 40.');
    expect(game.state.flags).toContain(M9.gefaelscht);
    // Der Schritt bleibt stehen, man darf weiterprobieren.
    await user.click(btn('−5'));
    await user.click(btn('Abschicken'));
    expect(an()).toBe(7);
    await user.click(btn('Weiter'));
    expect(titel()).toBe('Wohin mit der Prüfung?');
    expect(an()).toBe(7);
  });

  it.each(['admin', 'root'] as const)('Zettel im Stil %s: tippen, Unfug wird freundlich gemeldet', async (style) => {
    const { user } = open(at('m9-zettel', { style }));
    const feldZahl = screen.getByRole('textbox', { name: 'Zahl auf dem Zettel' });
    expect(feldZahl).toHaveValue('6');
    await user.click(btn('Abschicken'));
    expect(status()).toContain('echte Zahl');
    expect(game.state.flags).not.toContain(M9.gefaelscht);
    for (const [t, m] of [['viele', 'nur Ziffern'], ['5000000', 'passt nicht auf den Zettel']] as const) {
      await user.clear(feldZahl);
      await user.type(feldZahl, `${t}{Enter}`);
      expect(screen.getByRole('alert')).toHaveTextContent(m);
      expect(feldZahl).toHaveAttribute('aria-invalid', 'true');
    }
    await user.clear(feldZahl);
    await user.click(btn('Abschicken'));
    expect(screen.getByRole('alert')).toHaveTextContent('Da fehlt noch eine Zahl.');
    await user.type(feldZahl, '40{Enter}');
    expect(game.state.flags).toContain(M9.gefaelscht);
    expect(an()).toBe(40);
  });

  it('Wohin: im Spiel kommt die Fälschung durch, auf dem Server prallt sie ab', async () => {
    const { user } = open(at('m9-wohin'));
    await user.click(btn('Ins Spiel einbauen'));
    expect(status()).toContain('Kommt trotzdem durch!');
    expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull();
    expect(within(screen.getByRole('group', { name: 'Weg zum Server' })).getByText('ist da')).toBeInTheDocument();
    await user.click(btn('Auf dem Server einbauen'));
    expect(within(screen.getByRole('group', { name: 'Weg zum Server' })).getByText('abgelehnt')).toBeInTheDocument();
    await user.click(btn('Weiter'));
    expect(titel()).toBe('Probier Grenzen aus');
  });

  it('Wohin: Nach dem Neuladen steckt die Karte noch im Spiel', () => {
    open(M9_STEPS.imSpiel(at('m9-wohin')));
    expect(screen.queryByRole('button', { name: 'Ins Spiel einbauen' })).toBeNull();
    expect(status()).toContain('Kommt trotzdem durch!');
  });

  it.each(STILE)('Grenze im Stil %s: beide Fehler sehen, Gesehenes bleibt, keine Grenze passt', async (style) => {
    const { user } = open(at('m9-grenze', { style }));
    const grenze = async (n: number) => {
      if (style === 'user') await user.click(btn(String(n)));
      else {
        const box = screen.getByRole('textbox', { name: 'Grenze für die Funken' });
        await user.clear(box);
        await user.type(box, String(n));
      }
      await user.click(btn('Testen'));
    };
    await user.click(btn('Testen'));
    expect(screen.getByRole('alert')).not.toBeEmptyDOMElement();
    await grenze(5);
    const zettel = within(screen.getByRole('list', { name: 'Testzettel' })).getAllByRole('listitem').map((l) => l.textContent);
    expect(zettel[1]).toMatch(/Pixel.*ehrlich.*abgelehnt.*falsch entschieden/);
    expect(zettel[2]).toMatch(/Raptors Test 1.*gefälscht.*abgelehnt.*richtig entschieden/);
    expect(marksOf(game.state, GRENZE_TASK)).toEqual(['streng']);
    await grenze(6);
    expect(status()).toContain('Keine Grenze trennt sauber');
    expect(within(screen.getByRole('list', { name: 'Das hast du schon gesehen' })).getAllByRole('listitem')).toHaveLength(2);
    await user.click(btn('Weiter'));
    expect(titel()).toBe('Lass den Server nachspielen');
  });

  it('Grenze: Minus wird erklärt, Gesehenes übersteht das Neuladen', async () => {
    const { user } = open(M9_STEPS.streng(at('m9-grenze')));
    expect(screen.getByText('Zu streng: Ehrliche fliegen raus.')).toBeInTheDocument();
    await user.type(screen.getByRole('textbox'), '-3{Enter}');
    expect(screen.getByRole('alert')).toHaveTextContent('Eine Grenze unter 0');
  });

  it.each(STILE)('Nachspielen im Stil %s: Schalter, alles richtig, dann die Gegenprobe bis zum Ende', async (style) => {
    const { user } = open(at('m9-nachspielen', { style }));
    const tipp = screen.queryByRole('group', { name: /Welcher Testzettel/ });
    expect(!!tipp).toBe(style === 'root');
    if (tipp) await user.click(within(tipp).getByRole('button', { name: 'Raptors Test 2' }));
    await user.click(screen.getByRole('radio', { name: 'Auch die Züge' }));
    const zettel = within(screen.getByRole('list', { name: 'Testzettel' })).getAllByRole('listitem').map((l) => l.textContent);
    expect(zettel.every((z) => z?.includes('richtig entschieden'))).toBe(true);
    expect(zettel[3]).toContain('Server zählt: 1');
    expect(!!screen.queryByText('Dein Tipp: Raptors Test 2')).toBe(style === 'root');
    await user.click(btn('Weiter'));
    expect(titel()).toBe('Gegenprobe: Ändere dein Spiel');

    // Ohne Runde passiert nichts.
    await user.click(btn('Runde abschicken'));
    expect(geist).toBeNull();
    // Gleiche Regeln, gleiches Ergebnis.
    runde(DACH_DEMO);
    await user.click(btn('Runde abschicken'));
    expect(geist!.rules).toEqual(STANDARD);
    rtlAct(() => geist!.onEnd?.(replay(DACH, STANDARD, geist!.moves)));
    expect(status()).toContain('dasselbe');
    expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull();

    fireEvent.change(screen.getByRole('slider', { name: 'Sprungkraft' }), { target: { value: '4' } });
    expect(feld.demo).toBe(BOOST_DEMO);
    // Neuer Wert: Die alte Sendung ist vergessen.
    expect(screen.queryByTestId('geist')).toBeNull();
    runde(BOOST_DEMO);
    expect(status()).toContain('Deine Runde: 6 Funken. Schick sie ab!');
    await user.click(btn('Runde abschicken'));
    // Geschafft, aber erst zu Ende sehen.
    expect(game.state.flags).toContain(M9.gegenprobe);
    expect(screen.getByTestId('geist')).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Weiter' })).toBeNull();
    rtlAct(() => geist!.onEnd?.(replay(DACH, STANDARD, geist!.moves)));
    expect(status()).toContain('Abgelehnt. Mit der Server-Regel kommt die Katze gar nicht am Ausgang an.');
    await user.click(btn('Weiter'));
    expect(titel()).toBe('Und die Lampen?');
  });

  it('Nach dem Umlegen neu geladen: gleich die Gegenprobe, ohne Fokus zu stehlen', () => {
    open(M9_STEPS.zuege(at('m9-nachspielen')));
    expect(titel()).toBe('Gegenprobe: Ändere dein Spiel');
    expect(document.body).toHaveFocus();
    expect(screen.getByRole('slider', { name: 'Sprungkraft' })).toHaveAttribute('max', '6');
  });

  it.each([['m9-spielen', 'Spiel eine Runde'], ['m9-zettel', 'Ändere den Zettel'], ['m9-wohin', 'Wohin mit der Prüfung?'], ['m9-grenze', 'Probier Grenzen aus'], ['m9-nachspielen', 'Lass den Server nachspielen'], ['m9-lampen', 'Und die Lampen?'], ['m9-ende', 'Spielwerkstatt']])('Neuladen in %s zeigt „%s“', (id, text) => {
    open(at(id));
    expect(titel()).toBe(text);
  });

  it('Entscheidung im Chat: Die Ansicht folgt ohne Klick', () => {
    open(at('m9-lampen'));
    rtlAct(() => game.act({ type: 'load', state: at('m9-ende') }));
    expect(titel()).toBe('Spielwerkstatt');
  });
});

describe('Spielwerkstatt', () => {
  it('in der App: Regler und Codezeile ändern sich gemeinsam und stehen im Spielstand', async () => {
    const { user } = open(M9_STEPS.close(at('m9-ende')));
    expect(game.state.flags).toContain('mission.closed:m9');
    const code = () => screen.getByRole('textbox', { name: /Sprungkraft/ });
    fireEvent.change(screen.getByRole('slider', { name: 'Sprungkraft' }), { target: { value: '5' } });
    expect(code()).toHaveValue('5');
    expect(feld.rules.sprungkraft).toBe(5);
    await user.clear(code());
    await user.type(code(), '7');
    expect(screen.getByRole('slider', { name: 'Sprungkraft' })).toHaveValue('7');
    expect(dialOf(game.state, bauDial('sprungkraft'))).toBe(7);
    await user.clear(code());
    await user.type(code(), '12');
    expect(status()).toContain('sprungkraft geht von 1 bis 9.');
    await user.tab();
    expect(code()).toHaveValue('1');
    await user.click(code());
    await user.keyboard('{ArrowUp}');
    expect(code()).toHaveValue('2');

    await user.selectOptions(screen.getByRole('combobox', { name: 'Wenn' }), 'funke');
    expect(marksOf(game.state, KARTE_TASK)).toEqual([]);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Dann' }), 'sprung');
    expect(marksOf(game.state, KARTE_TASK)).toEqual(['funke', 'sprung']);
    expect(screen.getByText('wenn funke: sprungkraft = sprungkraft + 1')).toBeInTheDocument();
    expect(feld.card).toEqual({ when: 'funke', then: 'sprung' });

    await user.click(btn('Zurücksetzen'));
    expect(feld.rules).toEqual(STANDARD);
    expect(feld.card).toBeNull();
    expect(screen.getByRole('combobox', { name: 'Wenn' })).toHaveValue('');
    expect(status()).toContain('Alles wieder wie am Anfang.');
  });

  it('eine unabhängige Aktion gibt dem laufenden Spiel keine neuen Regeln', () => {
    open(at('m9-ende'));
    const vorher = feld.rules;
    rtlAct(() => game.act({ type: 'setSettings', settings: { fontSize: 'gross' } }));
    expect(feld.rules).toBe(vorher);
  });

  it('ohne Stand: Karte ändert nur „gerade“, die eingestellten Werte bleiben', async () => {
    const user = userEvent.setup();
    render(<SpielwerkstattOhneStand />);
    await user.selectOptions(screen.getByRole('combobox', { name: 'Dann' }), 'sprung');
    await user.selectOptions(screen.getByRole('combobox', { name: 'Wenn' }), 'funke');
    const lauf = replay(DACH, STANDARD, ['rechts']);
    rtlAct(() => feld.onStep?.({ ...lauf, rules: { ...STANDARD, sprungkraft: 4 } }));
    expect(screen.getByText('gerade 4')).toBeInTheDocument();
    expect(screen.getByRole('slider', { name: 'Sprungkraft' })).toHaveValue('3');
    expect(feld.rules).toEqual(STANDARD);
    rtlAct(() => feld.onStep?.({ ...lauf, done: true }));
    expect(screen.queryByText(/^gerade/)).toBeNull();
    expect(screen.getAllByRole('slider')).toHaveLength(4);
  });
});

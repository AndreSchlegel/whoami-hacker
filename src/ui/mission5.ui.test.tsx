/** Feed-Labor (add-mission-5-endlosschleife, Gruppe 4): Reiter, Regler, Vorhersage, Runden, Umbau, Kasten, Zeitungsseite. */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { BOX_SOLUTION, POSTS, type Weights } from '../content/de/feed';
import { GameProvider, useGame } from '../engine/GameContext';
import type { GameState, Settings, Style } from '../engine/types';
import { ui } from '../logic/text';
import { beat5, directM5, M5_STEPS, nachbau5, playM5, umbau5, UMBAU_SOLUTION, type Serie5 } from '../test/m5';
import { FeedLaborApp, placesText } from './apps/FeedLabor';
import { FOLDER_SHEETS } from './folderSheets';
import { MissionFolder } from './MissionFolder';
import { Overlays } from './Overlays';

let game: ReturnType<typeof useGame>;
const Spy = () => {
  game = useGame();
  return null;
};
const at = (id: string, settings: Partial<Settings> = {}, way: Serie5 = 'aus') => playM5(directM5(settings), { way }).find((s) => beat5(s) === id)!;
const open = (s: GameState, el = <FeedLaborApp />) => {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider initial={s}>{el}<Spy /></GameProvider>) };
};
const btn = (name: string | RegExp) => screen.getByRole('button', { name });
const tabs = () => screen.getAllByRole('tab').map((t) => t.textContent);
const live = () => screen.getAllByRole('status').map((r) => r.textContent).filter(Boolean);
const slider = (name: string) => screen.getByRole('slider', { name });

let fetchSpy: ReturnType<typeof vi.fn>;
beforeEach(() => {
  fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
});
afterEach(() => {
  expect(fetchSpy).not.toHaveBeenCalled();
  vi.unstubAllGlobals();
});

it('eingestellte, noch nicht berechnete Regler überstehen einen Reiterwechsel', async () => {
  const { user } = open(at('m5-nachbau'));
  const s = screen.getAllByRole('slider')[0];
  s.focus();
  await user.keyboard('{End}');
  const want = s.getAttribute('aria-valuenow');
  await user.keyboard('{Home}');
  expect(screen.getAllByRole('slider')[0].getAttribute('aria-valuenow')).not.toBe(want);
  await user.keyboard('{End}');
  await user.click(screen.getByRole('tab', { name: 'Protokoll' }));
  await user.click(screen.getByRole('tab', { name: 'Nachbau' }));
  expect(screen.getAllByRole('slider')[0]).toHaveAttribute('aria-valuenow', want);
});

describe('4.1 Reiter und Protokoll', () => {
  it('Reiter erscheinen einzeln, ohne gesperrte Vorschau', () => {
    const expected: [string, string[]][] = [
      ['m5-protokoll', ['Protokoll']],
      ['m5-nachbau', ['Protokoll', 'Nachbau']],
      ['m5-schleife', ['Protokoll', 'Nachbau']],
      ['m5-umbau', ['Protokoll', 'Nachbau', 'Umbau']],
      ['m5-serie', ['Protokoll', 'Nachbau', 'Umbau']],
      ['m5-kasten', ['Protokoll', 'Nachbau', 'Umbau', 'Zeitungsseite']],
    ];
    for (const [beat, names] of expected) {
      const { unmount } = open(at(beat));
      expect(tabs(), beat).toEqual(names);
      expect(screen.getAllByRole('tab').at(-1)).toHaveAttribute('aria-selected', 'true');
      unmount();
    }
  });

  it('falsche Antworten mit eigener Rückmeldung; richtig: Fokus bleibt im Labor, „Weiter“ führt zum neuen Reiter', async () => {
    const { user } = open(at('m5-protokoll'));
    await user.click(btn('Skaten'));
    expect(live()).toEqual(['Lang, ja. Aber da hat Mo auch geliket.']);
    await user.click(btn('Musik'));
    expect(live()[0]).toMatch(/Spalte „Angeschaut“/);
    await user.click(btn('Zoff'));
    expect(live()).toEqual(['Zoff: sehr lang angeschaut, 0 Likes.']);
    expect(document.activeElement).not.toBe(document.body);
    expect(screen.getByRole('tab', { name: 'Protokoll' })).toHaveAttribute('aria-selected', 'true');
    await user.click(btn('Weiter zu „Nachbau“'));
    expect(screen.getByRole('tab', { name: 'Nachbau' })).toHaveFocus();
  });
});

describe('4.2 Nachbau', () => {
  it('nur mit Tastatur lösen: Regler, Vorhersage, genau ein Satz in der Live-Region', async () => {
    const { user } = open(at('m5-nachbau', { style: 'user' }));
    expect(screen.getAllByRole('slider')).toHaveLength(2);
    expect(screen.getByText('Like und Folgen hab ich schon herausgefunden. – Nyx')).toBeInTheDocument();
    slider('Hinschauen').focus();
    await user.keyboard('{End}');
    expect(slider('Hinschauen')).toHaveAttribute('aria-valuetext', 'stark, 3 von 3');
    await user.keyboard('{ArrowRight}');
    expect(slider('Hinschauen')).toHaveAttribute('aria-valuenow', '3');
    // Erst der Knopf wirkt.
    expect(game.state.dials).not.toHaveProperty('m5-nachbau-look');
    btn('Neu berechnen').focus();
    await user.keyboard('{Enter}');
    const ask = screen.getByRole('group', { name: /ganz oben/ });
    expect(within(ask).getAllByRole('button')).toHaveLength(4);
    await user.click(within(ask).getByRole('button', { name: 'Weiß ich nicht' }));
    expect(live()).toHaveLength(1);
    expect(live()[0]).toMatch(/^(Platz .* noch nicht\.|Noch stimmt kein Platz\.)$/);
    expect(document.activeElement).not.toBe(document.body);
    slider('Aufreger').focus();
    await user.keyboard('{ArrowUp}{ArrowUp}');
    await user.click(btn('Neu berechnen'));
    await user.click(within(screen.getByRole('group', { name: /ganz oben/ })).getByRole('button', { name: /UNFASSBAR/ }));
    expect(live()).toContain('Alle vier Plätze stimmen. So sortiert Swyp für Mo.');
    expect(screen.getByText(/^Dein Tipp: UNFASSBAR.*Jetzt oben: UNFASSBAR/)).toBeInTheDocument();
    expect(beat5(game.state)).toBe('m5-schleife');
    expect(screen.queryByRole('slider')).toBeNull();
  });

  it('ab der dritten Berechnung keine Frage mehr; der Tipp steht nicht im Spielstand', async () => {
    const { user } = open(at('m5-nachbau', { style: 'root' }));
    for (let i = 0; i < 2; i++) {
      await user.click(btn('Neu berechnen'));
      await user.click(within(screen.getByRole('group', { name: /ganz oben/ })).getAllByRole('button')[0]);
    }
    await user.click(btn('Neu berechnen'));
    expect(screen.queryByRole('group', { name: /ganz oben/ })).toBeNull();
    expect(Object.keys(game.state.dials).filter((k) => !/^m5-nachbau-(look|like|follow|hype|versuche)$/.test(k))).toEqual([]);
  });

  it('Knöpfe weniger und mehr; Karten mit Thema, Alter, Länge und Ende; „Warum hier?“ mit der Rechnung', async () => {
    const { user } = open(at('m5-schleife'));
    const swyp = screen.getByRole('region', { name: 'So sortiert Swyp für Mo' });
    const cards = within(swyp).getAllByRole('listitem');
    expect(cards).toHaveLength(POSTS.length);
    expect(cards[0]).toHaveTextContent(/Karte 1 von 10.*UNFASSBAR.*Zoff.*Länge 0:58.*vor 6 Minuten.*sehr reißerisch/);
    expect(cards[2]).toHaveTextContent('vor 1 Minute');
    expect(within(swyp).getByText('Ende')).toBeInTheDocument();
    const why = within(cards[0]).getByRole('button', { name: /Warum hier/ });
    await user.click(why);
    expect(why).toHaveAttribute('aria-expanded', 'true');
    expect(cards[0]).toHaveTextContent('Mo schaut bei Zoff sehr lang hin: 9 Punkte. Reißerischer Titel: 4 Punkte.');
  });

  it('„mehr“ und „weniger“ stellen je eine Stufe', async () => {
    const { user } = open(at('m5-nachbau'));
    await user.click(btn('Like: mehr'));
    await user.click(btn('Like: mehr'));
    await user.click(btn('Like: weniger'));
    expect(slider('Like')).toHaveAttribute('aria-valuetext', 'wenig, 1 von 3');
    await user.click(btn('Like: weniger'));
    expect(btn('Like: weniger')).toHaveAttribute('aria-disabled', 'true');
    expect(btn('Like: weniger')).toHaveFocus();
  });

  it.each<[Style, Weights, Style]>([
    ['admin', { look: 3, like: 0, follow: 0, hype: 2 }, 'user'],
    ['root', { look: 3, like: 1, follow: 1, hype: 2 }, 'admin'],
  ])('Stilwechsel nach dem Berechnen (%s): Passt alles, sagt es das Labor, und Berechnen löst', async (from, w, to) => {
    const s = nachbau5(at('m5-nachbau', { style: from }), w);
    expect(beat5(s)).toBe('m5-nachbau');
    const { user } = open({ ...s, settings: { ...s.settings, style: to } });
    expect(live()).toEqual(['Alles passt. Berechne noch einmal.']);
    await user.click(btn('Neu berechnen'));
    const skip = screen.queryByRole('button', { name: 'Weiß ich nicht' });
    if (skip) await user.click(skip);
    expect(beat5(game.state)).toBe('m5-schleife');
  });

  it('Satz zu den Plätzen', () => {
    expect(placesText([true, true, true, true])).toBe('Alles passt. Berechne noch einmal.');
    expect(placesText([true, true, false, false])).toBe('Platz 1 und 2 stimmen, 3 und 4 noch nicht.');
    expect(placesText([false, true, false, false, false])).toBe('Platz 2 stimmt, 1, 3, 4 und 5 noch nicht.');
    expect(placesText([false, false, false, false])).toBe('Noch stimmt kein Platz.');
  });
});

describe('4.3 Runden und Umbau', () => {
  it('drei Runden nur auf Knopfdruck, danach Interview, Werbung und Weiter', async () => {
    vi.useFakeTimers({ shouldAdvanceTime: true });
    const { user } = open(at('m5-schleife'));
    vi.advanceTimersByTime(60_000);
    expect(screen.queryByText(/^Runde 1/)).toBeNull();
    vi.useRealTimers();
    for (const text of ['Runde 1: vier Themen.', 'Runde 2: drei Themen.', 'Runde 3: zwei Themen.']) {
      await user.click(btn('Nächste Runde'));
      expect(screen.getAllByText(text).length).toBeGreaterThan(0);
    }
    expect(screen.getByText('Mehr Runden zeigen nichts Neues.')).toBeInTheDocument();
    expect(screen.getByText(/Jo Hartmann war früher bei Feedcorp/)).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: 'Nächste Runde' })).toBeNull();
    await user.click(btn('Weiter zu „Umbau“'));
    expect(screen.getByRole('tab', { name: 'Umbau' })).toHaveFocus();
  });

  it('Umbau: Wünsche als Text, eine Vorhersage, Bremsen, Lösung und Rundenvergleich', async () => {
    const { user } = open(at('m5-umbau', { style: 'user' }));
    const wishes = () => within(screen.getByRole('region', { name: 'Mos Wunschzettel' })).getAllByRole('listitem').map((l) => l.textContent);
    expect(wishes()).toHaveLength(5);
    expect(wishes().every((t) => /(Erfüllt|Noch offen)$/.test(t!))).toBe(true);
    slider('Folgen').focus();
    await user.keyboard('{End}');
    slider('Hinschauen').focus();
    await user.keyboard('{Home}{ArrowRight}');
    await user.click(btn('Umbau prüfen'));
    await user.click(btn('Weiß ich nicht'));
    expect(live()[0]).toBe('Erfüllt: 3 von 5 Wünschen.');
    await user.click(screen.getByRole('checkbox', { name: 'Ende nach zehn Karten' }));
    await user.click(screen.getByRole('checkbox', { name: 'Nächstes Video startet von selbst' }));
    await user.selectOptions(screen.getByRole('combobox'), 'keine');
    await user.click(btn('Umbau prüfen'));
    expect(screen.queryByRole('group', { name: /ganz oben/ })).toBeNull();
    expect(live()).toContain('Alle Wünsche erfüllt. Das ist Mos Feed, nicht der von Feedcorp.');
    expect(beat5(game.state)).toBe('m5-serie');
    await user.click(btn('Mit deinem Feed vergleichen'));
    expect(within(screen.getByRole('region', { name: 'Dieselben Runden mit deinem Feed' })).getAllByText(/^Runde \d: (vier|fünf|sechs) Themen\.$/)).toHaveLength(3);
  });

  it('nach dem Neuladen stehen Regler und Bremsen wie zuletzt geprüft; Wunsch 6 nur im Stil root', () => {
    const s = umbau5(at('m5-umbau', { style: 'root' }), { ...UMBAU_SOLUTION, look: 0 }, { ende: 1, autoplay: 0, push: 1 });
    open(s);
    expect(slider('Folgen')).toHaveAttribute('aria-valuenow', '3');
    expect(screen.getByRole('checkbox', { name: 'Ende nach zehn Karten' })).toBeChecked();
    expect(screen.getByText(/trotzdem wissen, was ich mag/)).toHaveTextContent('Noch offen');
  });

  it('Stilwechsel nach dem Prüfen: Sind alle Wünsche erfüllt, sagt es das Labor, und Prüfen löst', async () => {
    const s = umbau5(at('m5-umbau', { style: 'root' }), { look: 0, like: 1, follow: 3, hype: 0 }, { ende: 1, autoplay: 0, push: 0 });
    expect(beat5(s)).toBe('m5-umbau');
    const { user } = open({ ...s, settings: { ...s.settings, style: 'admin' } });
    expect(live()).toEqual(['Alles passt. Prüf noch einmal.']);
    await user.click(btn('Umbau prüfen'));
    expect(beat5(game.state)).toBe('m5-serie');
  });

  it('ein gelöster Umbau zeigt nach dem Wechsel zu root keinen offenen Wunsch', () => {
    const s = umbau5(at('m5-umbau', { style: 'user' }), { look: 0, like: 1, follow: 2, hype: 0 }, { ende: 1, autoplay: 0, push: 0 });
    expect(beat5(s)).toBe('m5-serie');
    open({ ...s, settings: { ...s.settings, style: 'root' } });
    expect(screen.queryByText('Noch offen')).toBeNull();
  });
});

describe('4.4 Erklärkasten und Zeitungsseite', () => {
  const label = (c: string) => ui(`feed.box.${c}` as 'feed.box.geld');

  it('ordnen ohne Maus, der Fokus bleibt auf der Karte, die Live-Region nennt den Platz', async () => {
    const { user } = open(at('m5-kasten', { style: 'admin' }));
    expect(btn('Kasten prüfen')).toBeDisabled();
    for (const c of ['merkt', 'haengen', 'mehr', 'laenger', 'geld']) {
      btn(`${label(c)} in die Kette`).focus();
      await user.keyboard('{Enter}');
      expect(document.activeElement?.closest('[data-card]')).toHaveAttribute('data-card', c);
    }
    await user.click(btn('Kasten prüfen'));
    expect(live()).toEqual(['Platz 1 passt noch nicht. Womit fängt alles an?']);
    btn(`${label('haengen')} nach oben`).focus();
    await user.keyboard('{Enter}');
    expect(document.activeElement?.closest('[data-card]')).toHaveAttribute('data-card', 'haengen');
    expect(live()).toEqual([`Jetzt auf Platz 1: ${label('haengen')}`]);
    await user.click(btn('Kasten prüfen'));
    expect(game.state.overlay).toBe('mission-m5-end');
    expect(screen.getByRole('article', { name: 'Warum hört der Feed nicht auf?' })).toHaveTextContent('Es kommen weniger Leute als gedacht');
    expect(document.activeElement).not.toBe(document.body);
  });

  it('gelegte Karten überstehen den Reiterwechsel, stehen aber nicht im Spielstand', async () => {
    const { user } = open(at('m5-kasten', { style: 'admin' }));
    await user.click(btn(`${label('merkt')} in die Kette`));
    await user.click(btn(`${label('haengen')} in die Kette`));
    await user.click(screen.getByRole('tab', { name: 'Umbau' }));
    await user.click(screen.getByRole('tab', { name: 'Zeitungsseite' }));
    const chain = within(screen.getByRole('region', { name: 'Kette' })).getAllByRole('listitem');
    expect(chain[0]).toHaveTextContent(label('merkt'));
    expect(chain[1]).toHaveTextContent(label('haengen'));
    expect(game.state.marks).not.toHaveProperty('m5-kasten');
  });

  it('user: Anfang und Ende liegen schon; die Schuld-Karte bekommt eine Rückmeldung ohne Tadel', async () => {
    const { user } = open(at('m5-kasten', { style: 'user' }));
    expect(screen.getAllByText(/liegt schon/)).toHaveLength(2);
    for (const c of ['schwach', 'merkt', 'mehr']) await user.click(btn(`${label(c)} in die Kette`));
    await user.click(btn('Kasten prüfen'));
    expect(live()[0]).toMatch(/^Platz 2 passt noch nicht\..*Diese Karte gibt Mo die Schuld\./);
    await user.click(btn(`${label('schwach')} zurück auf den Stapel`));
    await user.click(btn(`${label('laenger')} in die Kette`));
    await user.click(btn('Kasten prüfen'));
    expect(game.state.marks['m5-kasten']).toEqual(BOX_SOLUTION);
  });

  it.each([['an', 'nur, damit meine Serie nicht reißt'], ['aus', 'weniger Leute als gedacht'], ['wahl', 'Wir haben abgestimmt']] as const)(
    'Serie %s: Folge im Abschluss und auf dem Blatt in der Mappe',
    (way, text) => {
      const end = playM5(directM5(), { way }).at(-1)!;
      const first = open(end, <Overlays />);
      const dialog = screen.getByRole('dialog', { name: 'Mission 5 geschafft' });
      expect(dialog).toHaveTextContent(text);
      expect(dialog.textContent!.match(/„(Viele kommen|Es kommen|Wir haben abgestimmt)/g)).toHaveLength(1);
      expect(dialog).toHaveTextContent(/Womit verdient sie Geld\? Was macht mir das Aufhören schwer\?/);
      expect(dialog).not.toHaveTextContent(/Rang|Neon/);
      first.unmount();
      open(M5_STEPS.close(end), <MissionFolder onOpenGate={() => undefined} />);
      const sheet = screen.getByRole('article', { name: 'Warum hört der Feed nicht auf?' });
      expect(sheet).toHaveTextContent(text);
      expect(sheet).toHaveTextContent('Nachrichten aufs Handy: nur von Leuten, denen Mo folgt.');
      expect(FOLDER_SHEETS.m5).toBeDefined();
    },
  );
});

it.each<Style>(['user', 'admin', 'root'])('nach dem Ende bleiben alle Reiter lesbar (%s)', async (style) => {
  const { user } = open(M5_STEPS.close(playM5(directM5({ style })).at(-1)!));
  for (const t of ['Protokoll', 'Nachbau', 'Umbau', 'Zeitungsseite']) {
    await user.click(screen.getByRole('tab', { name: t }));
    expect(screen.getByRole('tabpanel')).not.toBeEmptyDOMElement();
    expect(screen.queryByRole('slider')).toBeNull();
  }
});

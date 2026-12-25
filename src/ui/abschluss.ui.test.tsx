/** Paket Abschluss (Gremium 23.12.2026): Missionsende, Signets, Rangzeichen, Startseite. */
import { act as rtlAct, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { GameProvider, useGame } from '../engine/GameContext';
import { initialState, RANKS } from '../engine/reducer';
import type { GameState, MissionId } from '../engine/types';
import { BEATS } from '../content/de/story';
import { HANDBOOK } from '../content/de/handbook';
import { MISSIONS } from '../content/de/missions';
import { MISSION_ENDS, RANK_ENDS } from '../content/de/missionEnds';
import { ui } from '../logic/text';
import { words } from '../test/budget';
import { MissionMark, MISSION_MARKS } from './art/MissionMark';
import { RankMark } from './art/RankMark';
import { StartArt } from './art/StartArt';
import { PICTURE_IDS, TakeawayArt } from './art/TakeawayArt';
import { MissionEndOverlay, Overlays, rankOverlayTexts } from './Overlays';
import { RankOverview } from './RankOverview';
import { StartScreen } from './StartScreen';

const RANK_NUMBERS = [1, 2, 3, 4] as const;
const at = (over: Partial<GameState>): GameState => ({ ...initialState(), beat: BEATS.findIndex((b) => b.id === 'm4-neon'), name: 'Nova-Fuchs', scene: 'desktop', ...over });
const atEnd = (rank: number, over: Partial<GameState> = {}) =>
  at({ rank, overlay: rank === 1 ? 'rank-1' : `mission-${rank}-end`, handbook: HANDBOOK.map((h) => h.id), ...over });
const show = (node: React.ReactNode, state: GameState) => {
  const user = userEvent.setup();
  return { user, ...render(<GameProvider initial={state}>{node}</GameProvider>) };
};
/** Text wie gelesen: Textknoten mit Leerzeichen getrennt, ohne das Feld mit dem Export-Code (zählte nie). */
const visibleText = (el: Element) => {
  const copy = el.cloneNode(true) as Element;
  copy.querySelectorAll('.export-box').forEach((n) => n.remove());
  const walk = (n: Node): string => (n.nodeType === Node.TEXT_NODE ? n.textContent! : [...n.childNodes].map(walk).join(' '));
  return walk(copy);
};

describe('Missionsende 1 bis 4', () => {
  it.each(RANK_NUMBERS)('Rang %i: Das Lesebudget zählt jedes Wort im Fenster, auch das zugeklappte', (rank) => {
    const longest = Math.max(
      ...RANK_ENDS[rank]!.decisions.map((d) => {
        const { flag } = d.if as { flag: string };
        const { unmount } = show(<Overlays />, atEnd(rank, { flags: [flag] }));
        const dialog = screen.getByRole('dialog');
        expect(dialog).toHaveTextContent(ui(d.text));
        const n = words(visibleText(dialog));
        unmount();
        return n;
      }),
    );
    expect(longest).toBe(words(rankOverlayTexts(rank).join(' ')));
  });

  it.each(RANK_NUMBERS)('Rang %i: drei Merkbilder mit höchstens zehn Wörtern und einem vorhandenen Handbuch-Eintrag', (rank) => {
    const { takeaways } = RANK_ENDS[rank]!;
    expect(takeaways).toHaveLength(3);
    for (const t of takeaways) {
      expect(words(ui(t.text)), t.text).toBeLessThanOrEqual(10);
      expect(HANDBOOK.some((h) => h.id === t.handbook), t.handbook).toBe(true);
    }
  });

  it('ohne passendes Flag bleibt der bisherige Satz', () => {
    show(<Overlays />, atEnd(3));
    expect(screen.getByText(ui('rank.text.3'))).toBeInTheDocument();
  });

  it('Werkzeuge und Code sind zugeklappt, Speichern und Pause stehen sichtbar da', () => {
    show(<Overlays />, atEnd(2));
    const dialog = screen.getByRole('dialog');
    const all = [...dialog.querySelectorAll('details')];
    expect(all.map((d) => d.querySelector('summary')!.textContent)).toEqual(['Neue Werkzeuge', 'Spielstand sichern']);
    for (const d of all) expect(d.open).toBe(false);
    expect(within(dialog).getByText(/in diesem Browser gespeichert/).closest('details')).toBeNull();
    expect(within(dialog).getByText(/Mach in Ruhe Pause/).closest('details')).toBeNull();
    expect(dialog.textContent).not.toMatch(/🎉|✦/);
  });

  it('lässt sich nicht speichern, klappt der Code auf und der Satz sagt es', () => {
    const spy = vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
      throw new Error('voll');
    });
    let act: ReturnType<typeof useGame>['act'];
    const Grab = () => {
      act = useGame().act;
      return null;
    };
    show(<><Overlays /><Grab /></>, atEnd(2));
    rtlAct(() => act({ type: 'setSettings', settings: { effects: false } }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Spielstand sichern').closest('details')!.open).toBe(true);
    expect(dialog).toHaveTextContent(ui('exportOverlay.failed'));
    expect(dialog).not.toHaveTextContent('Dein Fortschritt ist in diesem Browser gespeichert');
    spy.mockRestore();
  });

  it('Merkbild öffnet den Handbuch-Eintrag darüber; Escape führt zurück, der Abschluss bleibt offen', async () => {
    const { user } = show(<Overlays />, atEnd(3));
    const card = screen.getByRole('button', { name: /DNS schlägt nach.*Im Handbuch nachlesen/ });
    await user.click(card);
    expect(screen.getByRole('dialog', { name: 'DNS' })).toHaveTextContent(/Telefonbuch/);
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'DNS' })).toBeNull();
    expect(screen.getByRole('dialog', { name: 'Mission 3 geschafft' })).toBeInTheDocument();
    expect(card).toHaveFocus();
  });

  it('ohne freigeschalteten Eintrag ist das Merkbild kein Knopf', () => {
    show(<Overlays />, atEnd(3, { handbook: [] }));
    expect(screen.queryByRole('button', { name: /Handbuch/ })).toBeNull();
    expect(screen.getByText(ui('rankEnd.m3.dns'))).toBeInTheDocument();
  });

  it('Signet in jedem Abschluss, nur Missionen mit Vorwarnung (7 und 8) bleiben ohne Bild', () => {
    for (const mission of Object.keys(MISSION_ENDS) as MissionId[]) {
      const { unmount } = show(<MissionEndOverlay mission={mission} onClose={() => undefined} />, at({ rank: 4 }));
      expect(document.querySelectorAll('.modal svg.art').length, mission).toBe(mission === 'm7' || mission === 'm8' ? 0 : 1);
      unmount();
    }
  });
});

describe('Signets und Zeichen', () => {
  it('jede Mission hat ein Signet; 7 und 8 teilen dieselbe Tafel ohne Schein', () => {
    expect(Object.keys(MISSION_MARKS)).toEqual(MISSIONS.map((m) => m.id));
    expect(MISSION_MARKS.m7).toBe(MISSION_MARKS.m8);
    expect(MISSION_MARKS.m7.tone).toBe('calm');
  });

  it('alle Bilder sind schmückend und ohne Verweise, Inline-Stil, IDs, Hex-Farben oder Text', () => {
    const { container } = render(
      <>
        {MISSIONS.map((m) => <MissionMark key={m.id} mission={m.id} />)}
        {RANKS.map((r, i) => <RankMark key={r} rank={i} />)}
        {PICTURE_IDS.map((id) => <TakeawayArt key={id} id={id} />)}
        <StartArt />
      </>,
    );
    const svgs = [...container.querySelectorAll('svg')];
    expect(svgs).toHaveLength(MISSIONS.length + RANKS.length + PICTURE_IDS.length + 1);
    for (const s of svgs) expect(s).toHaveAttribute('aria-hidden', 'true');
    expect(container.innerHTML).not.toMatch(/url\(|#[0-9a-f]{3}|style=|\bid=|<text|href/i);
  });

  it('Rangübersicht: künftige Ränge mit demselben Zeichen als ruhige Linie', () => {
    show(<RankOverview current={2} onClose={() => undefined} />, at({ rank: 2 }));
    const marks = [...document.querySelectorAll('.rank-list svg.rank-mark')];
    expect(marks.map((m) => m.classList.contains('art--calm'))).toEqual([false, false, false, true, true]);
  });
});

describe('Startseite: wo es weitergeht', () => {
  const start = (beat: string) => show(<StartScreen onNew={() => undefined} onContinue={() => undefined} onSelect={() => undefined} />, at({ beat: BEATS.findIndex((b) => b.id === beat) }));

  it('Hackername und Missionstitel unter „Weiterspielen“', () => {
    start('m3-post');
    expect(screen.getByRole('button', { name: 'Weiterspielen' })).toHaveAccessibleDescription('Nova-Fuchs · Mission 3: Wege durchs Netz');
    expect(document.querySelector('.start-where svg.mission-mark')).not.toBeNull();
  });

  it.each(['m7-tor', 'm7-ende', 'm8-tor', 'm8-ende'])('%s: nur der Name, ohne Titel und Signet', (beat) => {
    start(beat);
    expect(screen.getByRole('button', { name: 'Weiterspielen' })).toHaveAccessibleDescription('Nova-Fuchs');
    expect(document.querySelector('.start-where svg')).toBeNull();
  });
});

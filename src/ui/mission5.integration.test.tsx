/** 5.1 Durchspiel von Mission 5 über die echte Oberfläche: Mail, Labor, Chat, Abschluss, Mappe; ohne Netzwerkanfragen. */
import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { afterEach, expect, it, vi } from 'vitest';
import { BOX_SOLUTION, SWYP, WEIGHT_IDS, type LabId, type Weights } from '../content/de/feed';
import { GameProvider, useGame } from '../engine/GameContext';
import { SAVE_V11_M4_ZU } from '../engine/fixtures/saveV11';
import { restoreState } from '../engine/persistence';
import type { GameState, Style } from '../engine/types';
import { freeWeights } from '../logic/feed';
import { ui } from '../logic/text';
import { beat5, m5Reducer, UMBAU_SOLUTION } from '../test/m5';
import { ChatApp } from './apps/Chat';
import { FeedLaborApp } from './apps/FeedLabor';
import { MailApp } from './apps/Mail';
import { MissionFolder } from './MissionFolder';
import { Overlays } from './Overlays';

let s: GameState;
const Spy = () => {
  s = useGame().state;
  return null;
};

afterEach(() => vi.unstubAllGlobals());

it.each<Style>(['user', 'admin', 'root'])('Stil %s: vom Ende von Mission 4 bis zur Auftragsmappe', async (style) => {
  const fetchSpy = vi.fn();
  vi.stubGlobal('fetch', fetchSpy);
  const user = userEvent.setup();
  s = m5Reducer(restoreState(SAVE_V11_M4_ZU, 1), { type: 'setSettings', settings: { style }, now: 1 });
  const show = async (el: React.ReactElement, steps: () => Promise<void>) => {
    const { unmount } = render(<GameProvider initial={s}>{el}<Overlays /><Spy /></GameProvider>);
    await steps();
    unmount();
  };
  const click = (name: string | RegExp) => user.click(screen.getByRole('button', { name }));
  const weigh = async (lab: LabId, w: Weights) => {
    for (const id of WEIGHT_IDS.filter((x) => freeWeights(lab, style).includes(x))) {
      screen.getByRole('slider', { name: ui(`feed.w.${id}`) }).focus();
      await user.keyboard(`{Home}${'{ArrowRight}'.repeat(w[id])}`);
    }
  };

  await show(<MailApp />, async () => {
    const row = screen.queryByRole('button', { name: /Der Feed ohne Ende/ });
    if (row) await user.click(row);
    await click('Auftrag annehmen');
  });
  expect(beat5(s)).toBe('m5-protokoll');

  await show(<FeedLaborApp />, async () => {
    await click('Zoff');
    await click('Weiter zu „Nachbau“');
    await weigh('nachbau', SWYP);
    await click('Neu berechnen');
    await click('Weiß ich nicht');
    for (let i = 0; i < 3; i++) await click('Nächste Runde');
    await click('Weiter zu „Umbau“');
    await weigh('umbau', UMBAU_SOLUTION);
    await user.click(screen.getByRole('checkbox', { name: 'Ende nach zehn Karten' }));
    await user.click(screen.getByRole('checkbox', { name: 'Nächstes Video startet von selbst' }));
    await click('Umbau prüfen');
    await click('Weiß ich nicht');
  });
  expect(beat5(s)).toBe('m5-serie');

  await show(<ChatApp />, async () => {
    if (style === 'root') expect(screen.queryByRole('button', { name: '17:03 Uhr' })).toBeNull();
    await click('Die AG abstimmen lassen');
  });
  expect(beat5(s)).toBe('m5-kasten');

  await show(<FeedLaborApp />, async () => {
    const cards = style === 'user' ? BOX_SOLUTION.slice(1, -1) : BOX_SOLUTION;
    for (const c of cards) await click(`${ui(`feed.box.${c}` as 'feed.box.geld')} in die Kette`);
    await click('Kasten prüfen');
    const dialog = screen.getByRole('dialog', { name: 'Mission 5 geschafft' });
    expect(dialog).toHaveTextContent('Wir haben abgestimmt: keine Serie.');
    await user.click(within(dialog).getByRole('button', { name: ui('end.back') }));
  });
  expect(s.flags).toContain('mission.closed:m5');
  expect(s.rank).toBe(4);

  await show(<MissionFolder onOpenGate={() => undefined} />, async () => {
    expect(screen.getByRole('article', { name: 'Warum hört der Feed nicht auf?' })).toBeInTheDocument();
  });
  expect(fetchSpy).not.toHaveBeenCalled();
});

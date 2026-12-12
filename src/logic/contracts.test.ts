import { describe, expect, it } from 'vitest';
import { buildStartState, findSolutionLeaks } from './missionStart';
import { selectableMissions } from './missions';
import { rankOverview } from './ranks';
import { DEFAULT_SETTINGS, initialState } from '../engine/reducer';
import type { StartProfile } from '../engine/types';

const profile: StartProfile = { rank: 0, scene: 'desktop', apps: [], commands: [], handbook: [], pages: [], flags: ['start.direct', 'start.direct:m1'] };

describe('Verträge der reinen Funktionen (Signaturen)', () => {
  it('sind mit Beispielaufrufen aufrufbar', () => {
    const calls = [
      () => buildStartState(profile, DEFAULT_SETTINGS, 'Nova'),
      () => findSolutionLeaks(initialState(), ['x']),
      () => selectableMissions([], []),
      () => rankOverview(0),
    ];
    for (const c of calls) expect(c).not.toThrow();
  });
});

describe('Verträge der Hintergrund-Logik (Signaturen)', () => {
  it('sind mit Beispielaufrufen aufrufbar', async () => {
    const netz = await import('./background/netz');
    const strom = await import('./background/strom');
    const budget = await import('./background/budget');
    const safety = await import('./background/safety');
    const n = netz.init(800, 600, 1, budget.density(800, 600));
    const calls = [
      () => netz.links(netz.step(n, 33, { x: 1, y: 2 })),
      () => strom.step(strom.init(800, 600, 1, 10), 33),
      () => budget.shouldDraw(33, 0),
      () => budget.track(budget.governor(), 0),
      () => safety.analyze([safety.luminanceGrid(safety.netzScene(n), 16, 10, safety.LAYER_OPACITY.netz)], 33),
      () => netz.thin(n),
      () => strom.thin(strom.init(800, 600, 1, 10)),
    ];
    for (const c of calls) expect(c).not.toThrow();
  });
});

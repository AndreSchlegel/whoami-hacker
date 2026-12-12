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
    for (const c of calls) expect(typeof c).toBe('function');
  });
});

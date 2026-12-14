/** Die Lernziele auf der Seite „Für Eltern und Lehrkräfte“ nennen jede auswählbare Mission und verraten keine Lösung. */
import { describe, expect, it } from 'vitest';
import { ADULTS } from './de/adults';
import { MISSIONS } from './de/missions';
import { UI } from './de/ui';

describe('Seite für Erwachsene', () => {
  it('nennt jede Mission der Missionsauswahl in den Lernzielen', () => {
    const learn = ADULTS.learn.items.join(' ');
    for (const m of MISSIONS) {
      if (m.id === 'prolog') {
        expect(learn).toContain('Prolog');
        continue;
      }
      const name = UI[m.title as keyof typeof UI].split(': ')[1];
      expect(learn, m.id).toContain(`„${name}“`);
    }
  });

  it('verrät keine Lösung einer Mission', () => {
    const all = JSON.stringify(ADULTS).toLowerCase();
    for (const m of MISSIONS) {
      for (const marker of m.solutionMarkers) expect(all, `${m.id}: ${marker}`).not.toContain(String(marker).toLowerCase());
    }
  });
});

/** Die Seite „Für Eltern und Lehrkräfte“ beschreibt alle spielbaren Missionen (Befund vor der Veröffentlichung). */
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
});

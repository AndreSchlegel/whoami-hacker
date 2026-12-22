import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { focusableIn } from './focus';
import { RankOverview } from './RankOverview';

// Befunde zur Barrierefreiheit aus dem Testlauf vom 22.12.2026 (docs/reviews/2026-12-22-testlauf).
describe('Startfokus', () => {
  it('die Rangübersicht beginnt oben, nicht beim ersten Knopf ganz unten', () => {
    render(<RankOverview current={4} onClose={() => {}} />);
    expect(screen.getByRole('heading', { level: 2 })).toHaveFocus();
  });

  it('nicht gewählte Reiter (tabindex -1) sind kein Startpunkt', () => {
    const box = document.createElement('div');
    box.innerHTML = '<button role="tab" tabindex="-1">Profil</button><button role="tab" tabindex="0">Geldweg</button>';
    expect(focusableIn(box).map((b) => b.textContent)).toEqual(['Geldweg']);
  });
});

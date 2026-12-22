import { render, screen } from '@testing-library/react';
import { describe, expect, it } from 'vitest';
import { focusableIn } from './focus';
import { RankOverview } from './RankOverview';
import { revealWithin } from './scrollWithin';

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

describe('Rückmeldung unter einem klebenden Banner', () => {
  it('revealWithin rechnet die gemeldete Bannerhöhe ein', () => {
    const box = document.createElement('div');
    box.style.overflowY = 'auto';
    box.style.scrollPaddingTop = '60px';
    const el = document.createElement('p');
    box.append(el);
    document.body.append(box);
    Object.defineProperty(box, 'scrollHeight', { value: 1000 });
    Object.defineProperty(box, 'clientHeight', { value: 300 });
    box.getBoundingClientRect = () => ({ top: 0, bottom: 300 }) as DOMRect;
    el.getBoundingClientRect = () => ({ top: 20, bottom: 50 }) as DOMRect;
    box.scrollTop = 100;
    revealWithin(el);
    expect(box.scrollTop).toBe(60);
    box.remove();
  });
});

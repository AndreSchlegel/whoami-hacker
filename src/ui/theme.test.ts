import { CONTRAST_PAIRS, colors, contrastRatio } from './theme';

describe('Theme-Kontrast (WCAG AA)', () => {
  it.each(CONTRAST_PAIRS)('%s auf %s erreicht mindestens 4,5:1', (fg, bg) => {
    expect(contrastRatio(colors[fg], colors[bg])).toBeGreaterThanOrEqual(4.5);
  });
});

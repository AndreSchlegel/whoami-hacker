/**
 * Schnappschuss vor der Aufteilung je Mission (prepare-social-missionen, D10): Beat-Reihenfolge, alle Texte, Hinweise
 * und Oberflächentexte. Nur für das reine Verschieben gedacht; danach entfällt der Test wieder.
 */
import { BEATS } from './de/story';
import { HINTS, HINT_CHIPS, TEXTS } from './de/texts';
import { UI } from './de/ui';

const sorted = (o: object) => Object.entries(o).sort(([a], [b]) => (a < b ? -1 : 1));

it('Beats, Texte, Hinweise und Oberflächentexte sind vor und nach dem Aufteilen gleich', () => {
  expect(BEATS).toMatchSnapshot('beats');
  expect(sorted(TEXTS)).toMatchSnapshot('texts');
  expect(sorted(HINTS)).toMatchSnapshot('hints');
  expect(sorted(HINT_CHIPS)).toMatchSnapshot('chips');
  expect(sorted(UI)).toMatchSnapshot('ui');
});

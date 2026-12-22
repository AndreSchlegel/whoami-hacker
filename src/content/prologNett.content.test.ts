import { describe, expect, it } from 'vitest';
import { HANDBOOK } from './de/handbook';
import { TEXTS } from './de/texts';
import * as phishing from './de/encyclopedia/phishing-social-engineering';

/** Prolog-Korrektur (add-mission-8, B11): Geduld und Freundlichkeit gelten nirgends als Beweis, dass ein Kontakt echt ist. */
describe('Nett heißt nicht sicher', () => {
  const explain = JSON.stringify(TEXTS['nyx.fake.explain']);
  const fake = JSON.stringify(HANDBOOK.find((h) => h.id === 'fake-kontakte'));
  const all = [JSON.stringify(TEXTS), JSON.stringify(HANDBOOK), JSON.stringify(phishing)].join('\n');

  it('sagt nirgends, dass geduldige oder nette Kontakte echt sind', () => {
    expect(all).not.toMatch(/Echte Freund:innen (drängeln|können warten)/i);
  });
  it('nennt den freundlichen Weg und Geheimhaltung als gemeinsames Zeichen', () => {
    for (const t of [explain, JSON.stringify(TEXTS['reallife.2']), fake]) expect(t).toMatch(/lange (nett|freundlich)|wochenlang nett/);
    expect(explain).toMatch(/Sag niemandem was/);
    expect(explain).toMatch(/Das bleibt unter uns/);
    expect(fake).toMatch(/Nett sein ist kein Warnzeichen, Geheimhaltung schon/);
  });
  it('nennt die Ausnahme für intime Bilder und die 116 111 mit Zeiten', () => {
    expect(fake).toMatch(/Mach davon keinen Screenshot/);
    for (const t of [JSON.stringify(TEXTS['reallife.5']), fake, JSON.stringify(phishing)]) expect(t).toMatch(/116 111, Montag bis Samstag 14 bis 20 Uhr.*krisenchat\.de, rund um die Uhr/);
  });
});

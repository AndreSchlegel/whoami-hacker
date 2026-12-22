import { HELP, HELP_CHECKED_ON, HELP_OFFERS } from './de/help';
import { MISSIONS } from './de/missions';
import { TEXTS } from './de/texts';
import { resolveText } from '../logic/text';

const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

describe('„Hilfe für dich“ (personal-help)', () => {
  const offers = HELP_OFFERS.map((o) => [o.name, o.contact, o.hours, o.note].join(' '));
  const all = [HELP.title, ...[HELP.danger, HELP.trust, HELP.threat, HELP.begin].flatMap((p) => [p.lead, p.text]), HELP.offers, ...offers, HELP.busy, `Geprüft am ${HELP_CHECKED_ON}.`, HELP.trace].join(' ');

  it('höchstens 250 Wörter (190 plus Drohung, unsichere Vertrauensperson und besetzte Leitung)', () => expect(words(all)).toBeLessThanOrEqual(250));

  it('nennt Notruf, alle Angebote mit Zeiten und die freien Tage', () => {
    for (const x of ['110 (Polizei)', '112 (Rettung)', '116 111', 'Montag bis Samstag 14 bis 20 Uhr', 'rund um die Uhr', 'innerhalb von zwei Tagen', '0800 22 55 530', 'Nicht an Feiertagen, am 24. und 31. Dezember', 'Du bist nicht schuld', 'auch ohne deine Eltern', 'Droht dir jemand mit Bildern?', 'Macht dir genau so eine Person Angst', 'Ist besetzt?'])
      expect(all).toContain(x);
    expect(all).toContain('Montag, Mittwoch, Freitag 9 bis 14 Uhr, Dienstag und Donnerstag 15 bis 20 Uhr');
  });

  it('„anonym“ steht genau einmal, bei der Nummer gegen Kummer', () => {
    expect(all.match(/anonym/gi)).toHaveLength(1);
    expect(offers[0]).toMatch(/anonym/);
  });
});

describe('Texte heikler Missionen', () => {
  it('Lesetext höchstens 150 (Mission 8: 190), Schutzkarte höchstens 60 Wörter, beide verschieden', () => {
    for (const m of MISSIONS) {
      if (!m.sensitive) continue;
      for (const st of ['user', 'admin', 'root'] as const) {
        const [read, card] = [m.sensitive.essentials, m.sensitive.card].map((k) => resolveText(TEXTS[k], st));
        // Mission 8 nennt zusätzlich die Drohung mit Bildern und die Reihenfolge nach Rat der Polizei.
        expect(words(read), m.id).toBeLessThanOrEqual(m.id === 'm8' ? 190 : 150);
        expect(words(card), m.id).toBeLessThanOrEqual(60);
        expect(read, m.id).not.toBe(card);
      }
    }
  });
});

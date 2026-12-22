import { describe, expect, it } from 'vitest';
import { loginTemplateText, LOGIN_TEMPLATE_MAX_WORDS, mission1Mandatory, words } from '../test/budget';
import { DIRECT_PLAY_LIST } from '../test/plays';

describe('5.4 Lesebudget Mission 1 (Stil admin, Pflichtweg, gleiche Zählregel)', () => {
  it('höchstens 900 Wörter', () => {
    const parts = mission1Mandatory().map((p) => ({ ...p, words: words(p.text) }));
    const total = parts.reduce((s, p) => s + p.words, 0);
    console.info(`Lesebudget Mission 1 (admin): ${total} Wörter – ${parts.map((p) => `${p.part} ${p.words}`).join(', ')}`);
    expect(total).toBeLessThanOrEqual(900);
  });
});

describe('Anmelde-Vorlage im Terminal', () => {
  // Missionen ohne fremdes Gerät haben keine Anmelde-Zeilen.
  const withLogin = DIRECT_PLAY_LIST.map(([id, play]) => [id, loginTemplateText(play!().at(-1)!)] as const).filter(([, text]) => text !== '');

  it('Mission 2 bis 4 melden sich an einem fremden Gerät an', () => {
    expect(withLogin.map(([id]) => id)).toEqual(expect.arrayContaining(['m2', 'm3', 'm4']));
  });

  it.each(withLogin)('%s: An- und Abmelden zusammen höchstens 60 Wörter', (_n, text) => {
    expect(words(text)).toBeGreaterThan(0);
    expect(words(text)).toBeLessThanOrEqual(LOGIN_TEMPLATE_MAX_WORDS);
  });
});

describe('Review M3: Lernziel Passwort-Manager (Hauptpasswort, Zwei-Faktor, Teilen statt Schicken)', () => {
  it('Einrichtungskarten und Handbuch nennen Hauptpasswort, Zwei-Faktor und das Teilen', async () => {
    const { UI } = await import('./de/ui');
    const { HANDBOOK } = await import('./de/handbook');
    const cards = (Object.keys(UI) as (keyof typeof UI)[]).filter((k) => k.startsWith('pw.setup.')).map((k) => UI[k]).join(' ');
    expect(cards).toMatch(/langes Hauptpasswort nur dafür/);
    expect(cards).toMatch(/entsperrt ihn dein Laptop/);
    expect(cards).toMatch(/Zwei-Faktor/);
    expect(cards).toMatch(/nie per Mail oder Chat/);
    const entry = HANDBOOK.find((h) => h.id === 'passwort-manager')!;
    const real = (entry.realLife ?? []).join(' ');
    expect(real).toMatch(/Hauptpasswort/);
    expect(real).toMatch(/Zwei-Faktor/);
  });
});

import { describe, expect, it } from 'vitest';
import { loginTemplateText, LOGIN_TEMPLATE_MAX_WORDS, mission1Mandatory, words } from '../test/budget';
import { directM2, playM2 } from '../test/m2';
import { directM3, playM3 } from '../test/m3';
import { directM4, playM4 } from '../test/m4';

describe('5.4 Lesebudget Mission 1 (Stil admin, Pflichtweg, gleiche Zählregel)', () => {
  it('höchstens 900 Wörter', () => {
    const parts = mission1Mandatory().map((p) => ({ ...p, words: words(p.text) }));
    const total = parts.reduce((s, p) => s + p.words, 0);
    console.info(`Lesebudget Mission 1 (admin): ${total} Wörter – ${parts.map((p) => `${p.part} ${p.words}`).join(', ')}`);
    expect(total).toBeLessThanOrEqual(900);
  });
});

describe('Anmelde-Vorlage im Terminal', () => {
  it.each([
    ['Mission 2', () => playM2(directM2())],
    ['Mission 3', () => playM3(directM3())],
    ['Mission 4', () => playM4(directM4())],
  ])('%s: An- und Abmelden zusammen höchstens 60 Wörter', (_n, play) => {
    const text = loginTemplateText(play().at(-1)!);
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

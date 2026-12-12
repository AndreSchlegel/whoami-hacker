import { describe, expect, it } from 'vitest';
import { FAKE_NYX_CODE, MIKA_PASSWORD, PROFILES, TEAM } from './de/world';

const sources = import.meta.glob<string>(['/src/**/*.{ts,tsx}', '!/src/**/*.test.{ts,tsx}', '!/src/test/**', '!/src/engine/fixtures/**'], {
  query: '?raw',
  import: 'default',
  eager: true,
});

describe('Weltdaten', () => {
  it('Prüfcodes und Passwort stehen nur in content/de/world.ts', () => {
    const facts = [TEAM[0].code, FAKE_NYX_CODE, MIKA_PASSWORD];
    for (const [file, text] of Object.entries(sources)) {
      if (file.endsWith('/content/de/world.ts')) continue;
      for (const fact of facts) expect(text, `${file} enthält ${fact}`).not.toContain(fact);
    }
  });

  it('Chatprofil von Nyx und Teamseite haben denselben Prüfcode, der Fake nicht', () => {
    expect(PROFILES.nyx.code).toBe(TEAM[0].code);
    expect(PROFILES.fake.code).not.toBe(PROFILES.nyx.code);
  });
});

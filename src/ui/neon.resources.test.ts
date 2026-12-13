/** Nur eigene Mittel (add-neon-optik 6.1, D8; Capability `app-icons` „Nur eigene Mittel für Symbole“). */
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';

const read = (f: string): string => readFileSync(f, 'utf8');

describe('Nur eigene Mittel, CSP unverändert', () => {
  it('CSP in vite.config.ts gleicht wörtlich dem bisherigen Stand (kein unsafe-inline, keine fremde Quelle)', () => {
    const src = read('vite.config.ts');
    const block = /export const CSP = \[([\s\S]*?)\]\.join\('; '\);/.exec(src)?.[1] ?? '';
    const parts = [...block.matchAll(/"([^"]+)"/g)].map((m) => m[1]);
    expect(parts).toEqual([
      "default-src 'none'",
      "script-src 'self'",
      "style-src 'self'",
      "img-src 'self'",
      "font-src 'self'",
      "connect-src 'none'",
      "manifest-src 'none'",
      "media-src 'none'",
      "object-src 'none'",
      "worker-src 'none'",
      "base-uri 'none'",
      "form-action 'none'",
    ]);
    expect(src).not.toMatch(/unsafe-inline|unsafe-eval/);
  });

  it('styles.css: kein @import, kein @font-face, kein url() mit Schema oder fremder Datei', () => {
    const css = read('src/ui/styles.css');
    expect(css).not.toMatch(/@import/);
    expect(css).not.toMatch(/@font-face/);
    expect(css).not.toMatch(/url\(\s*['"]?[a-z]+:/i);
    expect(css).not.toMatch(/url\(\s*['"]?\/\//);
  });

  it('index.html lädt nichts von außen', () => {
    const html = read('index.html');
    expect(html).not.toMatch(/https?:\/\/|<link[^>]+stylesheet/);
  });

  it('package.json: Laufzeitabhängigkeiten genau react und react-dom (keine Symbol- oder Schrift-Bibliothek)', () => {
    const pkg = JSON.parse(read('package.json')) as { dependencies: Record<string, string>; devDependencies: Record<string, string> };
    expect(Object.keys(pkg.dependencies).sort()).toEqual(['react', 'react-dom']);
    expect(Object.keys(pkg.devDependencies).join(' ')).not.toMatch(/lucide|fontawesome|icon|font/i);
  });
});

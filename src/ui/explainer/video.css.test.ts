/**
 * CSS der Erklärvideos (explainer-videos „Keine Blitze“, „Nur eigene Mittel“, Task 2.8): ruhige Animationen, Cursor
 * höchstens 1 Hz, Übergänge nur über transform/opacity, Abschaltung ohne Bewegung, Systemfarben bei forced-colors.
 */
// @ts-expect-error Node-Modul ohne @types/node im Projekt (wie in src/test/setup.ts)
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const css: string = readFileSync('src/ui/styles.css', 'utf8');
/** Regeln (Selektor + Block) der Videos, ohne verschachtelte @media-Blöcke. */
const videoRules = [...css.matchAll(/([^{}]*\.video-[^{}]*)\{([^{}]*)\}/g)].map((m) => ({ sel: m[1].trim(), body: m[2] }));
const seconds = (v: string) => (v.endsWith('ms') ? parseFloat(v) / 1000 : parseFloat(v));

describe('Video-CSS', () => {
  it('es gibt Regeln für Bühne, Untertitel, Cursor und Steuerung', () => {
    for (const c of ['.video-stage', '.video-caption', '.video-cursor', '.video-controls']) expect(css, c).toContain(c);
  });

  it('jede Animation im Video dauert mindestens 1 s (Cursor höchstens einmal pro Sekunde)', () => {
    const anims = videoRules.filter((r) => /animation\s*:/.test(r.body) && !/animation\s*:\s*none/.test(r.body));
    expect(anims.length).toBeGreaterThan(0);
    for (const r of anims) {
      const d = /animation\s*:[^;]*?(\d*\.?\d+m?s)/.exec(r.body)?.[1];
      expect(d, r.sel).toBeDefined();
      expect(seconds(d!), r.sel).toBeGreaterThanOrEqual(1);
    }
  });

  it('Keyframes der Videos: höchstens drei Helligkeitswechsel pro Sekunde', () => {
    const frames = [...css.matchAll(/@keyframes (video-[\w-]+)\s*\{([\s\S]*?\})\s*\}/g)];
    expect(frames.length).toBeGreaterThan(0);
    for (const [, name, body] of frames) {
      const uses = videoRules.flatMap((r) => [...r.body.matchAll(new RegExp(`animation\\s*:[^;]*\\b${name}\\b[^;]*`, 'g'))].map((m) => m[0]));
      const stops = (body.match(/\{/g) ?? []).length;
      for (const u of uses) {
        const d = seconds(/(\d*\.?\d+m?s)/.exec(u)![1]);
        // Wechsel je Durchlauf: Anzahl der Stopps (Schritte bei steps(n)).
        const steps = Number(/steps\((\d+)/.exec(u)?.[1] ?? stops);
        expect(steps / d, `${name}: ${u}`).toBeLessThanOrEqual(3);
      }
    }
  });

  it('der Cursor blinkt nur beim Abspielen (Pause und Ende stehen still)', () => {
    expect(css).toMatch(/\.video-player:not\(\.is-playing\) \.video-cursor \{[^}]*animation: none/);
  });

  it('Kartenbilder stehen still: kein Cursor-Blinken in .intro-picture', () => {
    expect(css).toMatch(/\.intro-picture \.video-cursor \{[^}]*animation: none/);
  });

  it('forced-colors: Antwortkarte und Baumlinien ohne eigene Farbfüllung', () => {
    const blocks = [...css.matchAll(/@media \(forced-colors: active\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join('\n');
    expect(blocks).toMatch(/\.video-card\.is-reply rect \{[^}]*fill: Canvas/);
    expect(blocks).toMatch(/\.video-tree-line \{[^}]*fill: none/);
  });

  it('Übergänge nur über transform und opacity', () => {
    for (const r of videoRules) {
      const t = /transition\s*:([^;]*)/.exec(r.body)?.[1];
      if (!t || /none/.test(t)) continue;
      for (const part of t.split(',')) expect(part.trim().split(/\s+/)[0], r.sel).toMatch(/^(transform|opacity)$/);
    }
  });

  it('Effekte aus und „Bewegung reduzieren“ schalten alles ab (globale Regel gilt auch für Videos)', () => {
    expect(css).toMatch(/\.no-effects \*, \.no-effects \*::before, \.no-effects \*::after \{ animation: none !important; transition: none !important; \}/);
    expect(css).toMatch(/@media \(prefers-reduced-motion: reduce\) \{\s*\*, \*::before, \*::after \{ animation: none !important; transition: none !important;/);
  });

  it('forced-colors: Bühne in Systemfarben, ohne Leuchten', () => {
    const blocks = [...css.matchAll(/@media \(forced-colors: active\) \{([\s\S]*?)\n\}/g)].map((m) => m[1]).join('\n');
    expect(blocks).toMatch(/\.video-/);
    expect(blocks).toMatch(/CanvasText/);
    expect(blocks).toMatch(/Highlight/);
  });

  it('Bühne mit Container-Einheiten oder fester Seitenverhältnis-Box, ohne Glow im Video', () => {
    const stage = videoRules.find((r) => /\.video-stage\b/.test(r.sel) && !/ /.test(r.sel.replace(/^\.video-stage/, '').trim()));
    expect(stage?.body).toMatch(/aspect-ratio|cq/);
    for (const r of videoRules) expect(r.body, r.sel).not.toMatch(/text-shadow|drop-shadow|box-shadow/);
  });
});

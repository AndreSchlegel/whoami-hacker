import { describe, expect, it } from 'vitest';
import { isSeen } from './useVisibleUpTo';

const rect = (height: number) => ({ height }) as DOMRectReadOnly;

describe('isSeen: Gelesen-Schwelle (design.md D13)', () => {
  it('nicht sichtbar → nicht gesehen', () => {
    expect(isSeen({ isIntersecting: false, intersectionRatio: 0, intersectionRect: rect(0), rootBounds: rect(500) })).toBe(false);
  });
  it('mindestens zur Hälfte sichtbar → gesehen; knapp darunter bei kleinem Element → nicht gesehen', () => {
    expect(isSeen({ isIntersecting: true, intersectionRatio: 0.5, intersectionRect: rect(40), rootBounds: rect(500) })).toBe(true);
    expect(isSeen({ isIntersecting: true, intersectionRatio: 0.45, intersectionRect: rect(36), rootBounds: rect(500) })).toBe(false);
  });
  it('sehr hohes Element (höher als der doppelte Bereich): füllt es den Bereich zur Hälfte, gilt es als gesehen', () => {
    // 1200 px hohe Karte in 500 px hohem Chat: Verhältnis höchstens 0,42
    expect(isSeen({ isIntersecting: true, intersectionRatio: 500 / 1200, intersectionRect: rect(500), rootBounds: rect(500) })).toBe(true);
    expect(isSeen({ isIntersecting: true, intersectionRatio: 100 / 1200, intersectionRect: rect(100), rootBounds: rect(500) })).toBe(false);
  });
  it('ohne Maße (alter Observer, Test-Attrappe) zählt allein das Verhältnis', () => {
    expect(isSeen({ isIntersecting: true, intersectionRatio: 1 })).toBe(true);
  });
});

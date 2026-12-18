/** Taktgeber der Erklärvideos (explainer-videos, design.md D10, Task 2.3): reine Zeitrechnung und Uhr mit Fake-Timern. */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { createClock, formatTime, locate, sceneStarts } from './clock';

const DUR = [4000, 3000, 5000];

describe('Szene aus der Zeit (reine Funktionen)', () => {
  it('Szenenanfänge', () => {
    expect(sceneStarts(DUR)).toEqual([0, 4000, 7000]);
  });

  it('Szene und Fortschritt hängen nur an elapsed', () => {
    expect(locate(DUR, 0)).toEqual({ index: 0, progress: 0 });
    expect(locate(DUR, 2000)).toEqual({ index: 0, progress: 0.5 });
    expect(locate(DUR, 4000)).toEqual({ index: 1, progress: 0 });
    expect(locate(DUR, 8500)).toEqual({ index: 2, progress: 0.3 });
    // Ende: letzte Szene, Endbild.
    expect(locate(DUR, 12000)).toEqual({ index: 2, progress: 1 });
    expect(locate(DUR, 99999)).toEqual({ index: 2, progress: 1 });
    expect(locate(DUR, -5)).toEqual({ index: 0, progress: 0 });
  });

  it('Zeit als m:ss', () => {
    expect(formatTime(0)).toBe('0:00');
    expect(formatTime(18_400)).toBe('0:18');
    expect(formatTime(65_000)).toBe('1:05');
    expect(formatTime(59_999)).toBe('0:59');
  });
});

describe('Uhr (Fake-Timer)', () => {
  beforeEach(() => {
    vi.useFakeTimers({ toFake: ['Date', 'setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  });
  afterEach(() => {
    vi.useRealTimers();
  });

  it('läuft erst nach play und hält bei pause an', () => {
    const c = createClock(12000);
    vi.advanceTimersByTime(1000);
    expect(c.elapsed).toBe(0);
    expect(c.playing).toBe(false);

    c.play();
    vi.advanceTimersByTime(6000);
    expect(c.elapsed).toBeGreaterThan(5900);
    expect(c.elapsed).toBeLessThanOrEqual(6000);
    c.pause();
    const at = c.elapsed;
    expect(at).toBeCloseTo(6000, -1);
    vi.advanceTimersByTime(10_000);
    expect(c.elapsed).toBe(at);
    expect(c.playing).toBe(false);
    c.dispose();
  });

  it('Szene 3 nach 2 Sekunden, Pause, 10 Sekunden warten: steht weiter dort (Spec „Pause“)', () => {
    const c = createClock(12000);
    c.seek(sceneStarts(DUR)[2]);
    c.play();
    vi.advanceTimersByTime(2000);
    c.pause();
    vi.advanceTimersByTime(10_000);
    const { index, progress } = locate(DUR, c.elapsed);
    expect(index).toBe(2);
    expect(progress * DUR[2]).toBeCloseTo(2000, -1);
    c.dispose();
  });

  it('springt an Szenenanfänge und behält den Abspielzustand', () => {
    const c = createClock(12000);
    c.play();
    vi.advanceTimersByTime(5000);
    c.seek(sceneStarts(DUR)[2]);
    expect(c.elapsed).toBe(7000);
    expect(c.playing).toBe(true);
    c.pause();
    c.seek(0);
    expect(c.elapsed).toBe(0);
    expect(c.playing).toBe(false);
    c.dispose();
  });

  it('hält am Ende an und startet nichts von selbst; play am Ende beginnt von vorn', () => {
    const c = createClock(12000);
    const ended = vi.fn();
    c.subscribe(() => !c.playing && c.elapsed === 12000 && ended());
    c.play();
    vi.advanceTimersByTime(20_000);
    expect(c.elapsed).toBe(12000);
    expect(c.playing).toBe(false);
    expect(ended).toHaveBeenCalled();
    vi.advanceTimersByTime(5000);
    expect(c.elapsed).toBe(12000);

    // Wiederholen: an den Anfang und los.
    c.seek(0);
    c.play();
    vi.advanceTimersByTime(1000);
    expect(c.elapsed).toBeGreaterThan(900);
    expect(c.elapsed).toBeLessThan(1100);
    c.dispose();
  });

  it('höchstens 30 Bilder pro Sekunde', () => {
    const c = createClock(12000);
    const tick = vi.fn();
    c.subscribe(tick);
    c.play();
    tick.mockClear();
    vi.advanceTimersByTime(1000);
    expect(tick.mock.calls.length).toBeLessThanOrEqual(31);
    expect(tick.mock.calls.length).toBeGreaterThan(10);
    c.dispose();
  });

  it('gedrosselte Bilder (etwa 1,5 pro Sekunde) laufen in Echtzeit, ein langer Hänger springt höchstens 1 s', () => {
    vi.useRealTimers();
    let now = 0;
    const frames: Array<() => void> = [];
    vi.stubGlobal('performance', { now: () => now });
    vi.stubGlobal('requestAnimationFrame', (cb: () => void) => frames.push(cb));
    vi.stubGlobal('cancelAnimationFrame', () => {});
    const step = (ms: number) => {
      now += ms;
      frames.splice(0).forEach((f) => f());
    };
    const c = createClock(60_000);
    c.play();
    for (let i = 0; i < 10; i++) step(700);
    expect(c.elapsed).toBe(7000);
    step(5000);
    expect(c.elapsed).toBe(8000);
    c.dispose();
    vi.unstubAllGlobals();
  });

  it('dispose hält an und meldet nichts mehr', () => {
    const c = createClock(12000);
    const tick = vi.fn();
    c.subscribe(tick);
    c.play();
    c.dispose();
    tick.mockClear();
    vi.advanceTimersByTime(2000);
    expect(tick).not.toHaveBeenCalled();
    expect(c.playing).toBe(false);
  });
});

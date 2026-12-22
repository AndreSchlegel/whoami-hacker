import { describe, expect, it } from 'vitest';
import { FRAME_MS, MAX_POINTS, density, governor, shouldDraw, track, type Governor } from './budget';
import * as netz from './netz';
import * as strom from './strom';
import { LAYER_OPACITY, analyze, luminanceGrid, meanOf, netzScene, stromScene, type Scene } from './safety';

const FPS30 = 1000 / 30;

describe('budget: Bildrate, Dichte, Sparstufe', () => {
  it('zeichnet bei 60 fps (rAF) höchstens 30 Bilder pro Sekunde', () => {
    let last: number | null = null;
    let drawn = 0;
    for (let i = 0; i * (1000 / 60) < 1000; i++) {
      const now = i * (1000 / 60);
      if (shouldDraw(now, last)) {
        drawn++;
        last = now;
      }
    }
    expect(drawn).toBe(30);
    expect(FRAME_MS).toBeGreaterThanOrEqual(33);
  });

  it('zeichnet nie mit weniger als 33 ms Abstand', () => {
    expect(shouldDraw(100, null)).toBe(true);
    expect(shouldDraw(132, 100)).toBe(false);
    expect(shouldDraw(133, 100)).toBe(true);
  });

  it('passt die Dichte an die Fläche an, höchstens 80 Punkte', () => {
    expect(density(1004, 726)).toBe(Math.round((1004 * 726) / 18000));
    expect(density(3840, 2160)).toBe(MAX_POINTS);
    expect(MAX_POINTS).toBe(80);
    expect(density(1004, 726, 'reduced')).toBeLessThan(density(1004, 726));
    expect(density(1004, 726, 'still')).toBe(density(1004, 726, 'reduced'));
    expect(density(10, 10)).toBeGreaterThan(0);
  });

  const run = (g: Governor, from: number, ms: number, interval: number) => {
    let t = from;
    while (t < from + ms) {
      t += interval;
      g = track(g, t);
    }
    return { g, t };
  };

  it('bleibt bei 30 fps auf voller Stufe', () => {
    expect(run(governor(), 0, 20_000, FPS30).g.level).toBe('full');
  });

  it('stuft bei 80 ms Bildzeit nach etwa 3 s auf reduced, danach auf still herunter', () => {
    let { g, t } = run(governor(), 0, 2_500, 80);
    expect(g.level).toBe('full');
    ({ g, t } = run(g, t, 700, 80));
    expect(g.level).toBe('reduced');
    ({ g, t } = run(g, t, 3_200, 80));
    expect(g.level).toBe('still');
  });

  it('stuft in einer Sitzung nie wieder hoch', () => {
    let { g, t } = run(governor(), 0, 3_200, 80);
    expect(g.level).toBe('reduced');
    ({ g } = run(g, t, 30_000, FPS30));
    expect(g.level).toBe('reduced');
  });

  it('wertet eine lange Pause (verborgener Tab) nicht als langsames Bild', () => {
    let g = track(governor(), 0);
    g = track(g, 60_000);
    const { g: after } = run(g, 60_000, 5_000, FPS30);
    expect(after.level).toBe('full');
  });
});

describe('netz: Partikel-Netz', () => {
  const W = 1004;
  const H = 726;

  it('ist deterministisch: gleicher Seed, gleiche Bilder', () => {
    const a = netz.init(W, H, 42, 40);
    const b = netz.init(W, H, 42, 40);
    expect(a).toEqual(b);
    expect(netz.step(a, FPS30, { x: 100, y: 100 })).toEqual(netz.step(b, FPS30, { x: 100, y: 100 }));
    expect(netz.init(W, H, 7, 40)).not.toEqual(a);
    expect(a.points).toHaveLength(40);
  });

  it('Maus null hat keinen Einfluss auf Punkte und Linien', () => {
    let s = netz.init(W, H, 1, 40);
    for (let i = 0; i < 100; i++) s = netz.step(s, FPS30, null);
    expect(s.pointer).toBeNull();
    expect(netz.links(s).every((l) => !l.pointer)).toBe(true);
  });

  it('die Maus bewegt keine Punkte, sie zieht nur Linien (ohne Explosion)', () => {
    let a = netz.init(W, H, 3, 40);
    let b = a;
    for (let i = 0; i < 90; i++) {
      a = netz.step(a, FPS30, null);
      b = netz.step(b, FPS30, { x: 500, y: 360 });
    }
    expect(b.points).toEqual(a.points);
    expect(netz.links(b).some((l) => l.pointer)).toBe(true);
  });

  it('hält Höchstgeschwindigkeit und Fläche ein und prallt am Rand ab', () => {
    let s = netz.init(W, H, 5, 60);
    const bad: object[] = [];
    for (let i = 0; i < 2_000; i++) {
      s = netz.step(s, i % 50 === 0 ? 5_000 : FPS30, null); // auch lange Pausen springen nicht
      // Nur Verstöße sammeln: `expect` je Punkt (600 000 Aufrufe) lief unter Last ins Zeitlimit.
      for (const p of s.points) {
        const ok = Math.hypot(p.vx, p.vy) <= netz.NETZ.maxSpeed + 1e-9 && p.x >= 0 && p.x <= W && p.y >= 0 && p.y <= H;
        if (!ok) bad.push({ i, ...p });
      }
    }
    expect(bad).toEqual([]);
  });

  it('kein Alpha über dem Grenzwert, Linien nur zwischen nahen Punkten', () => {
    let s = netz.init(W, H, 9, 80);
    for (let i = 0; i < 300; i++) {
      s = netz.step(s, FPS30, { x: (i * 37) % W, y: (i * 53) % H });
      for (const l of netz.links(s)) {
        expect(l.alpha).toBeGreaterThan(0);
        expect(l.alpha).toBeLessThanOrEqual(netz.NETZ.linkAlpha);
        expect(Math.hypot(l.x2 - l.x1, l.y2 - l.y1)).toBeLessThan(l.pointer ? netz.NETZ.mouseDist : netz.NETZ.linkDist);
      }
    }
    expect(netz.NETZ.pointAlpha).toBeLessThanOrEqual(1);
  });

  it('der Mauszeiger folgt gedämpft und mit begrenzter Geschwindigkeit', () => {
    let s = netz.step(netz.init(W, H, 2, 20), FPS30, { x: 0, y: 0 });
    const before = s.pointer!;
    s = netz.step(s, FPS30, { x: 1000, y: 0 });
    expect(s.pointer!.x - before.x).toBeLessThanOrEqual(netz.NETZ.pointerSpeed * FPS30 + 1e-9);
    expect(s.pull).toBeLessThanOrEqual(2 * FPS30 * netz.NETZ.pullRate + 1e-9);
  });
});

describe('Sparstufe: ausdünnen statt neu anlegen', () => {
  it('Netz behält jeden zweiten Punkt an seiner Stelle', () => {
    let s = netz.init(1000, 700, 4, 40);
    s = netz.step(s, FPS30, { x: 10, y: 10 });
    const t = netz.thin(s);
    expect(t.points).toEqual(s.points.filter((_, i) => i % 2 === 0));
    expect(t.pointer).toEqual(s.pointer);
    expect(t.pull).toBe(s.pull);
  });

  it('Datenstrom behält jede zweite Linie', () => {
    const s = strom.step(strom.init(1000, 700, 4, 40), 500);
    expect(strom.thin(s).lines).toEqual(s.lines.filter((_, i) => i % 2 === 0));
  });
});

describe('strom: Lichtlinien', () => {
  const W = 1004;
  const H = 726;

  it('ist deterministisch und bewegt sich mit konstanter Geschwindigkeit', () => {
    const a = strom.init(W, H, 11, 40);
    expect(a).toEqual(strom.init(W, H, 11, 40));
    const b = strom.step(a, 100);
    b.lines.forEach((l, i) => {
      const moved = l.x - a.lines[i].x;
      if (moved >= 0) expect(moved).toBeCloseTo(a.lines[i].speed * 100, 9);
      expect(l.speed).toBe(a.lines[i].speed);
    });
  });

  it('hält Alpha- und Geschwindigkeitsgrenzen ein und läuft gleichmäßig weiter', () => {
    // Nur die Ausreißer sammeln und einmal prüfen: `expect` je Linie und Schritt lief auf langsamen Rechnern in den Timeout.
    const bad: unknown[] = [];
    let s = strom.init(W, H, 4, 80);
    for (let i = 0; i < 3_000; i++) {
      s = strom.step(s, i % 100 === 0 ? 10_000 : FPS30);
      for (const l of s.lines) {
        if (!(l.alpha <= strom.STROM.maxAlpha && l.speed <= strom.STROM.maxSpeed && l.x >= 0 && l.x <= W + l.len)) bad.push({ i, ...l });
      }
    }
    expect(bad).toEqual([]);
  });
});

describe('safety: Fotosensibilität (60 s simuliert)', () => {
  const W = 1004;
  const H = 726;
  const SECONDS = 60;
  const frames = SECONDS * 30;

  /** Schnelle Mausbewegung: Zickzack über die halbe Fläche mit 4 Hz, dazwischen Sprünge und Verlassen. */
  const fastMouse = (i: number) => {
    const t = i * FPS30;
    if (i % 300 > 280) return null;
    if (i % 97 === 0) return { x: (i * 131) % W, y: (i * 71) % H };
    const phase = (t / 250) % 2;
    const x = 200 + 600 * (phase < 1 ? phase : 2 - phase);
    return { x, y: 300 + 100 * Math.sin(t / 90) };
  };

  /** Mit der echten Deckkraft des jeweiligen Hintergrunds (nicht lockern: bei Fehlschlag Deckkraft senken). */
  const simulate = (make: (i: number) => Scene, opacity: number) =>
    analyze(Array.from({ length: frames }, (_, i) => luminanceGrid(make(i), 16, 10, opacity)), FPS30);

  it('Netz ohne Maus: unter 3 Hz, mittlere Helligkeit < 10 % je Sekunde', () => {
    let s = netz.init(W, H, 1, density(W, H));
    const r = simulate(() => netzScene((s = netz.step(s, FPS30, null))), LAYER_OPACITY.netz);
    expect(r.flashHz).toBeLessThan(3);
    expect(r.meanChangePerSec).toBeLessThan(0.1);
  });

  it('Netz mit schneller Mausbewegung: unter 3 Hz, mittlere Helligkeit < 10 % je Sekunde', () => {
    let s = netz.init(W, H, 2, density(W, H));
    const r = simulate((i) => netzScene((s = netz.step(s, FPS30, fastMouse(i)))), LAYER_OPACITY.netz);
    expect(r.flashHz).toBeLessThan(3);
    expect(r.meanChangePerSec).toBeLessThan(0.1);
  });

  it('Datenstrom: unter 3 Hz, mittlere Helligkeit < 10 % je Sekunde', () => {
    let s = strom.init(W, H, 3, density(W, H));
    const r = simulate(() => stromScene((s = strom.step(s, FPS30))), LAYER_OPACITY.strom);
    expect(r.flashHz).toBeLessThan(3);
    expect(r.meanChangePerSec).toBeLessThan(0.1);
  });

  it('erkennt einen absichtlich blinkenden Zustand (5 Hz)', () => {
    const on: Scene = { w: W, h: H, segs: [], dots: Array.from({ length: 40 }, (_, i) => ({ x: 30 + i, y: 30, r: 6, alpha: 1 })) };
    const off: Scene = { w: W, h: H, segs: [], dots: [] };
    // 5 Hz: 3 Bilder an, 3 Bilder aus.
    const r = analyze(Array.from({ length: 90 }, (_, i) => luminanceGrid(Math.floor(i / 3) % 2 ? on : off, 16, 10, LAYER_OPACITY.netz)), FPS30);
    expect(r.flashHz).toBeGreaterThanOrEqual(3);
  });

  it('erkennt einen Helligkeitssprung der ganzen Fläche', () => {
    const bright: Scene = {
      w: W,
      h: H,
      segs: Array.from({ length: 400 }, (_, i) => ({ x1: 0, y1: (i * H) / 400, x2: W, y2: (i * H) / 400, alpha: 1 })),
      dots: [],
    };
    const off: Scene = { w: W, h: H, segs: [], dots: [] };
    const r = analyze(Array.from({ length: 60 }, (_, i) => luminanceGrid(i < 30 ? off : bright, 16, 10, LAYER_OPACITY.netz)), FPS30);
    expect(r.meanChangePerSec).toBeGreaterThanOrEqual(0.1);
  });

  it('Deckkraft je Hintergrund: sichtbar, aber begrenzt; die Fläche bleibt dunkel', () => {
    expect(LAYER_OPACITY.netz).toBeGreaterThanOrEqual(0.3);
    expect(LAYER_OPACITY.strom).toBeGreaterThanOrEqual(0.3);
    for (const o of Object.values(LAYER_OPACITY)) expect(o).toBeLessThanOrEqual(0.5);
    let s = netz.init(W, H, 1, 80);
    s = netz.step(s, FPS30, { x: 500, y: 300 });
    expect(meanOf(luminanceGrid(netzScene(s), 16, 10, LAYER_OPACITY.netz))).toBeLessThan(0.05);
  });

  it('das Neon-Glühen zählt mit: je Linie ein 3 px breiter Strich mit einem Viertel des Alphas', () => {
    const s = netz.step(netz.init(W, H, 1, 40), FPS30, null);
    const scene = netzScene(s);
    const ls = netz.links(s);
    expect(scene.segs).toHaveLength(ls.length * 2);
    const glow = scene.segs.filter((g) => g.width === netz.NETZ.glowWidth);
    expect(glow).toHaveLength(ls.length);
    glow.forEach((g, i) => expect(g.alpha).toBeCloseTo(ls[i].alpha * netz.NETZ.glowAlpha, 9));
    expect(netz.NETZ.glowWidth).toBe(3);
    expect(netz.NETZ.glowAlpha).toBe(0.25);
  });
});

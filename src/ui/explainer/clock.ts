/**
 * Taktgeber der Erklärvideos (explainer-videos, design.md D10). Die Uhr führt nur `elapsed` in Millisekunden; Szene und
 * Fortschritt sind eine reine Funktion davon (`locate`). So hängen Bild und Untertitel am selben Wert, und Pause,
 * Sprünge und Wiederholen sind einfache Zuweisungen.
 *
 * Höchstens 30 Bilder pro Sekunde (wie die Hintergründe), aktiv nur beim Abspielen, am Ende hält die Uhr an.
 */

const FRAME_MS = 1000 / 30;
/**
 * Größter Zeitsprung je Bild. Gedrosselte Bilder (etwa 1–2 pro Sekunde in einem verdeckten Fenster) laufen so noch in
 * Echtzeit, ein langer Hänger springt aber nicht über ganze Szenen.
 */
const MAX_STEP_MS = 1000;

/** Anfang jeder Szene in Millisekunden. */
export function sceneStarts(durations: readonly number[]): number[] {
  const out: number[] = [];
  let t = 0;
  for (const d of durations) {
    out.push(t);
    t += d;
  }
  return out;
}

/** Szene und Fortschritt (0…1) zu einer Zeit; am Ende die letzte Szene mit Fortschritt 1 (Endbild). */
export function locate(durations: readonly number[], elapsed: number): { index: number; progress: number } {
  let t = Math.max(0, elapsed);
  for (let i = 0; i < durations.length; i++) {
    if (t < durations[i]) return { index: i, progress: Math.round((t / durations[i]) * 1e6) / 1e6 };
    t -= durations[i];
  }
  return { index: Math.max(0, durations.length - 1), progress: 1 };
}

/** Zeit als „m:ss“ (abgerundet auf ganze Sekunden). */
export function formatTime(ms: number): string {
  const s = Math.floor(Math.max(0, ms) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

export interface Clock {
  readonly elapsed: number;
  readonly playing: boolean;
  play(): void;
  pause(): void;
  /** Springt an eine Zeit; der Abspielzustand bleibt. */
  seek(ms: number): void;
  /** Meldet jede Änderung (höchstens 30-mal pro Sekunde beim Abspielen). */
  subscribe(listener: () => void): () => void;
  dispose(): void;
}

export function createClock(total: number): Clock {
  let elapsed = 0;
  let playing = false;
  let last = 0;
  let raf = 0;
  const listeners = new Set<() => void>();
  const emit = () => listeners.forEach((l) => l());

  const stopLoop = () => {
    if (raf) cancelAnimationFrame(raf);
    raf = 0;
  };

  const frame = () => {
    raf = 0;
    if (!playing) return;
    const now = performance.now();
    if (now - last < FRAME_MS - 1) {
      raf = requestAnimationFrame(frame);
      return;
    }
    elapsed = Math.min(total, elapsed + Math.min(MAX_STEP_MS, now - last));
    last = now;
    if (elapsed >= total) playing = false;
    else raf = requestAnimationFrame(frame);
    emit();
  };

  return {
    get elapsed() {
      return elapsed;
    },
    get playing() {
      return playing;
    },
    play() {
      if (playing) return;
      if (elapsed >= total) elapsed = 0;
      playing = true;
      last = performance.now();
      raf = requestAnimationFrame(frame);
      emit();
    },
    pause() {
      if (!playing) return;
      elapsed = Math.min(total, elapsed + Math.min(MAX_STEP_MS, performance.now() - last));
      playing = false;
      stopLoop();
      emit();
    },
    seek(ms) {
      elapsed = Math.max(0, Math.min(total, ms));
      last = performance.now();
      emit();
    },
    subscribe(l) {
      listeners.add(l);
      return () => {
        listeners.delete(l);
      };
    },
    dispose() {
      playing = false;
      stopLoop();
    },
  };
}

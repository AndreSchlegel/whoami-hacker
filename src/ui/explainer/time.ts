/**
 * Zeitangabe der Erklärvideos. Eigene Datei, weil Handbuch und Einführungskarten die Dauer im Hauptbündel zeigen,
 * während die Uhr (`clock.ts`) mit dem Player im nachgeladenen Chunk liegt.
 */

/** Zeit als „m:ss“ (abgerundet auf ganze Sekunden). */
export function formatTime(ms: number): string {
  const s = Math.floor(Math.max(0, ms) / 1000);
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

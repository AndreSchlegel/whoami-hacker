/**
 * Platz für die Fensterknöpfe in der Taskleiste (Review S4, Browser-Befund B1): eine Zeile, kein Scrollbalken, jedes
 * offene Fenster bleibt erreichbar. Reine Funktion, damit die Regel ohne Layout testbar ist.
 *
 * 1. Passen alle Knöpfe mit Namen, bleibt alles, wie es ist.
 * 2. Sonst zeigen die Knöpfe nur das Symbol (Name als `aria-label`/`title`).
 * 3. Reicht auch das nicht, zeigt die Leiste so viele Symbol-Knöpfe wie passen, dazu einen Knopf „+N“ mit den übrigen
 *    Fenstern. Das aktive Fenster ist immer direkt sichtbar.
 */
export interface TaskbarFitInput {
  /** Platz für die Knöpfe in Pixeln (ohne Innenabstand der Zone). `<= 0` oder unbekannt → alles zeigen (z. B. jsdom). */
  available: number;
  /** Natürliche Breite je Knopf mit Namen, in Fenster-Reihenfolge. */
  fullWidths: readonly number[];
  /** Breite eines Knopfs nur mit Symbol. */
  iconWidth: number;
  /** Breite des Knopfs „+N“. */
  moreWidth: number;
  /** Abstand zwischen zwei Knöpfen. */
  gap: number;
  /** Index des aktiven (obersten) Fensters oder -1. */
  activeIndex: number;
}

export interface TaskbarFit {
  compact: boolean;
  /** Indizes der direkt sichtbaren Knöpfe (aufsteigend). */
  visible: number[];
  /** Indizes im Überlauf „+N“ (aufsteigend). */
  overflow: number[];
}

const span = (widths: readonly number[], gap: number) => widths.reduce((a, w) => a + w, 0) + gap * Math.max(0, widths.length - 1);

export function fitTaskbar({ available, fullWidths, iconWidth, moreWidth, gap, activeIndex }: TaskbarFitInput): TaskbarFit {
  const n = fullWidths.length;
  const all = Array.from({ length: n }, (_, i) => i);
  if (!(available > 0) || n === 0 || span(fullWidths, gap) <= available) return { compact: false, visible: all, overflow: [] };
  if (span(Array(n).fill(iconWidth), gap) <= available) return { compact: true, visible: all, overflow: [] };
  // Platz für k Symbol-Knöpfe und „+N“: k·icon + k·gap + more ≤ available, mindestens einer.
  const k = Math.max(1, Math.floor((available - moreWidth) / (iconWidth + gap)));
  let visible = all.slice(0, Math.min(k, n));
  if (activeIndex >= k && activeIndex < n) visible = [...visible.slice(0, k - 1), activeIndex];
  const shown = new Set(visible);
  return { compact: true, visible: [...shown].sort((a, b) => a - b), overflow: all.filter((i) => !shown.has(i)) };
}

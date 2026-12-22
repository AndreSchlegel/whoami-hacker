/** Grenzen für den Spielstand. Gelten im Reducer und beim Laden gleichermaßen: Was das Spiel erzeugt, muss sich wieder laden lassen. */
export const LIMITS = {
  items: 500,
  string: 200,
  candidate: 100,
  attempts: 50,
  name: 16,
  terminalLines: 200,
  terminalHistory: 50,
  /** Höchstzahl der Markierungen je Aufgabe (`MARK_TASKS`). */
  marks: 60,
  /** Größter Betrag eines Reglerwerts (`DIALS`). */
  dial: 1000,
} as const;

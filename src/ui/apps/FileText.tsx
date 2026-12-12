import type { ReactNode } from 'react';
import type { FileLine } from '../../engine/types';
import { Clue } from '../Clue';

/**
 * Eine Dateizeile mit sammelbaren Stellen (Mission 2): Markierungen werden zu Hinweis-Knöpfen (Maus und Tastatur),
 * die Karte nennt den Dateipfad als Quelle (`CLUES[id].source`). Gleich im Terminal und in der App „Dateien“.
 */
export function FileLineView({ line }: { line: FileLine }) {
  const marks = line.marks ?? [];
  if (!marks.length) return <>{line.text}</>;
  const parts: ReactNode[] = [];
  let rest = line.text;
  let k = 0;
  for (const m of marks) {
    const at = rest.indexOf(m.mark);
    if (at < 0) continue;
    if (at > 0) parts.push(rest.slice(0, at));
    parts.push(
      <Clue key={k++} id={m.clue}>
        {m.mark}
      </Clue>,
    );
    rest = rest.slice(at + m.mark.length);
  }
  if (rest) parts.push(rest);
  return <>{parts}</>;
}

import type { ReactNode } from 'react';
import { SHAPES } from '../Avatar';
import { Art } from './Art';

/** Aufgeschlagenes Telefonbuch (Bild für DNS, `metaphern.ts`), beim gesuchten Namen fehlt der Eintrag (Motiv W2). */
export function EmptyPhonebook() {
  return (
    <Art w={240} h={135} tone="sky" className="phonebook-art">
      <path className="art-env" d="M22 26v90c36-4 74-4 98 6 24-10 62-10 98-6V26" />
      <path className="art-main art-plate" d="M120 28C98 18 62 17 30 20v88c32-3 68-2 90 8 22-10 58-11 90-8V20c-32-3-68-2-90 8zM120 28v88" />
      {/* Einträge: Name und Nummer */}
      <path className="art-second" d="M44 38h28M88 40h18M44 53h22M88 55h18M44 68h30M88 70h18M44 83h20M88 85h18M134 40h26M178 38h18M134 85h24M178 83h18" />
      {/* Der gesuchte Name: rechts bleibt die Zeile leer */}
      <path className="art-main" d="M134 63h26" strokeWidth={4} />
      <path className="art-main" d="M172 53h28v18h-28z" strokeDasharray="4 5" />
    </Art>
  );
}

/** Stationen im Streifen „Weg eines Namens“ (`NamePath.tsx`), Raster 48 × 48. */
const STATION = {
  // Adresszeile mit Schreibmarke
  name: <path d="M8 15h32a4 4 0 0 1 4 4v10a4 4 0 0 1-4 4H8a4 4 0 0 1-4-4V19a4 4 0 0 1 4-4zM11 24h14M31 20v8" />,
  book: <path d="M24 13C18 9 11 9 5 10v26c6-1 13-1 19 3 6-4 13-4 19-3V10c-6-1-13-1-19 3zM24 13v26M11 18h7M11 25h7M30 18h7M30 25h7" />,
  // Haus mit Nummernschild
  number: <path d="M5 23L24 8l19 15M10 20v21h28V20M21 23l-2 12M29 23l-2 12M17 27h14M16 31.5h14" />,
  site: <path d="M6 9h36v30H6zM6 17h36M11 13h.01M16 13h.01M12 23h11v10H12zM28 24h9M28 32h9" />,
} satisfies Record<string, ReactNode>;
export type StationId = keyof typeof STATION;

export function StationArt({ id }: { id: StationId }) {
  return (
    <Art w={48} h={48} tone="calm" className="station-art">
      {STATION[id]}
    </Art>
  );
}

/** Kopfbild der NEON-Startseite (Motiv W3): vier Figurenzeichen als Leuchtschilder an einer Leitung, in der Mitte die Raute. */
export function NeonHeader() {
  const signs = [
    { shape: SHAPES.raute, x: 92, y: 88 },
    { shape: SHAPES.zacken, x: 200, y: 96 },
    { shape: SHAPES.pixel, x: 440, y: 96 },
    { shape: SHAPES.schluessel, x: 548, y: 88 },
  ];
  return (
    <Art w={640} h={160} tone="magenta" className="site-art">
      <path className="art-env" d="M16 22C140 42 220 46 320 28c100 18 180 14 304-6" />
      {signs.map((s) => (
        <g key={s.x}>
          <path className="art-env" d={`M${s.x - 18} ${s.y - 34}V38M${s.x + 18} ${s.y - 34}V38`} />
          <rect className="art-env art-plate" x={s.x - 34} y={s.y - 34} width="68" height="68" rx="8" />
          <g className="art-second" transform={`translate(${s.x - 24} ${s.y - 24}) scale(2)`} strokeWidth={1}>
            <path d={s.shape} />
          </g>
        </g>
      ))}
      <path className="art-main art-plate" d="M320 28l56 56-56 56-56-56z" strokeWidth={3} />
      <path className="art-main" d="M320 60l24 24-24 24-24-24z" strokeWidth={3} />
    </Art>
  );
}

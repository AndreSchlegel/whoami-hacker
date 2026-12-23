import type { ReactNode } from 'react';
import type { KisteWochenBild } from '../../content/de/kiste';
import { Art } from './Art';

/**
 * Das Zeichen des Jugendtreffs „Die Kiste“: eine Holzkiste mit Schild. Dieselben Linien stehen auf dem Bildschirm des
 * kiste-pc (`HostArt`), im Logo der Webseite und als Haus im Kopfbild, damit der Ort wiedererkennbar ist.
 */
export const CRATE = {
  box: 'M66 70h108v50H66z',
  planks: 'M66 86h108M66 103h108M84 70v50M156 70v50M108 78h24',
} as const;

/** Kleines Zeichen vor dem Namen im Logo. */
export function KisteMark() {
  return (
    <Art w={120} h={62} tone="sky" className="kiste-mark">
      <g className="art-main" transform="translate(-60 -64)">
        <path d={CRATE.box} />
        <path d={CRATE.planks} />
      </g>
    </Art>
  );
}

/** Kopfbild der Webseite (Motiv W1): das Haus ist die Kiste selbst, Eingang offen, Fenster hell; Kickertisch und Töne daneben. */
export function KisteHeader() {
  return (
    <Art w={640} h={160} tone="sky" className="site-art">
      <path className="art-env" d="M24 142h592" />
      {/* Haus: dieselbe Kiste, doppelt so groß */}
      <g className="art-main" transform="translate(80 -98) scale(2)" strokeWidth={1.25}>
        <path className="art-plate" d={CRATE.box} />
        <path d={CRATE.planks} />
      </g>
      <path className="art-main art-plate" d="M272 80h40v62h-40z" />
      <path className="art-second art-plate" d="M272 80l-20 8v62l20-8z" />
      <path className="art-second" d="M257 118h.01" strokeWidth={4} />
      <path className="art-main art-lit" d="M332 82h44v30h-44z" />
      <path className="art-dark" d="M354 82v30M332 97h44" />
      {/* Kickertisch */}
      <g className="art-second">
        <path className="art-plate" d="M56 92h112v22H56z" />
        <path d="M66 114v28M158 114v28" />
        <path d="M80 92V78M112 92V78M144 92V78" />
        <path d="M75 78h10M107 78h10M139 78h10" />
      </g>
      <circle className="art-main" cx="184" cy="137" r="4.5" />
      {/* Töne aus dem offenen Haus */}
      <path className="art-env" d="M452 74c40-16 84 16 140 0M452 90c40-16 84 16 140 0M452 106c40-16 84 16 140 0" />
      <g className="art-main">
        <path d="M485 102V62l24-4v38" />
        <ellipse cx="479" cy="103" rx="6" ry="5" />
        <ellipse cx="503" cy="97" rx="6" ry="5" />
        <path d="M566 104V66c2 8 12 8 12 18" />
        <ellipse cx="560" cy="105" rx="6" ry="5" />
      </g>
    </Art>
  );
}

const WOCHE: Record<KisteWochenBild, ReactNode> = {
  // Kickerstange mit Spielfigur und Ball
  kicker: (
    <>
      <path className="art-second" d="M4 15h40" />
      <path d="M19 10h10v18H19zM21 28l-2 8h10l-2-8" />
      <circle cx="38" cy="37" r="4" />
    </>
  ),
  // Greifarm auf einem Sockel
  robotik: (
    <>
      <path className="art-second" d="M8 42h20M12 42v-6h12v6" />
      <path d="M18 36l-4-16 16-9" />
      <circle cx="14" cy="20" r="3" />
      <circle cx="30" cy="11" r="3" />
      <path d="M32 13l3 7M35 20l-5 4v5M35 20l6 3v5" />
    </>
  ),
  musik: (
    <>
      <path d="M17 36V12l20-4v24" />
      <path d="M17 19l20-4" className="art-second" />
      <circle cx="12.5" cy="36" r="4.5" />
      <circle cx="32.5" cy="32" r="4.5" />
    </>
  ),
  // Filmklappe
  film: (
    <>
      <path d="M7 20h34v21H7z" />
      <path className="art-second" d="M7 20l-1.5-7L38 6l1.5 7zM17 10.5l3 6.5M28 8l3 6.5" />
    </>
  ),
};

/** Bild einer Wochenkachel, der Name steht daneben. */
export function WeekArt({ icon }: { icon: KisteWochenBild }) {
  return (
    <Art w={48} h={48} tone="sky" className="week-art">
      <g className="art-main">{WOCHE[icon]}</g>
    </Art>
  );
}

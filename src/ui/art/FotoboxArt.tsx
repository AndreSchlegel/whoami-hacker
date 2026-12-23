import type { ReactNode } from 'react';
import { Art } from './Art';

/**
 * Bilder der „Fotobox“ (Mission 1), Raster 320 × 160. Rein schmückend: Die Bildunterschrift nennt alles, was man sieht.
 * Umgekehrt gilt dasselbe: kein Name am Halsband, keine Jahreszahl, keine Zahl auf der Torte, sonst verriete das Bild
 * mehr als der Text.
 */
export type PhotoId = 'schlaf' | 'einzug' | 'pizza' | 'torte';

const PHOTOS: Record<PhotoId, ReactNode> = {
  // F1: Hund schläft eingerollt im Körbchen, die Schnauze liegt auf dem Rand
  schlaf: (
    <>
      <path className="art-env" d="M20 150h280" />
      {/* Rücken, Hinterbein und Ringelschwanz */}
      <path className="art-main" d="M236 92c12-2 18-12 13-20-4-6-14-2-11 5" />
      <path className="art-main art-plate" d="M122 122c-4-42 24-68 62-66 36 2 58 28 56 66z" />
      <path className="art-main" d="M178 116c-2-20 10-32 26-32 14 0 22 10 22 22" />
      {/* Kopf liegt auf dem Rand, Schnauze nach links */}
      <path className="art-main art-plate" d="M100 74c-8 8-12 18-22 21-11 3-17 10-14 18 2 7 10 10 20 10h52c18 0 30-12 30-27 0-20-16-34-36-34-12 0-22 4-30 12z" />
      <path className="art-main art-accent" d="M134 66c14-6 30 4 34 22 3 14-1 27-10 28-9 0-13-11-16-23-3-10-14-18-8-27z" />
      <path className="art-ink" d="M62 101c0-5 5-8 10-8s9 3 8 7-6 6-10 6-8-1-8-5z" />
      <path className="art-second" d="M104 92c3 5 12 5 15 0M70 112c5 4 13 4 18 0" />
      {/* Körbchen, darüber eine Pfote */}
      <path className="art-second art-paper" d="M54 118h204c6 0 9 4 7 9l-5 15c-2 5-6 8-12 8H64c-6 0-10-3-12-8l-5-15c-2-5 1-9 7-9z" />
      <path className="art-mid" d="M66 128l8 13M190 128l8 13M214 128l8 13M238 128l8 13M166 128l8 13" />
      <path className="art-main art-plate" d="M112 122c0-6 4-10 10-10h14c6 0 10 4 10 11 0 8-5 13-12 13h-9c-8 0-13-6-13-14zM125 135v-6M134 135v-6" />
      {/* Schlafzeichen */}
      <path className="art-second" d="M84 46h11l-11 13h11M104 20h16l-16 19h16" />
    </>
  ),
  // F2: Der Hund sitzt vor einem offenen Umzugskarton mit Schleife
  einzug: (
    <>
      <path className="art-env" d="M20 146h280" />
      <g transform="translate(8 0)">
        <path className="art-second art-paper" d="M176 78h96v68h-96z" />
        <path className="art-second" d="M176 78l-18-14M272 78l18-14M176 78l14-18h68l14 18" />
        <path className="art-main" d="M224 78v26M224 104v42" />
        <path className="art-main art-accent" d="M224 104c-8-14-26-14-26-3 0 9 16 9 26 3 10 6 26 6 26-3 0-11-18-11-26 3z" />
        <path className="art-main" d="M224 104l-12 17M224 104l12 17" />
      </g>
      {/* Sitzender Körper, Schwanz, Vorderpfoten */}
      <path className="art-main" d="M66 134c-16 2-26-8-22-20" />
      <path className="art-main art-plate" d="M82 88c-14 14-24 32-20 48 1 6 6 10 13 10h58c4 0 6-3 5-7-2-6-8-7-14-7l-2-44z" />
      <path className="art-main" d="M104 110v36M84 146c0-12-4-20-12-24" />
      {/* Kopf */}
      <path className="art-main art-plate" d="M74 60c0-20 14-32 33-32s33 12 33 32c0 22-14 36-33 36S74 82 74 60z" />
      <path className="art-main art-accent" d="M80 38c-12-4-24 8-26 24-1 12 4 20 11 19 9-1 13-12 15-22zM134 38c12-4 24 8 26 24 1 12-4 20-11 19-9-1-13-12-15-22z" />
      <circle className="art-ink" cx="95" cy="56" r="3.5" />
      <circle className="art-ink" cx="119" cy="56" r="3.5" />
      <path className="art-ink" d="M100 68c0-3 3-4 7-4s7 1 7 4-4 6-7 6-7-3-7-6z" />
      <path className="art-second" d="M107 74v4M107 78c-3 5-9 5-12 1M107 78c3 5 9 5 12 1" />
    </>
  ),
  // F3: Pizza von oben, ein Stück ist herausgezogen
  pizza: (
    <>
      <path className="art-second art-paper" d="M160 80L213 58A58 58 0 1 0 201 121z" />
      <path className="art-main" d="M160 80L205 61.5A49 49 0 1 0 194.6 114.6z" />
      <path className="art-second art-paper" d="M182 84l53-22a58 58 0 0 1-12 63z" />
      <path className="art-main" d="M227 65.5a49 49 0 0 1-10.5 53" />
      <circle className="art-main art-plate" cx="138" cy="52" r="8" />
      <circle className="art-main art-plate" cx="126" cy="88" r="8" />
      <circle className="art-main art-plate" cx="160" cy="110" r="8" />
      <circle className="art-main art-plate" cx="174" cy="52" r="7" />
      <circle className="art-main art-plate" cx="214" cy="90" r="7" />
      <path className="art-mid" d="M150 70l5 5M122 68l4-5M140 101l5 5M144 88l7-2" />
    </>
  ),
  // F4: Torte mit einer Kerze, darüber eine Girlande; keine Zahl
  torte: (
    <>
      <path className="art-mid" d="M16 14c60 26 228 26 288 0" />
      <path className="art-second" d="M40 22L62 26.5L51 41.25zM76 28.5L98 31L87 46.75zM112 32L134 33L123 49.5zM186 33L208 32L197 49.5zM222 31L244 28.5L233 46.75zM258 26.5L280 22L269 41.25z" />
      <path className="art-main art-accent" d="M160 40c7 8 8 12 8 15a8 8 0 0 1-16 0c0-3 1-7 8-15z" />
      <path className="art-second art-paper" d="M156 66h8v18h-8z" />
      <path className="art-second art-paper" d="M112 84h96v24h-96zM96 108h128v30H96z" />
      <path className="art-main" d="M112 90c0 8 12 8 12 0 0 12 16 12 16 0 0 8 12 8 12 0 0 12 16 12 16 0 0 8 12 8 12 0 0 12 16 12 16 0 0 8 12 8 12 0" />
      <path className="art-main" d="M96 118c8 8 16 8 21 0 6 8 16 8 21 0 6 8 16 8 22 0 6 8 16 8 22 0 5 8 15 8 21 0 5 8 13 8 21 0" />
      <path className="art-env" d="M76 142h168" />
    </>
  ),
};

export function PhotoArt({ id }: { id: PhotoId }) {
  return (
    <Art w={320} h={160} tone="sky" className="photo-art">
      {PHOTOS[id]}
    </Art>
  );
}

/** F5: Profilbild ohne Gesicht, ein Fußball passend zum Verein im Profil. */
export function BallArt() {
  return (
    <Art w={96} h={96} tone="sky" className="ball-art">
      <circle className="art-main art-paper" cx="48" cy="48" r="34" />
      <path className="art-main art-accent" d="M48 34l13.5 9.8-5.2 15.9H39.7l-5.2-15.9z" />
      <path className="art-main" d="M48 34V20M61.5 43.8l13.5-4.6M56.3 59.7l8.5 11.6M39.7 59.7l-8.5 11.6M34.5 43.8L21 39.2" />
      <path className="art-main" d="M36 16.5L48 20l12-3.5M79 34l-4 5.2 6 9M70 74l-5.2-2.7L56 80M26 74l5.2-2.7L40 80M17 34l4 5.2-6 9" />
    </Art>
  );
}

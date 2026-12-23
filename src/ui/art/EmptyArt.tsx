import { Art } from './Art';

/** Ruhige Bilder leerer Zustände, Raster 120 × 80. Der Satz darunter sagt, was fehlt. */
export function TrayArt() {
  return (
    <Art w={120} h={80} tone="calm" className="empty-art">
      <path className="art-second art-plate" d="M60 34l42-24-15 36-11-7-7 9-1-14z" />
      <path className="art-second" d="M68 34l34-24-26 29" />
      <path className="art-mid" d="M50 40c-6 1-9 4-11 8M58 28c-10-2-19 0-25 6" />
      <path className="art-mid art-plate" d="M14 54h24l5 8h34l5-8h24l-6 18H20z" />
    </Art>
  );
}

/** Offener, leerer Tresor (Bild für den Passwort-Manager aus `metaphern.ts`). */
export function OpenSafeArt() {
  return (
    <Art w={120} h={80} tone="calm" className="empty-art">
      <path className="art-mid art-plate" d="M46 10h58v56H46z" />
      <path className="art-mid" d="M54 18h42v40H54zM54 38h42" />
      <path className="art-second art-plate" d="M46 10L16 16v56l30-6z" />
      <circle className="art-second" cx="30" cy="42" r="7" />
      <path className="art-second" d="M30 31v5M30 48v5M20 43l3-.5M37 41.5l3-.5" />
      <path className="art-mid" d="M54 66v6M96 66v6" />
    </Art>
  );
}

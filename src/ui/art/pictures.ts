/**
 * Eigener Chunk der größeren Linienbilder (Handbuch, Lexikon, Fotobox). Er wird wie die Erklärvideos erst geladen,
 * wenn das erste dieser Bilder erscheint (`LazyArt.tsx`), und kommt vom eigenen Host (CSP `script-src 'self'`).
 */
export { MotifArt } from './HandbookArt';
export { BallArt, PhotoArt } from './FotoboxArt';

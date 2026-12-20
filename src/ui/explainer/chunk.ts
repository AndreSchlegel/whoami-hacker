/**
 * Eigener Chunk der Erklärvideos (Task 2.9, Lazy-Loading nach Schritt 5): Player, Taktgeber und alle Szenen. Er wird
 * erst geladen, wenn ein Handbuch-Eintrag mit Video oder eine Karte mit Bild erscheint (`lazy.tsx`), und kommt wie
 * alles andere vom eigenen Host (CSP `script-src 'self'`).
 */
export { Player } from './Player';
export { Picture } from './Picture';

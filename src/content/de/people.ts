import type { ConvId, PlayerAvatarId, PlayerColorId, Speaker } from '../../engine/types';

/**
 * Figuren im Chat (chat-presentation, design.md D19): Avatar und Akzentfarbe. Avatare sind eingebettete Symbole oder
 * Initialen (keine Gesichter, keine externen Dateien), Farben stehen als Token `--c-p-<id>` im Theme (`ui/theme.ts`).
 * Das Fake-Konto nutzt bewusst Nyx' Avatar und Farbe: Bilder beweisen nichts, und der falsche Prüfcode entlarvt es.
 */
export type PersonId = 'nyx' | 'raptor' | 'pixel' | 'kiwi' | 'ayla' | 'demir' | 'okafor';
export type FigureAvatar = 'raute' | 'zacken' | 'pixel' | 'schluessel' | { initials: string };

export const PEOPLE: Record<PersonId, { avatar: FigureAvatar }> = {
  nyx: { avatar: 'raute' },
  raptor: { avatar: 'zacken' },
  pixel: { avatar: 'pixel' },
  kiwi: { avatar: 'schluessel' },
  ayla: { avatar: { initials: 'A' } },
  demir: { avatar: { initials: 'D' } },
  okafor: { avatar: { initials: 'O' } },
};

/** Wer eine Nachricht geschrieben hat: Absender:in im gemeinsamen Chat, sonst die Person der Unterhaltung. */
export function personOf(conv: ConvId, from: Speaker | undefined): PersonId {
  if (from) return from;
  return conv === 'ayla' ? 'ayla' : 'nyx'; // fake → Nyx' Aussehen (D19)
}

/** Auswahl für den eigenen Avatar, mit sichtbaren Namen. */
export const PLAYER_AVATARS: ReadonlyArray<{ id: PlayerAvatarId; name: string }> = [
  { id: 'initial', name: 'Initiale' },
  { id: 'blitz', name: 'Blitz' },
  { id: 'welle', name: 'Welle' },
  { id: 'stern', name: 'Stern' },
  { id: 'mond', name: 'Mond' },
  { id: 'blatt', name: 'Blatt' },
  { id: 'flamme', name: 'Flamme' },
  { id: 'berg', name: 'Berg' },
  { id: 'wuerfel', name: 'Würfel' },
  { id: 'katze', name: 'Katze' },
  { id: 'fuchs', name: 'Fuchs' },
  { id: 'eule', name: 'Eule' },
  { id: 'hase', name: 'Hase' },
  { id: 'fisch', name: 'Fisch' },
  { id: 'pfote', name: 'Pfote' },
  { id: 'geist', name: 'Geist' },
  { id: 'roboter', name: 'Roboter' },
  { id: 'rakete', name: 'Rakete' },
  { id: 'planet', name: 'Planet' },
  { id: 'controller', name: 'Controller' },
  { id: 'kopfhoerer', name: 'Kopfhörer' },
  { id: 'herz', name: 'Herz' },
  { id: 'pilz', name: 'Pilz' },
  { id: 'kaktus', name: 'Kaktus' },
];

/** Auswahl für die eigene Farbe; Farbwerte in `ui/theme.ts` (`playerColors`). */
export const PLAYER_COLORS: ReadonlyArray<{ id: PlayerColorId; name: string }> = [
  { id: 'minze', name: 'Minze' },
  { id: 'pink', name: 'Pink' },
  { id: 'orchidee', name: 'Orchidee' },
  { id: 'limette', name: 'Limette' },
  { id: 'oliv', name: 'Oliv' },
  { id: 'stein', name: 'Stein' },
];

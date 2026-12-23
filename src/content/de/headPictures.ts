import type { UiKey } from './ui';
import { DATEIEN_BAUM, GEHEIM_KARTE, GEHEIM_SCHEIBE, NETZ_PAKETE, VIDEOS, type ScenePicture, type VideoId } from './videos';

/** Eigene Linienbilder für Themen ohne Video (Gremium 23.12.2026, Motive H1 bis H8), gezeichnet in `ui/art/HandbookArt.tsx`. */
export type MotifId = 'erlaubnis' | 'passphrase' | 'tresor' | 'schnipsel' | 'versteckt' | 'ort' | 'link' | 'abdruck' | 'wege';

/** Ausschnitt der Videobühne (x, y, Breite, Höhe): ohne leeren Rand bleibt die Schrift im kleinen Bild lesbar. */
export type Crop = readonly [number, number, number, number];

/**
 * Kopfbild unter dem Kernsatz: Standbild einer Videoszene oder eigenes Motiv. Handbuch und Lexikon zeigen zum selben
 * Thema dasselbe Bild. `alt` sagt in einem Satz, was zu sehen ist. Kein Bild zeigt eine Lösung oder widerspricht
 * `metaphern.ts`; die Einträge zu Mobbing, Vertrauen und Fake-Kontakten bleiben ohne Bild.
 */
export type HeadPictureDef = { alt: UiKey } & ({ motif: MotifId } | { scene: ScenePicture; crop: Crop });

export type HeadPictureId = 'befehl' | 'pfad' | 'netz' | 'dns' | 'ports' | 'caesar' | 'geheim' | MotifId;

const scene = (video: VideoId, id: string): ScenePicture => {
  const found = VIDEOS[video].scenes.find((s) => s.id === id);
  if (!found) throw new Error(`Szene ${video}/${id} fehlt`);
  return found.picture;
};

export const HEAD_PICTURES: Record<HeadPictureId, HeadPictureDef> = {
  befehl: { alt: 'pic.befehl', scene: scene('terminal', 'eiskarte'), crop: [0, 0, 300, 124] },
  // Schubladen, kein Baum: Den Baum zeigt nur das Video (metaphern.ts, „Ordner“).
  pfad: { alt: 'pic.pfad', scene: { kind: 'tree', view: 'schubladen', nodes: DATEIEN_BAUM, open: ['/', '/home', '/home/kim'], highlight: '/home/kim/Musik' }, crop: [0, 0, 400, 225] },
  netz: { alt: 'pic.netz', scene: NETZ_PAKETE, crop: [0, 34, 400, 164] },
  dns: { alt: 'pic.dns', scene: scene('dns', 'nachschlagen'), crop: [28, 4, 344, 214] },
  ports: { alt: 'pic.ports', scene: scene('ports', 'dienste'), crop: [36, 4, 328, 212] },
  caesar: { alt: 'pic.caesar', scene: GEHEIM_SCHEIBE, crop: [8, 4, 376, 217] },
  geheim: { alt: 'pic.geheim', scene: GEHEIM_KARTE, crop: [32, 15, 340, 185] },
  erlaubnis: { alt: 'pic.erlaubnis', motif: 'erlaubnis' },
  passphrase: { alt: 'pic.passphrase', motif: 'passphrase' },
  tresor: { alt: 'pic.tresor', motif: 'tresor' },
  schnipsel: { alt: 'pic.schnipsel', motif: 'schnipsel' },
  versteckt: { alt: 'pic.versteckt', motif: 'versteckt' },
  ort: { alt: 'pic.ort', motif: 'ort' },
  link: { alt: 'pic.link', motif: 'link' },
  abdruck: { alt: 'pic.abdruck', motif: 'abdruck' },
  wege: { alt: 'pic.wege', motif: 'wege' },
};

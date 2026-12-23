import type { ReactNode } from 'react';
import { Art, type ArtTone } from './Art';

/** Merkbilder am Missionsende (Mission 1 bis 4), Raster 120 × 72, Strich 2,5. Der Merksatz steht immer darunter. */
const PICTURES = {
  // Pfote und Kalenderblatt ergeben zusammen ein offenes Schloss
  erratbar: {
    tone: 'violet',
    form: (
      <>
        <path className="art-second" d="M12 42c0-6 5-10 10-10s10 4 10 10c0 5-4 6-10 6s-10-1-10-6z" />
        <path className="art-second art-dots" d="M10 27h.01M18 20h.01M27 20h.01M35 27h.01" />
        <path className="art-env" d="M42 36h8M46 32v8" />
        <path className="art-second" d="M58 20h22v28H58zM58 28h22M64 16v6M74 16v6M64 38h10" />
        <path className="art-main" d="M92 36h20v18H92zM96 36v-8a6 6 0 0 1 12-2M102 43v4" />
      </>
    ),
  },
  // Vier Wortkarten an einer Kette
  passphrase: {
    tone: 'violet',
    form: (
      <>
        <path className="art-main" d="M28 36h8M56 36h8M84 36h8" />
        <path className="art-main" d="M8 24h20v24H8zM36 24h20v24H36zM64 24h20v24H64zM92 24h20v24H92z" />
        <path className="art-second" d="M14 36h8M42 36h8M70 36h8M98 36h8" />
      </>
    ),
  },
  // Haustür mit Klingel und einer Karte mit Haken
  fragen: {
    tone: 'lime',
    form: (
      <>
        <path className="art-second" d="M20 62V10h32v52M12 62h50M44 36v4" />
        <circle className="art-second" cx="62" cy="34" r="3.5" />
        <path className="art-main" d="M76 20h34v30H76zM84 35l6 6 12-13" />
      </>
    ),
  },
  // Mappe, die nur gestrichelt da ist, mit einem Punkt vor dem Namen
  punkt: {
    tone: 'lime',
    form: (
      <>
        <path className="art-env" d="M28 50H14V12h18l5 6h34v4" />
        <path className="art-main art-dash" d="M36 60V24h20l6 7h42v29z" />
        <path className="art-main art-dots" d="M50 46h.01" />
        <path className="art-second" d="M60 46h28" />
      </>
    ),
  },
  // Dasselbe Programmfenster in zwei verschiedenen Ordnern
  ort: {
    tone: 'lime',
    form: (
      <>
        <path className="art-second" d="M8 60V14h16l5 6h23v40z" />
        <path className="art-main" d="M68 60V14h16l5 6h23v40z" />
        <path className="art-second" d="M19 29h22v21H19zM19 36h22M25 43h10" />
        <path className="art-main" d="M79 29h22v21H79zM79 36h22M85 43h10" />
      </>
    ),
  },
  // Das Programmfenster ist zu (gestrichelt), die Datei liegt noch da
  beendet: {
    tone: 'lime',
    form: (
      <>
        <path className="art-env art-dash" d="M8 14h46v36H8zM8 23h46" />
        <path className="art-env" d="M26 32l10 10M36 32l-10 10" />
        <path className="art-main" d="M74 10h20l12 12v40H74zM94 10v12h12M82 34h16M82 43h16M82 52h9" />
      </>
    ),
  },
  // Drei Eingänge, einer steht offen: der Vergleich für Ports aus `metaphern.ts`
  port: {
    tone: 'sky',
    form: (
      <>
        <path className="art-env" d="M6 62h108" />
        <path className="art-second" d="M14 62V16h22v46M30 38v4M84 62V16h22v46M100 38v4" />
        <path className="art-main" d="M49 62V16h22v46M49 16l-9 7v45l9-6M44 42v4" />
      </>
    ),
  },
  // Aufgeschlagenes Telefonbuch: vom Namen zur Adresse
  telefonbuch: {
    tone: 'sky',
    form: (
      <>
        <path className="art-second" d="M60 18c-10-7-26-8-46-7v44c20-1 36 0 46 7 10-7 26-8 46-7V11c-20-1-36 0-46 7zM60 18v44" />
        <path className="art-env" d="M22 23h20M22 47h20M78 23h20M78 47h20" />
        <path className="art-main" d="M22 35h22M44 35h26M66 30l6 5-6 5M80 35h18" />
      </>
    ),
  },
  // Zwei Geräte im Auftrag, das dritte bleibt außerhalb
  auftrag: {
    tone: 'lime',
    form: (
      <>
        <path className="art-main art-dash" d="M6 10h72v52H6z" />
        <path className="art-second" d="M14 26h26v18H14zM11 50h32M54 22h14v28H54z" />
        <path className="art-main" d="M22 34l4 4 7-8" />
        <path className="art-env" d="M94 22h14v28H94z" />
      </>
    ),
  },
  // Zwei gleiche Blätter mit demselben Fingerabdruck
  abdruck: {
    tone: 'violet',
    form: (
      <>
        <path className="art-second" d="M10 8h36v56H10zM74 8h36v56H74z" />
        <path className="art-main" d="M18 48V36a10 10 0 0 1 20 0v12M23 52V37a5 5 0 0 1 10 0v15M28 37v11" />
        <path className="art-main" d="M82 48V36a10 10 0 0 1 20 0v12M87 52V37a5 5 0 0 1 10 0v15M92 37v11" />
        <path className="art-env" d="M54 32h12M54 40h12" />
      </>
    ),
  },
  // Die Datei geht den einen Weg, der Schlüssel den anderen
  wege: {
    tone: 'violet',
    form: (
      <>
        <path className="art-second" d="M8 6h14l6 6v16H8zM36 17h48M78 11l7 6-7 6" />
        <path className="art-main" d="M36 55h48M78 49l7 6-7 6" />
        <circle className="art-main" cx="13" cy="55" r="5.5" />
        <path className="art-main" d="M18.5 55H30M27 55v5" />
        <path className="art-second" d="M96 24h16v26H96zM100 45h8" />
      </>
    ),
  },
  // Umschlag, davor eine Lupe über der Adresse
  linkziel: {
    tone: 'cyan',
    form: (
      <>
        <path className="art-second" d="M10 12h72v44H10zM11 13l35 24 35-24" />
        <circle className="art-plate art-main" cx="82" cy="42" r="16" />
        <path className="art-main" d="M94 54l14 11M74 39h16M74 46h9" />
      </>
    ),
  },
} satisfies Record<string, { tone: ArtTone; form: ReactNode }>;

export type TakeawayId = keyof typeof PICTURES;

export function TakeawayArt({ id }: { id: TakeawayId }) {
  const { tone, form } = PICTURES[id];
  return (
    <Art w={120} h={72} tone={tone} className="takeaway-art">
      {form}
    </Art>
  );
}
export const PICTURE_IDS = Object.keys(PICTURES) as TakeawayId[];

import type { ReactNode } from 'react';
import type { MissionId } from '../../engine/types';
import { Art, type ArtTone } from './Art';
import { markClass, type MarkSize } from './marks';

interface Mark {
  tone: ArtTone;
  form: ReactNode;
}

/** Missionen 7 und 8 teilen sich eine neutrale Tafel ohne Schein, wie das Symbol des Übungsraums: kein Hinweis auf das Thema. */
const BOARD: Mark = {
  tone: 'calm',
  form: <path className="art-main" d="M16 16h64v44H16zM32 32h32M32 44h20M36 60l-8 24M60 60l8 24" />,
};

/**
 * Signet je Mission (gestaltung.md S0 bis S8, dazu Mission 9), Raster 96 × 96. Es zeigt nur, was Titel und Teaser schon sagen.
 * `Record<MissionId, …>`: Kommt eine Mission dazu, bricht der TypeScript-Build ab, bis sie ein Signet hat.
 */
export const MISSION_MARKS: Record<MissionId, Mark> = {
  // Smartphone, darüber eine Sprechblase mit der NEON-Raute
  prolog: {
    tone: 'cyan',
    form: (
      <>
        <path className="art-main" d="M20 24h28a6 6 0 0 1 6 6v52a6 6 0 0 1-6 6H20a6 6 0 0 1-6-6V30a6 6 0 0 1 6-6z" />
        <path className="art-main art-fine" d="M30 78h8" />
        <path className="art-plate art-second" d="M42 8h38a6 6 0 0 1 6 6v28a6 6 0 0 1-6 6H56L44 60V48h-2a6 6 0 0 1-6-6V14a6 6 0 0 1 6-6z" />
        <path className="art-magenta" d="M61 17l11 11-11 11-11-11z" />
      </>
    ),
  },
  // Eingabefeld mit vier Punkten, davor eine Lupe
  m1: {
    tone: 'violet',
    form: (
      <>
        <path className="art-main" d="M14 16h68a6 6 0 0 1 6 6v22a6 6 0 0 1-6 6H14a6 6 0 0 1-6-6V22a6 6 0 0 1 6-6z" />
        <path className="art-main art-dots" d="M22 33h.01M38 33h.01M54 33h.01M70 33h.01" />
        <circle className="art-plate art-cyan" cx="54" cy="60" r="17" />
        <path className="art-cyan" d="M66.5 72.5L82 88" />
        <path className="art-cyan art-fine" d="M45 60a9 9 0 0 1 9-9" />
      </>
    ),
  },
  // Aufgeklappter Laptop, darunter eine zweite, gestrichelte Ebene mit dem Winkel des Terminals
  m2: {
    tone: 'lime',
    form: (
      <>
        <path className="art-second" d="M24 8h48a4 4 0 0 1 4 4v28H20V12a4 4 0 0 1 4-4z" />
        <path className="art-second" d="M8 48h80" />
        <path className="art-main art-dash" d="M18 58v30h60V58" />
        <path className="art-main" d="M32 64l8 7-8 7M48 78h14" />
      </>
    ),
  },
  // Drei Geräte an einem Knoten, ein Weg leuchtet bis zum Bildrand
  m3: {
    tone: 'lime',
    form: (
      <>
        <path className="art-second" d="M10 12h28v20H10zM18 40h12M24 32v8M12 60h16v28H12zM52 66h30v18H52zM46 88h42" />
        <path className="art-second" d="M38 36l5 7M55 57l5 9" />
        <path className="art-main" d="M28 66l13-9M57 44l31-22M76 18l12 4-3 12" />
        <circle className="art-main" cx="49" cy="50" r="9" />
      </>
    ),
  },
  // Postkarte mit Adresszeilen und Zickzack statt Text, in der Ecke ein kleiner Schlüssel
  m4: {
    tone: 'cyan',
    form: (
      <>
        <path className="art-main" d="M38 68H12a4 4 0 0 1-4-4V20a4 4 0 0 1 4-4h72a4 4 0 0 1 4 4v40" />
        <path className="art-main" d="M18 34l6-7 6 7 6-7 6 7M18 48l6-7 6 7 6-7 6 7" />
        <path className="art-second" d="M56 32h22M56 44h14" />
        <g className="art-violet">
          <circle cx="56" cy="76" r="9" />
          <path d="M65 76h23M80 76v9" />
        </g>
      </>
    ),
  },
  // Drei gestapelte Videokarten, ein Pfeil führt von der letzten zur ersten zurück
  m5: {
    tone: 'sky',
    form: (
      <>
        <path className="art-main" d="M12 8h44v21H12zM12 37.5h44v21H12zM12 67h44v21H12z" />
        <path className="art-main art-fine" d="M30 13.5l9 5-9 5zM30 43l9 5-9 5zM30 72.5l9 5-9 5z" />
        <path className="art-magenta" d="M66 78c26-4 26-56 2-60M78 10L66 18l9 11" />
      </>
    ),
  },
  // Preisschild mit einer Null, an der Schnur hängt ein kleiner Steckbrief ohne Gesicht
  m6: {
    tone: 'magenta',
    form: (
      <>
        <path className="art-main" d="M38 8h46a4 4 0 0 1 4 4v36a4 4 0 0 1-4 4H38L18 30z" />
        <ellipse className="art-main" cx="66" cy="30" rx="9" ry="12" />
        <circle className="art-main art-fine" cx="37" cy="30" r="3" />
        <path className="art-second" d="M36 34c-2 8-10 8-10 18" />
        <path className="art-second" d="M10 52h34v36H10z" />
        <circle className="art-second" cx="27" cy="64" r="5" />
        <path className="art-second" d="M18 79h18" />
      </>
    ),
  },
  m7: BOARD,
  m8: BOARD,
  // Katze sitzt auf dem Dachfirst, der Schwanz hängt zur Seite; daneben ein Funke
  m9: {
    tone: 'cyan',
    form: (
      <>
        <path className="art-second" d="M5 90l25-22h40l21 22" />
        <path className="art-second art-fine" d="M28 80h2M40 80h16M66 80h4" />
        <path className="art-main" d="M40 43c-5 7-7 15-7 25h34c0-10-2-18-7-25M67 66c16 2 23-11 14-23" />
        <path className="art-main art-plate" d="M32 6l10 9h16l10-9v20a18 17 0 0 1-36 0z" />
        <path className="art-main art-dots" d="M43 26h.01M57 26h.01" />
        <path className="art-main art-fine" d="M47.5 34l2.5 2 2.5-2" />
        <path className="art-magenta" d="M14 26l3 8 8 3-8 3-3 8-3-8-8-3 8-3z" />
      </>
    ),
  },
};

/** Signet einer Mission. Immer schmückend: Der Titel steht daneben. */
export function MissionMark({ mission, size = 72 }: { mission: MissionId; size?: MarkSize }) {
  if (!Object.hasOwn(MISSION_MARKS, mission)) return null;
  const { tone, form } = MISSION_MARKS[mission];
  return (
    <Art w={96} h={96} tone={tone} className={`${markClass(size)} mission-mark`}>
      {form}
    </Art>
  );
}

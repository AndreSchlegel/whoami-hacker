import type { PlayerAvatarId } from '../engine/types';
import type { FigureAvatar } from '../content/de/people';
import { Svg } from './AppIcon';

/**
 * Kleine Inline-SVG-Avatare (chat-presentation, design.md D19): Symbole, Tiere oder Initialen, keine Menschen, keine
 * externen Dateien. Immer `aria-hidden`, weil der Name daneben steht. Farbe über `currentColor`.
 */
export const SHAPES: Record<string, string> = {
  raute: 'M12 2 L22 12 L12 22 L2 12 Z',
  zacken: 'M2 16 L6 6 L10 16 L14 6 L18 16 L22 6 L22 20 L2 20 Z',
  pixel: 'M4 4 H11 V11 H4 Z M13 4 H20 V11 H13 Z M4 13 H11 V20 H4 Z M13 13 H20 V20 H13 Z',
  schluessel: 'M9 3 A6 6 0 1 1 8.99 3 Z M9 7 A2 2 0 1 0 9.01 7 Z M13 11 H22 V14 H20 V17 H17 V14 H13 Z',
  blitz: 'M13 2 L4 14 H11 L9 22 L20 9 H13 Z',
  welle: 'M2 12 Q6 6 10 12 T18 12 T22 10 V20 H2 Z',
  stern: 'M12 2 L14.9 8.6 L22 9.3 L16.6 14 L18.2 21 L12 17.3 L5.8 21 L7.4 14 L2 9.3 L9.1 8.6 Z',
  mond: 'M15 3 A9 9 0 1 0 21 15 A7 7 0 1 1 15 3 Z',
  blatt: 'M4 20 C4 10 10 4 20 4 C20 14 14 20 4 20 Z',
  flamme: 'M12 2 C16 7 19 10 19 15 A7 7 0 0 1 5 15 C5 11 8 9 9 6 C10 9 11 10 12 10 C12 7 12 5 12 2 Z',
  berg: 'M2 20 L9 7 L13 13 L16 9 L22 20 Z',
  wuerfel: 'M4 4 H20 V20 H4 Z M8 8 A1.5 1.5 0 1 0 8.01 8 Z M16 16 A1.5 1.5 0 1 0 16.01 16 Z M12 12 A1.5 1.5 0 1 0 12.01 12 Z',
  katze: 'M4 3 L9 7 H15 L20 3 V13 A8 8 0 0 1 4 13 Z M7.6 12 a1.4 1.4 0 1 0 2.8 0 a1.4 1.4 0 1 0 -2.8 0 Z M13.6 12 a1.4 1.4 0 1 0 2.8 0 a1.4 1.4 0 1 0 -2.8 0 Z M10.8 15.5 H13.2 L12 17.2 Z',
  fuchs: 'M3 3 L9 7 H15 L21 3 L20 13 L12 22 L4 13 Z M7 10.5 L10.5 13 H7.5 Z M17 10.5 L13.5 13 H16.5 Z M10.6 17.5 H13.4 L12 19.5 Z',
  eule: 'M4 3 L8 5 H16 L20 3 V14 A8 8 0 0 1 4 14 Z M5.5 11 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z M12.5 11 a3 3 0 1 0 6 0 a3 3 0 1 0 -6 0 Z M7.2 11 a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0 Z M14.2 11 a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0 Z M10.8 14.8 H13.2 L12 17.8 Z',
  hase: 'M7 12 C5 8 5 2 7.5 2 C10 2 10.5 7 10.5 10.2 H13.5 C13.5 7 14 2 16.5 2 C19 2 19 8 17 12 C20 15 18 22 12 22 C6 22 4 15 7 12 Z M8.3 15 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0 Z M13.3 15 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0 Z M10.8 17.5 H13.2 L12 19.2 Z',
  fisch: 'M2 12 C5 6 12 5 16 10 L22 6 V18 L16 14 C12 19 5 18 2 12 Z M5.7 11 a1.3 1.3 0 1 0 2.6 0 a1.3 1.3 0 1 0 -2.6 0 Z',
  pfote: 'M12 12 C15 12 18 15.5 18 18 C18 20.5 16 21 14.5 20.5 C13 20 11 20 9.5 20.5 C8 21 6 20.5 6 18 C6 15.5 9 12 12 12 Z M2.3 11 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0 Z M6.6 6 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 Z M12.6 6 a2.4 2.4 0 1 0 4.8 0 a2.4 2.4 0 1 0 -4.8 0 Z M17.3 11 a2.2 2.2 0 1 0 4.4 0 a2.2 2.2 0 1 0 -4.4 0 Z',
  geist: 'M4 22 V11 A8 8 0 0 1 20 11 V22 L17.3 19.5 L14.7 22 L12 19.5 L9.3 22 L6.7 19.5 Z M7.3 11 a1.7 1.7 0 1 0 3.4 0 a1.7 1.7 0 1 0 -3.4 0 Z M13.3 11 a1.7 1.7 0 1 0 3.4 0 a1.7 1.7 0 1 0 -3.4 0 Z',
  roboter: 'M11 2 H13 V6 H20 V20 H4 V6 H11 Z M7 10 H10 V13 H7 Z M14 10 H17 V13 H14 Z M8 15.8 H16 V17.5 H8 Z M1 11 H2.8 V16 H1 Z M21.2 11 H23 V16 H21.2 Z',
  rakete: 'M12 1.5 C16 5 17 9 17 13 L20 18.5 H4 L7 13 C7 9 8 5 12 1.5 Z M10 9.5 a2 2 0 1 0 4 0 a2 2 0 1 0 -4 0 Z M9.5 20 H14.5 L12 23 Z',
  planet: 'M5.5 12 a6.5 6.5 0 1 0 13.0 0 a6.5 6.5 0 1 0 -13.0 0 Z M1.19 15.93 A11.5 4 -20 1 0 22.81 8.07 A11.5 4 -20 1 0 1.19 15.93 Z M3.54 15.08 A9 2.2 -20 1 0 20.46 8.92 A9 2.2 -20 1 0 3.54 15.08 Z',
  controller: 'M7 6 H17 C21 6 23 12 22.5 16 C22 19.5 18.5 19.5 16.5 16 H7.5 C5.5 19.5 2 19.5 1.5 16 C1 12 3 6 7 6 Z M7 8.5 H8.5 V10 H10 V11.5 H8.5 V13 H7 V11.5 H5.5 V10 H7 Z M14.0 12 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0 Z M16.3 9.5 a1.2 1.2 0 1 0 2.4 0 a1.2 1.2 0 1 0 -2.4 0 Z',
  kopfhoerer: 'M2 14 A10 10 0 0 1 22 14 V19 A2 2 0 0 1 20 21 H17 V13 H19.4 A7.5 7.5 0 0 0 4.6 13 H7 V21 H4 A2 2 0 0 1 2 19 Z',
  herz: 'M12 21 C5 15.5 2 12 2 8 A5 5 0 0 1 12 6.5 A5 5 0 0 1 22 8 C22 12 19 15.5 12 21 Z',
  pilz: 'M2 12 C2 6 6.5 2.5 12 2.5 C17.5 2.5 22 6 22 12 Z M6.4 8 a1.6 1.6 0 1 0 3.2 0 a1.6 1.6 0 1 0 -3.2 0 Z M13.1 6.5 a1.4 1.4 0 1 0 2.8 0 a1.4 1.4 0 1 0 -2.8 0 Z M16.5 9.8 a1 1 0 1 0 2 0 a1 1 0 1 0 -2 0 Z M8.5 13.5 H15.5 L16.5 21 H7.5 Z',
  kaktus: 'M10 21 V16 H8 A4 4 0 0 1 4 12 V8 H6.5 V12 A1.5 1.5 0 0 0 8 13.5 H10 V4.5 A2 2 0 0 1 14 4.5 V11.5 H16 A1.5 1.5 0 0 0 17.5 10 V7 H20 V10 A4 4 0 0 1 16 14 H14 V21 Z',
};

export function Avatar({ avatar, initial, colorVar }: { avatar: FigureAvatar | PlayerAvatarId; initial?: string; colorVar: string }) {
  const letters = typeof avatar === 'object' ? avatar.initials : avatar === 'initial' ? (initial ?? '?').slice(0, 1).toUpperCase() : null;
  return (
    <Svg className="avatar" style={{ color: `var(${colorVar})` }}>
      {letters !== null ? (
        <>
          <circle cx="12" cy="12" r="11" fill="none" stroke="currentColor" strokeWidth="2" />
          <text x="12" y="16.5" textAnchor="middle" fontSize="12" fontWeight="700" fill="currentColor">
            {letters}
          </text>
        </>
      ) : (
        <path d={SHAPES[avatar as string]} fill="currentColor" fillRule="evenodd" />
      )}
    </Svg>
  );
}

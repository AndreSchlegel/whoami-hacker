import type { PlayerAvatarId } from '../engine/types';
import type { FigureAvatar } from '../content/de/people';

/**
 * Kleine Inline-SVG-Avatare (chat-presentation, design.md D19): Symbole oder Initialen, keine Gesichter, keine
 * externen Dateien. Immer `aria-hidden`, weil der Name daneben steht. Farbe über `currentColor`.
 */
const SHAPES: Record<string, string> = {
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
};

export function Avatar({ avatar, initial, colorVar }: { avatar: FigureAvatar | PlayerAvatarId; initial?: string; colorVar: string }) {
  const letters = typeof avatar === 'object' ? avatar.initials : avatar === 'initial' ? (initial ?? '?').slice(0, 1).toUpperCase() : null;
  return (
    <svg className="avatar" viewBox="0 0 24 24" width="24" height="24" aria-hidden="true" focusable="false" style={{ color: `var(${colorVar})` }}>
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
    </svg>
  );
}

import type { BoardPicture } from '../../content/de/videos';
import { STAGE_H, STAGE_W } from './TerminalScene';

/**
 * Bildart „Text-Tafel“ (Task 2.4): ruhige Tafel für Konzept-Szenen und „Wo der Vergleich hinkt“. Die Überschrift steht
 * sofort da, die übrigen Zeilen kommen in der ersten Hälfte der Szene ruhig dazu (nur Deckkraft). `progress = 1` zeigt
 * alles. Optional ein kleines Symbol links (Eis für die Eisdiele).
 */
export function BoardScene({ picture, progress }: { picture: BoardPicture; progress: number }) {
  const n = picture.lines.length;
  const icon = picture.icon === 'eis';
  const cx = icon ? 240 : STAGE_W / 2;
  const top = STAGE_H / 2 - ((n - 1) * 28) / 2;
  return (
    <g className="video-board">
      <rect className="video-board-bg" x="4" y="4" width={STAGE_W - 8} height={STAGE_H - 8} rx="10" />
      {icon && (
        <g className="video-icon" transform="translate(70 112)">
          <polygon className="video-icon-cone" points="-22,0 22,0 0,62" />
          <circle className="video-icon-scoop" cx="0" cy="-16" r="24" />
        </g>
      )}
      {picture.lines.map((l, i) => (
        <text
          key={i}
          className={i === 0 ? 'video-board-title' : 'video-board-line'}
          x={cx}
          y={top + i * 28}
          textAnchor="middle"
          fontSize={i === 0 ? 19 : 16}
          opacity={i === 0 || progress >= (i / n) * 0.5 ? 1 : 0}
        >
          {l}
        </text>
      ))}
    </g>
  );
}

import type { BookPicture } from '../../content/de/videos';
import { STAGE_H, STAGE_W } from './stage';

/**
 * Bildart „Telefonbuch“ (Task 5.1): eine Liste aus Namen und Adressen wie die Kontakte im Handy. Mit `lookup` wird ein
 * Name nachgeschlagen: Die Frage steht oben, eine ruhige Markierung geht Zeile für Zeile bis zum passenden Eintrag,
 * dann erscheint die Adresse als Antwort. Ohne `lookup` kommen die Einträge nacheinander dazu (nur Deckkraft).
 *
 * Reine Funktion von `progress` (0…1), ohne CSS-Animation; `progress = 1` ist das Endbild.
 */

const FONT = 13;
const ROW_H = 26;
const SCAN_START = 0.2;
const SCAN_END = 0.65;
const ANSWER_AT = 0.72;

export function BookScene({ picture, progress }: { picture: BookPicture; progress: number }) {
  const p = progress >= 1 ? 1 : Math.max(0, progress);
  const n = picture.entries.length;
  const match = picture.lookup ? picture.entries.findIndex((e) => e.name === picture.lookup) : -1;
  const top = picture.lookup ? 92 : 72;

  // Welche Zeile gerade geprüft wird (vor dem Treffer) und ob der Treffer feststeht.
  const hit = picture.lookup !== undefined && match >= 0 && p >= SCAN_END;
  // Ohne Treffer geht die Suche durch alle Zeilen (kommt in den Videos nicht vor: kein falscher Eintrag, D5).
  const last = match >= 0 ? match : n - 1;
  const scan = picture.lookup !== undefined && !hit && p >= SCAN_START ? Math.min(last, Math.floor(((p - SCAN_START) / (SCAN_END - SCAN_START)) * (last + 1))) : -1;
  const answer = hit && p >= ANSWER_AT ? picture.entries[match] : null;
  const shown = (i: number) => picture.lookup !== undefined || p >= ((i + 1) / n) * 0.5;

  return (
    <g className="video-book">
      <rect className="video-board-bg" x="4" y="4" width={STAGE_W - 8} height={STAGE_H - 8} rx="10" />
      <rect className="video-book-cover" x="36" y="14" width={STAGE_W - 72} height={STAGE_H - 28} rx="8" />
      <text className="video-book-title" x="56" y="40" fontSize={FONT + 2}>
        {picture.title}
      </text>
      {picture.lookup && (
        <g className="video-book-query">
          <rect x="52" y="50" width={STAGE_W - 104} height="22" rx="11" />
          <text x="66" y="66" fontSize={FONT}>
            {`${picture.lookup} ?`}
          </text>
        </g>
      )}
      {picture.entries.map((e, i) => {
        const y = top + i * ROW_H;
        const state = hit && i === match ? 'is-hit' : i === scan ? 'is-scan' : '';
        return (
          <g key={e.name} opacity={shown(i) ? 1 : 0}>
            <rect className={`video-book-row ${state}`} data-name={e.name} x="48" y={y - 17} width={STAGE_W - 96} height="23" rx="3" />
            <text className="video-book-name" x="60" y={y} fontSize={FONT}>
              {e.name}
            </text>
            <text className="video-book-address" x={STAGE_W - 60} y={y} fontSize={FONT} textAnchor="end">
              {e.address}
            </text>
          </g>
        );
      })}
      {answer && (
        <text className="video-book-answer" x={STAGE_W / 2} y={top + n * ROW_H + 8} fontSize={FONT + 1} textAnchor="middle">
          {`Antwort: ${answer.address}`}
        </text>
      )}
    </g>
  );
}

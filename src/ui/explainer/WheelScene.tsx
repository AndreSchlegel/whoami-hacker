import { caesarText, wheelKeyLabel, wheelMapLabel, type WheelPicture } from '../../content/de/videos';
import { STAGE_H, STAGE_W } from './stage';

/**
 * Bildart „Geheimschrift“ (Task 7.1), zwei Ansichten:
 * - `karte`: Postkarte mit lesbarer Adresse rechts; links wird der Text Buchstabe für Buchstabe zur Geheimschrift.
 * - `scheibe`: Caesar-Scheibe aus zwei Ringen. Innen steht das Alphabet fest, der äußere Ring dreht sich um `shift`
 *   Stellen, bis über A der neue Buchstabe steht. Danach wird der Text daneben verschlüsselt. Mit `showKey` ist die
 *   Scheibe schon gedreht und die Verschiebung steht als Schlüssel daneben.
 *
 * Reine Funktion von `progress` (0…1): Positionen und Text sind Attribute, keine CSS-Animation; `progress = 1` ist
 * das Endbild. Die Buchstaben bleiben beim Drehen aufrecht, damit sie lesbar sind.
 */

const ALPHABET = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
const clamp = (x: number) => Math.min(1, Math.max(0, x));

const CX = 118;
const CY = 113;
const R_OUTER = 100;
const R_SPLIT = 72;
const R_HUB = 46;
const R_OUTER_TEXT = 86;
const R_INNER_TEXT = 59;
const TURN_END = 0.4;
const WRITE_START = 0.5;
const WRITE_END = 0.9;
const COL_X = 316;

/** Punkt auf einem Kreis um die Scheibenmitte; `pos` in Buchstabenschritten, 0 ist oben, im Uhrzeigersinn. */
function onRing(r: number, pos: number) {
  const a = (pos / 26) * 2 * Math.PI;
  return { x: CX + r * Math.sin(a), y: CY - r * Math.cos(a) };
}

function Ring({ className, r, offset, size }: { className: string; r: number; offset: number; size: number }) {
  return (
    <g className={className}>
      {[...ALPHABET].map((c, i) => {
        const pt = onRing(r, i - offset);
        return (
          <text key={c} x={pt.x.toFixed(1)} y={(pt.y + size * 0.36).toFixed(1)} fontSize={size} textAnchor="middle">
            {c}
          </text>
        );
      })}
    </g>
  );
}

function Scheibe({ picture, p }: { picture: WheelPicture; p: number }) {
  const turn = picture.showKey ? 1 : clamp(p / TURN_END);
  const plain = picture.text;
  const cipher = caesarText(plain, picture.shift);
  const written = picture.showKey ? cipher.length : Math.round(clamp((p - WRITE_START) / (WRITE_END - WRITE_START)) * cipher.length);
  return (
    <>
      <circle className="video-wheel-disc" cx={CX} cy={CY} r={R_OUTER} />
      <circle className="video-wheel-split" cx={CX} cy={CY} r={R_SPLIT} />
      <circle className="video-wheel-hub" cx={CX} cy={CY} r={R_HUB} />
      <rect className="video-wheel-pointer" x={CX - 12} y={CY - R_OUTER - 2} width="24" height={R_OUTER - R_HUB + 4} rx="5" />
      <Ring className="video-wheel-outer" r={R_OUTER_TEXT} offset={picture.shift * turn} size={15} />
      <Ring className="video-wheel-inner" r={R_INNER_TEXT} offset={0} size={12} />
      {picture.showKey && (
        <text className="video-wheel-key" x={COL_X} y="48" fontSize="16" textAnchor="middle">
          {wheelKeyLabel(picture.shift)}
        </text>
      )}
      <text className="video-wheel-map" x={COL_X} y="84" fontSize="14" textAnchor="middle" opacity={turn >= 1 ? 1 : 0}>
        {wheelMapLabel(picture.shift)}
      </text>
      <text className="video-wheel-plain" x={COL_X} y="128" fontSize="17" textAnchor="middle">
        {plain}
      </text>
      <path className="video-wheel-arrow" d={`M${COL_X} 140 V158 M${COL_X - 6} 152 L${COL_X} 158 L${COL_X + 6} 152`} />
      <text className="video-wheel-cipher" x={COL_X} y="184" fontSize="17" textAnchor="middle">
        {cipher.slice(0, written)}
      </text>
    </>
  );
}

function Karte({ picture, p }: { picture: WheelPicture; p: number }) {
  const plain = picture.text;
  const cipher = caesarText(plain, picture.shift);
  const k = Math.round(clamp((p - 0.15) / 0.6) * plain.length);
  return (
    <>
      <rect className="video-wheel-card" x="40" y="30" width="320" height="165" rx="6" />
      <line className="video-wheel-divider" x1="210" y1="50" x2="210" y2="175" />
      <rect className="video-wheel-stamp" x="316" y="42" width="30" height="36" rx="2" />
      <text className="video-wheel-message" x="125" y="118" fontSize="18" textAnchor="middle">
        <tspan className="video-wheel-done">{cipher.slice(0, k)}</tspan>
        <tspan className="video-wheel-open">{plain.slice(k)}</tspan>
      </text>
      <line className="video-wheel-rule" x1="62" y1="140" x2="188" y2="140" />
      <line className="video-wheel-rule" x1="62" y1="162" x2="188" y2="162" />
      {(picture.address ?? []).map((line, i) => (
        <text key={line} className="video-wheel-address" x="222" y={112 + i * 22} fontSize="12">
          {line}
        </text>
      ))}
    </>
  );
}

export function WheelScene({ picture, progress }: { picture: WheelPicture; progress: number }) {
  const p = progress >= 1 ? 1 : Math.max(0, progress);
  return (
    <g className="video-wheel-scene">
      <rect className="video-board-bg" x="4" y="4" width={STAGE_W - 8} height={STAGE_H - 8} rx="10" />
      {picture.view === 'karte' ? <Karte picture={picture} p={p} /> : <Scheibe picture={picture} p={p} />}
    </g>
  );
}

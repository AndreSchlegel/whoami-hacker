import type { TerminalLine, TerminalPicture } from '../../content/de/videos';

/**
 * Bildart „Terminal“ (Task 2.4): Ein namenloser Cursor tippt Zeichen für Zeichen, Tab ergänzt, Pfeil hoch holt zurück,
 * nach Enter steht die Ausgabe da. Reine Funktion von `progress` (0…1); `progress = 1` ist das Endbild (auch das Bild
 * der Bildfolge). Der Prompt ist nur der Ordner („~$“, „~/Schule$“), ohne Namen und ohne Avatar (F5).
 */

export const STAGE_W = 400;
export const STAGE_H = 225;
const prompt = (cwd = '~') => `${cwd}$ `;
const FONT = 13;
const CHAR_W = FONT * 0.6;
const LINE_H = 19;
const X0 = 14;
const Y0 = 24;
const MAX_ROWS = Math.floor((STAGE_H - Y0) / LINE_H) + 1;
/** Bis hierhin wird getippt; danach steht das Ergebnis zum Lesen still. */
const TYPE_END = 0.7;

/** Takt in Einheiten: ein Zeichen, kurze Pausen vor Tab, Enter und der nächsten Zeile. */
const U_RECALL = 2;
const U_TAB = 3;
const U_ENTER = 3;
const U_GAP = 2;

const lineUnits = (l: TerminalLine) => (l.recall ? U_RECALL : (l.input ?? '').length) + (l.complete ? U_TAB : 0) + U_ENTER + U_GAP;

interface LineView {
  typed: string;
  key?: 'Tab' | '↑';
  entered: boolean;
}

/** Was nach `progress` von den Zeilen zu sehen ist. */
export function terminalView(lines: readonly TerminalLine[], progress: number): LineView[] {
  const total = lines.reduce((s, l) => s + lineUnits(l), 0);
  let left = progress >= 1 ? total : Math.floor((Math.max(0, progress) / TYPE_END) * total);
  const out: LineView[] = [];
  for (const l of lines) {
    const input = l.input ?? '';
    const v: LineView = { typed: '', entered: false };
    out.push(v);
    if (l.recall) {
      if (left < U_RECALL) return out;
      left -= U_RECALL;
      v.typed = input;
      v.key = '↑';
    } else {
      const n = Math.min(left, input.length);
      v.typed = input.slice(0, n);
      left -= n;
      if (n < input.length) return out;
    }
    if (l.complete) {
      if (left < U_TAB) return out;
      left -= U_TAB;
      v.typed += l.complete;
      v.key = 'Tab';
    }
    if (left < U_ENTER) return out;
    left -= U_ENTER;
    v.entered = true;
    left -= Math.min(left, U_GAP);
  }
  return out;
}

type Row = { text: string; prompt?: string; key?: string; cursor?: boolean };

export function TerminalScene({ picture, progress }: { picture: TerminalPicture; progress: number }) {
  const view = terminalView(picture.lines, progress);
  const rows: Row[] = [];
  view.forEach((v, i) => {
    rows.push({ text: v.typed, prompt: prompt(picture.lines[i].cwd), key: v.key, cursor: !v.entered });
    if (v.entered) for (const o of picture.lines[i].output ?? []) rows.push({ text: o });
  });
  // Alles eingegeben: neuer leerer Prompt mit Cursor (im Ordner der letzten Zeile).
  if (view.length === 0 || view.every((v) => v.entered)) rows.push({ text: '', prompt: prompt(picture.lines.at(-1)?.cwd), cursor: true });
  const shown = rows.slice(-MAX_ROWS);

  return (
    <g className="video-term">
      <rect className="video-term-bg" x="4" y="4" width={STAGE_W - 8} height={STAGE_H - 8} rx="6" />
      {shown.map((r, i) => {
        const y = Y0 + i * LINE_H;
        const end = X0 + ((r.prompt?.length ?? 0) + r.text.length) * CHAR_W;
        return (
          <g key={i}>
            <text className={r.prompt ? 'video-term-input' : 'video-term-output'} x={X0} y={y} fontSize={FONT}>
              {r.prompt ?? ''}
              {r.text}
            </text>
            {r.cursor && <rect className="video-cursor" x={end + 1} y={y - FONT + 2} width={CHAR_W} height={FONT} />}
            {r.key && (
              <g className="video-key">
                <rect x={end + CHAR_W * 2} y={y - FONT} width={r.key.length * CHAR_W + 10} height={FONT + 4} rx="3" />
                <text x={end + CHAR_W * 2 + 5} y={y} fontSize={FONT - 1}>
                  {r.key}
                </text>
              </g>
            )}
          </g>
        );
      })}
    </g>
  );
}

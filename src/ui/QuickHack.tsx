import { useRef, useState, type KeyboardEvent, type MouseEvent } from 'react';
import type { MissionDef } from '../engine/types';
import { MAUER, RULE_LIMITS, STANDARD } from '../logic/arcade/levels';
import type { GameRun } from '../logic/arcade/types';
import { ui } from '../logic/text';
import { ArcadeGame } from './arcade/lazy';
import { focusableIn } from './focus';
import { PathCards } from './PathCards';

const { min, max } = RULE_LIMITS.sprungkraft;
/** So viele Züge ohne Erfolg, dann kommt der Hinweis auch, wenn die Katze nie an der Mauer stand. */
const PATIENCE = 12;

/**
 * Schnellstart „Hack in 60 Sekunden“: eine Mauer, eine Zahl. Alles hier ist Anzeigezustand; der Spielstand wird weder
 * gelesen noch geändert. Es schreibt keine Figur, und niemand fragt nach einem Namen.
 */
export function QuickHack({ solved = false, onSolved, onMission, onWorkshop, onBack }: {
  /** Schon einmal am Ausgang gewesen (Rückkehr aus einem Einstieg): Die Einstiege stehen gleich da. */
  solved?: boolean;
  onSolved?: () => void;
  onMission: (m: MissionDef) => void;
  onWorkshop: () => void;
  onBack: () => void;
}) {
  const [jump, setJump] = useState(STANDARD.sprungkraft);
  const [stuck, setStuck] = useState(false);
  const [won, setWon] = useState(solved);
  const [sign, setSign] = useState(false);
  // Eine neue Zahl nach dem Ausgang beginnt gleich eine neue Runde: Sonst täte sie sichtbar nichts.
  const [round, setRound] = useState({ n: 0, over: false, focus: true });
  const field = useRef<HTMLDivElement>(null);

  const onStep = (run: GameRun) => {
    if ((run.events.includes('wand') && run.facing === 1) || run.moves.length >= PATIENCE) setStuck(true);
    if (run.sign) setSign(true);
    // „Nochmal“ im Feld hat schon eine neue Runde begonnen.
    if (!run.done && round.over) setRound({ ...round, over: false });
  };
  const focusGame = () => {
    if (field.current) focusableIn(field.current)[0]?.focus({ preventScroll: true });
  };
  const change = (by: number) => (e: MouseEvent) => {
    setJump((n) => Math.min(max, Math.max(min, n + by)));
    // Mit der Maus geklickt: Die Pfeiltasten sollen gleich wieder die Katze steuern. Per Tastatur bleibt der Fokus am Knopf.
    const byMouse = e.detail > 0;
    if (round.over) setRound({ n: round.n + 1, over: false, focus: byMouse });
    else if (byMouse) focusGame();
  };
  // Pfeiltaste, solange der Fokus noch auf − oder + liegt: zurück ins Spiel.
  const onDialKey = (e: KeyboardEvent) => {
    if (!e.key.startsWith('Arrow')) return;
    e.preventDefault();
    focusGame();
  };

  const line = sign ? 'quick.sign' : won ? (jump === max ? 'quick.look' : 'quick.nine') : jump > STANDARD.sprungkraft ? 'quick.jump' : stuck ? 'quick.stuck' : 'quick.go';
  return (
    <section className="setup quick">
      <div className="quick-top">
        <h1>{ui('quick.start')}</h1>
        <button type="button" className="btn" onClick={onBack}>
          {ui('common.back')}
        </button>
      </div>
      <div className="quick-body">
        <div className="quick-field" ref={field}>
          <ArcadeGame
            level={MAUER}
            rules={{ ...STANDARD, sprungkraft: jump }}
            key={round.n}
            autoFocus={round.focus}
            onStep={onStep}
            onDone={() => {
              setWon(true);
              setRound((old) => ({ ...old, over: true }));
              onSolved?.();
            }}
          />
        </div>
        <div className="quick-side">
          <p className={`quick-line ${sign ? 'quick-line--sign' : ''}`} role="status">
            {ui(line)}
            {line === 'quick.go' && (
              <kbd role="img" aria-label={ui('quick.go.keys')}>
                →
              </kbd>
            )}
          </p>
          <div className={`quick-dial ${line === 'quick.stuck' || line === 'quick.nine' ? 'quick-dial--now' : ''}`} role="group" aria-label="sprungkraft" onKeyDown={onDialKey}>
            <button type="button" className="btn" aria-label={ui('quick.less')} aria-disabled={jump === min} onClick={change(-1)}>
              −
            </button>
            <output className="mono">
              sprungkraft = <strong>{jump}</strong>
            </output>
            <button type="button" className="btn" aria-label={ui('quick.more')} aria-disabled={jump === max} onClick={change(1)}>
              +
            </button>
          </div>
          {(won || sign) && (
            <>
              <p className="quick-done">{ui('quick.done')}</p>
              <PathCards title={ui('paths.next')} onMission={onMission} onWorkshop={onWorkshop} />
            </>
          )}
        </div>
      </div>
    </section>
  );
}

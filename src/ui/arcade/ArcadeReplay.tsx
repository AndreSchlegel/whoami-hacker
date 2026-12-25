import { useEffect, useId, useRef, useState } from 'react';
import { replay, start, step } from '../../logic/arcade/core';
import { sparksText } from '../../logic/arcade/describe';
import { ui } from '../../logic/text';
import { Board } from './Board';
import type { ArcadeReplayProps } from './props';
import { useGlide } from './useGlide';
import { advance, firstView, newRound } from './view';

const REPLAY_MS = 150;

/** Eine Zugfolge läuft einmal ab. Ohne Effekte steht sofort das Ende da. */
export function ArcadeReplay({ level, rules, moves, label, ghost = false, onEnd }: ArcadeReplayProps) {
  const glide = useGlide();
  const labelId = useId();
  const latest = useRef({ level, rules, moves, onEnd });
  latest.current = { level, rules, moves, onEnd };
  const [view, setView] = useState(() => firstView(level, glide ? start(level, rules) : replay(level, rules, moves)));
  const [ended, setEnded] = useState(!glide);
  // Inhalt statt Identität: Ein neues, gleiches Feld aus der Elternseite startet nichts neu.
  const key = JSON.stringify([level.id, rules, moves]);

  useEffect(() => {
    const now = latest.current;
    const last = replay(now.level, now.rules, now.moves);
    let run = start(now.level, now.rules);
    let timer: ReturnType<typeof setTimeout>;
    const end = () => {
      setEnded(true);
      latest.current.onEnd?.(last);
    };
    setEnded(!glide);
    setView((v) => newRound(v, now.level, glide ? run : last));
    const next = () => {
      const i = run.moves.length;
      if (run.done || i >= now.moves.length) return end();
      const after = step(now.level, run, now.moves[i]);
      if (after === run) return end();
      run = after;
      setView((v) => advance(v, after));
      timer = setTimeout(next, REPLAY_MS);
    };
    // Auch das sofortige Ende kommt über die Uhr: So meldet es sich im StrictMode nur einmal.
    timer = setTimeout(glide ? next : end, glide ? REPLAY_MS * 2 : 0);
    return () => clearTimeout(timer);
  }, [key, glide]);

  const { run } = view;
  return (
    <figure className={`dk dk-replay dk-${level.id}`} aria-labelledby={labelId}>
      <figcaption id={labelId}>{label}</figcaption>
      <div className="dk-stage">
        <Board view={view} glide={glide} ghost={ghost} />
      </div>
      <p role="status" className={`dk-result ${ended && run.done ? 'ok' : ''}`}>
        {ended && (
          <>
            <span className="sr-only">{label}: </span>
            <span>{ui(run.done ? 'arcade.replay.ja' : 'arcade.replay.nein', { funken: sparksText(run.taken.length) })}</span>
          </>
        )}
      </p>
    </figure>
  );
}

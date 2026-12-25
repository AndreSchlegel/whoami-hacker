import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { MAX_MOVES, solid, sparksOf, start, step, withRules } from '../../logic/arcade/core';
import { doneText, hitText, look, sparksText, tell } from '../../logic/arcade/describe';
import type { Move, StepEvent } from '../../logic/arcade/types';
import { ui } from '../../logic/text';
import { Board, SparkIcon } from './Board';
import type { ArcadeGameProps } from './props';
import { createSteering, type Steering } from './steering';
import { useGlide } from './useGlide';
import { advance, firstView, newRound, type BoardView } from './view';

const DEMO_MS = 170;
const DEMO_CALM_MS = 300;
/** Verschnaufpause nach einem Drohnentreffer: Man sieht, dass die Katze am Start steht, bevor sie weiterläuft. */
const HIT_REST_MS = 500;

const KEYS: Record<string, Move> = {
  arrowleft: 'links',
  a: 'links',
  arrowright: 'rechts',
  d: 'rechts',
  arrowup: 'springen',
  w: 'springen',
  ' ': 'springen',
  arrowdown: 'warten',
  s: 'warten',
};

/** Sichtbarer Hinweis unter dem Feld; verschwindet nach ein paar Zügen von selbst. */
type Note = { text: string; until: number; look?: boolean };

export function ArcadeGame({ level, rules, card = null, demo, onStep, onDone, onRestart, autoFocus = false }: ArcadeGameProps) {
  const glide = useGlide();
  const keysId = useId();
  const field = useRef<HTMLDivElement>(null);
  const [view, setView] = useState<BoardView>(() => firstView(level, start(level, rules)));
  const [showing, setShowing] = useState(false);
  const [inside, setInside] = useState(false);
  const [note, setNote] = useState<Note | null>(null);
  const [said, setSaid] = useState('');

  // Uhr und Tasten arbeiten außerhalb des Zeichnens: Sie lesen immer den neuesten Stand.
  const latest = useRef({ level, rules, card, demo, onStep, onDone, onRestart, glide });
  latest.current = { level, rules, card, demo, onStep, onDone, onRestart, glide };
  const run = useRef(view.run);
  const unsaid = useRef<StepEvent[] | null>(null);
  const demoAt = useRef<number | null>(null);

  const stopDemo = useCallback(() => {
    demoAt.current = null;
    setShowing(false);
  }, []);

  /** Ansage erst, wenn nichts mehr gehalten wird und nichts vorgespielt wird. */
  const speak = useCallback(() => {
    if (!unsaid.current || demoAt.current !== null) return;
    setSaid(tell(latest.current.level, run.current, unsaid.current));
    unsaid.current = null;
  }, []);

  const steering = useRef<Steering>(null);
  const play = useCallback(
    (move: Move) => {
      const now = latest.current;
      const next = step(now.level, run.current, move, now.card);
      // Nach dem Ausgang und bei MAX_MOVES ändert der Kern nichts mehr: `onDone` kommt so genau einmal je Runde.
      if (next === run.current) return;
      run.current = next;
      unsaid.current = [...(unsaid.current ?? []), ...next.events];
      setView((v) => advance(v, next, now.card));
      if (next.events.includes('drohne')) {
        setNote({ text: hitText(next), until: next.moves.length + 14 });
        steering.current?.rest(HIT_REST_MS);
      } else if (next.events.includes('schild')) setNote({ text: ui('arcade.sagt.schild'), until: next.moves.length + 14 });
      now.onStep?.(next);
      if (next.done || next.moves.length >= MAX_MOVES) {
        stopDemo();
        steering.current?.clear();
        speak();
      }
      if (next.done) now.onDone?.(next);
    },
    [speak, stopDemo],
  );

  steering.current ??= createSteering({
    play,
    grounded: () => solid(latest.current.level, run.current.x, run.current.y - 1),
    calm: () => !latest.current.glide,
    idle: speak,
  });
  const steer = steering.current;

  const restart = useCallback(
    (say = true) => {
      stopDemo();
      unsaid.current = null;
      steering.current?.clear();
      const fresh = start(latest.current.level, latest.current.rules);
      run.current = fresh;
      setView((v) => newRound(v, latest.current.level, fresh));
      setNote(null);
      latest.current.onRestart?.();
      setSaid(say ? ui('arcade.sagt.neu') : '');
    },
    [stopDemo],
  );

  // Regler wirken sofort. Verglichen werden Werte: Was eine Karte geändert hat, bleibt sonst stehen.
  const { sprungkraft, schwerkraft, drohnen, drohnentempo } = rules;
  useLayoutEffect(() => {
    const next = withRules(run.current, { sprungkraft, schwerkraft, drohnen, drohnentempo });
    run.current = next;
    setView((v) => ({ ...v, run: next }));
  }, [sprungkraft, schwerkraft, drohnen, drohnentempo]);

  const roundKey = `${level.id}|${demo?.join() ?? ''}`;
  const shownKey = useRef(roundKey);
  useLayoutEffect(() => {
    if (shownKey.current === roundKey) return;
    shownKey.current = roundKey;
    restart(false);
  }, [roundKey, restart]);

  useEffect(() => {
    if (!autoFocus) return;
    // Nachgeladen kann das Feld erst erscheinen, wenn längst ein anderes Fenster vorn ist: Dort bleibt der Fokus.
    const own = field.current?.closest('.window, .quick');
    const active = document.activeElement;
    const busy = own?.matches('.quick') ? active?.closest('button') : active !== document.body && !own?.contains(active);
    if (own && active && busy) return;
    field.current?.focus({ preventScroll: true });
    // Nur beim Erscheinen: Später gehört der Fokus den Spieler:innen.
    // eslint-disable-next-line
  }, []);

  // Verborgener Tab oder anderes Fenster: Loslassen kommt dort nicht mehr an, also sofort anhalten.
  useEffect(() => {
    const stop = () => steer.clear();
    const hidden = () => document.hidden && stop();
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', hidden);
    return () => {
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', hidden);
      stop();
    };
  }, [steer]);

  useEffect(() => {
    if (!showing) return;
    const id = setInterval(
      () => {
        if (document.hidden || demoAt.current === null) return;
        const move = latest.current.demo?.[demoAt.current];
        if (move) {
          demoAt.current++;
          play(move);
        } else {
          stopDemo();
          speak();
        }
      },
      glide ? DEMO_MS : DEMO_CALM_MS,
    );
    return () => clearInterval(id);
  }, [showing, glide, play, speak, stopDemo]);

  const haltDemo = () => {
    if (demoAt.current === null) return;
    stopDemo();
    unsaid.current = null;
    setSaid(ui('arcade.vorspielen.halt'));
  };

  const toggleDemo = () => {
    if (demoAt.current !== null) return haltDemo();
    restart(false);
    demoAt.current = 0;
    setShowing(true);
    setSaid(ui('arcade.vorspielen.los'));
  };

  const lookAround = () => {
    haltDemo();
    const text = look(level, run.current);
    setNote({ text, until: run.current.moves.length, look: true });
    // Ausdrücklich gefragt: Auch derselbe Text wird noch einmal vorgelesen.
    setSaid((old) => (old === text ? `${text}\u00a0` : text));
  };

  const again = () => {
    restart();
    field.current?.focus({ preventScroll: true });
  };

  const onKeyDown = (e: KeyboardEvent) => {
    // Tastenkürzel gehören dem Browser und dem Spiel drumherum. Auf dem Mac fehlt danach oft das Loslassen.
    if (e.ctrlKey || e.metaKey || e.altKey) return steer.clear();
    const key = e.key.toLowerCase();
    const move = KEYS[key];
    if (!move && key !== 'r') return;
    e.preventDefault();
    if (e.repeat) return;
    if (!move) return restart();
    haltDemo();
    steer.press(e.code || key, move);
  };

  const hold = (move: Move, label: string, icon: string) => (
    <HoldButton
      label={label}
      icon={icon}
      off={view.run.done}
      onPress={(source) => {
        haltDemo();
        steer.press(source, move);
      }}
      onRelease={steer.release}
      onTap={() => {
        haltDemo();
        steer.tap(move);
      }}
      onPointer={() => field.current?.focus({ preventScroll: true })}
    />
  );

  const now = view.run;
  const long = !now.done && now.moves.length >= MAX_MOVES;
  const hint = now.done || showing ? null : !inside ? (now.moves.length ? 'arcade.weiter' : 'arcade.klick') : now.moves.length ? null : 'arcade.start';
  const fresh = note && now.moves.length <= note.until ? note : null;
  const short = long ? ui('arcade.lang') : fresh && !fresh.look && !now.done ? fresh.text : '';

  return (
    <div
      className={`dk dk-${level.id}`}
      onFocus={() => setInside(true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && setInside(false)}
    >
      <div className="dk-stage">
        <div
          ref={field}
          className="dk-field"
          role="application"
          tabIndex={0}
          aria-label={ui('arcade.feld')}
          aria-describedby={keysId}
          onKeyDown={onKeyDown}
          onKeyUp={(e) => steer.release(e.code || e.key.toLowerCase())}
          onBlur={() => steer.clear()}
        >
          <Board view={view} glide={glide} />
        </div>
        {hint && (
          <p className="dk-hint" aria-hidden="true">
            {ui(hint)}
          </p>
        )}
        {now.done && (
          <div className="dk-end">
            <p className="dk-end-title">{ui('arcade.geschafft')}</p>
            {sparksOf(level) > 0 && (
              <p className="dk-end-sparks">
                {now.taken.map((id) => (
                  <SparkIcon key={id} />
                ))}
                <span>{now.taken.length ? sparksText(now.taken.length) : ui('arcade.ohneFunken')}</span>
              </p>
            )}
            <button type="button" className="btn" onClick={again}>
              {ui('arcade.nochmal')}
            </button>
          </div>
        )}
      </div>
      <p id={keysId} className="sr-only">
        {ui('arcade.tasten')}
      </p>
      <div className="dk-strip">
        {sparksOf(level) > 0 && (
          <span className="dk-count">
            <SparkIcon />
            {sparksText(now.taken.length)}
          </span>
        )}
        <span className="dk-note" aria-hidden="true">
          {short}
        </span>
      </div>
      <p className="sr-only" role="status">
        {long ? ui('arcade.lang') : now.done ? doneText(level, now) : said}
      </p>
      <div className="dk-controls" role="group" aria-label={ui('arcade.steuerung')}>
        <div className="dk-pad">
          {hold('links', ui('arcade.links'), '←')}
          {hold('springen', ui('arcade.springen'), '↑')}
          {hold('rechts', ui('arcade.rechts'), '→')}
          {hold('warten', ui('arcade.warten'), '↓')}
        </div>
        <div className="dk-more">
          <button type="button" className="btn small" onClick={() => restart()}>
            {ui('arcade.vonVorn')}
          </button>
          <button type="button" className="btn small" onClick={lookAround}>
            {ui('arcade.umschauen')}
          </button>
          {demo && (
            <button type="button" className="btn small" onClick={toggleDemo}>
              {ui(showing ? 'arcade.vorspielen.stopp' : 'arcade.vorspielen')}
            </button>
          )}
        </div>
      </div>
      {/* Unter den Knöpfen: Der lange Text schiebt nichts unter dem Zeiger weg. */}
      {fresh?.look && (
        <p className="dk-look" aria-hidden="true">
          {fresh.text}
        </p>
      )}
    </div>
  );
}

/** Knopf zum Tippen und Halten, mit Maus, Finger, Tastatur und Screenreader. */
function HoldButton({ label, icon, off, onPress, onRelease, onTap, onPointer }: { label: string; icon: ReactNode; off: boolean; onPress: (source: string) => void; onRelease: (source: string) => void; onTap: () => void; onPointer: () => void }) {
  const id = useId();
  /** Der Klick nach einem Zeigerdruck ist schon erledigt. */
  const handled = useRef(false);
  const up = () => onRelease(id);
  const isKey = (e: KeyboardEvent) => e.key === 'Enter' || e.key === ' ';
  return (
    <button
      type="button"
      className="btn dk-hold"
      aria-disabled={off || undefined}
      // Mit der Maus bleibt der Fokus im Feld: Danach gehen die Pfeiltasten sofort weiter.
      onMouseDown={(e) => e.preventDefault()}
      onPointerDown={(e) => {
        if (e.button > 0) return;
        handled.current = true;
        onPointer();
        onPress(id);
      }}
      onPointerUp={up}
      onPointerLeave={up}
      onPointerCancel={up}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => {
        if (!isKey(e) || e.ctrlKey || e.metaKey || e.altKey) return;
        e.preventDefault();
        if (!e.repeat) onPress(id);
      }}
      onKeyUp={(e) => {
        if (!isKey(e)) return;
        e.preventDefault();
        up();
      }}
      onBlur={up}
      onClick={(e) => {
        const done = handled.current && e.detail !== 0;
        handled.current = false;
        if (!done) onTap();
      }}
    >
      <span className="dk-arrow" aria-hidden="true">
        {icon}
      </span>
      {label}
    </button>
  );
}

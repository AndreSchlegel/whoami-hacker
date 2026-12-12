import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { PASSPHRASE_WORDS } from '../../content/de/texts';
import {
  crackSeconds,
  EXAMPLES,
  formatDuration,
  GUESSES_PER_SECOND,
  isCorrectOrder,
  magnitude,
  passphraseGuesses,
} from '../../logic/crack';

function shuffle<T>(list: T[]): T[] {
  const a = [...list];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

/** Feste Startreihenfolge, die garantiert nicht schon richtig ist. */
const START_ORDER = ['random6', 'pin', 'passphrase', 'kruemel'];

export function WerkstattApp() {
  const { state } = useGame();
  return (
    <div className="werkstatt">
      <p className="warning" role="note">
        ⚠ Gib nie dein echtes Passwort in Spiele oder Webseiten ein, die angeblich prüfen, ob es sicher ist. Hier arbeitest du
        nur mit Beispielen.
      </p>
      <SortSection />
      <PassphraseSection />
      <RootChallenge highlight={state.settings.style === 'root'} />
    </div>
  );
}

function SortSection() {
  const { state, act, emit } = useGame();
  const done = state.flags.includes('workshop.sorted');
  const [order, setOrder] = useState<string[]>(START_ORDER);
  const [feedback, setFeedback] = useState<string | null>(null);
  const byId = (id: string) => EXAMPLES.find((e) => e.id === id)!;

  const listRef = useRef<HTMLOListElement>(null);
  const [moved, setMoved] = useState<{ id: string; dir: -1 | 1; n: number } | null>(null);

  const moveItem = (i: number, dir: -1 | 1) => {
    const j = i + dir;
    if (j < 0 || j >= order.length) return;
    const next = [...order];
    [next[i], next[j]] = [next[j], next[i]];
    setOrder(next);
    setMoved({ id: order[i], dir, n: (moved?.n ?? 0) + 1 });
  };

  // Landet das Element ganz oben/unten, wird sein Knopf gesperrt – dann geht der Fokus auf den anderen Pfeil
  // desselben Eintrags (sonst fiele er auf <body> und Tab begänne wieder am Fensteranfang).
  useEffect(() => {
    if (!moved) return;
    const btns = listRef.current?.querySelectorAll<HTMLButtonElement>(`li[data-id="${moved.id}"] button`);
    if (!btns || btns.length < 2) return;
    const [up, down] = [btns[0], btns[1]];
    const want = moved.dir === -1 ? up : down;
    (want.disabled ? (want === up ? down : up) : want).focus();
  }, [moved]);

  const check = () => {
    if (isCorrectOrder(order)) {
      setFeedback(null);
      emit('workshop.sorted');
    } else {
      act({ type: 'fail' });
      setFeedback('Noch nicht ganz. Überleg: Wie viele Möglichkeiten müsste jemand durchprobieren?');
    }
  };

  const shown = done ? EXAMPLES.map((e) => e.id) : order;

  return (
    <section>
      <h3>1. Sortiere von schwach (oben) nach stark (unten)</h3>
      <ol className="sort-list" ref={listRef}>
        {shown.map((id, i) => {
          const ex = byId(id);
          return (
            <li key={id} className="sort-item" data-id={id}>
              <span className="mono">{ex.label}</span>
              {done ? (
                <span className="muted small">
                  {ex.explanation} Ratezeit: <strong>{formatDuration(crackSeconds(ex.guesses))}</strong>
                </span>
              ) : (
                <span className="row">
                  <button className="btn small" aria-label={`${ex.label} nach oben`} disabled={i === 0} onClick={() => moveItem(i, -1)}>
                    ↑
                  </button>
                  <button
                    className="btn small"
                    aria-label={`${ex.label} nach unten`}
                    disabled={i === shown.length - 1}
                    onClick={() => moveItem(i, 1)}
                  >
                    ↓
                  </button>
                </span>
              )}
            </li>
          );
        })}
      </ol>
      {done ? (
        <p className="success">
          ✔ Richtig! Angenommen, jemand probiert {GUESSES_PER_SECOND.toLocaleString('de-DE')} Passwörter pro Sekunde: Länge
          schlägt Sonderzeichen.
        </p>
      ) : (
        <button className="btn primary" onClick={check}>
          Prüfen
        </button>
      )}
      {feedback && (
        <p className="error" role="alert">
          ✖ {feedback}
        </p>
      )}
    </section>
  );
}

function PassphraseSection() {
  const { state, emit } = useGame();
  const done = state.flags.includes('workshop.passphrase');
  const [deck] = useState(() => shuffle(PASSPHRASE_WORDS).slice(0, 8));
  const [picked, setPicked] = useState<string[]>([]);
  const [built, setBuilt] = useState<string | null>(null);

  const toggle = (w: string) =>
    setPicked((p) => (p.includes(w) ? p.filter((x) => x !== w) : p.length < 4 ? [...p, w] : p));

  const kruemel = EXAMPLES.find((e) => e.id === 'kruemel')!;
  const bars = [
    { label: 'Krümel2014', seconds: crackSeconds(kruemel.guesses) },
    { label: built ?? 'Deine Passphrase', seconds: crackSeconds(passphraseGuesses(4)) },
  ];
  const maxLog = Math.log10(bars[1].seconds + 1);

  return (
    <section>
      <h3>2. Bau eine Passphrase aus 4 zufälligen Wörtern</h3>
      <p className="muted">Wähle 4 Wortkarten. Die Wörter wurden zufällig gezogen – genau das macht sie stark.</p>
      <div className="word-deck" role="group" aria-label="Wortkarten">
        {deck.map((w) => (
          <button key={w} className={`btn small ${picked.includes(w) ? 'active' : ''}`} aria-pressed={picked.includes(w)} onClick={() => toggle(w)}>
            {w}
          </button>
        ))}
      </div>
      <button
        className="btn primary"
        disabled={picked.length !== 4}
        onClick={() => {
          setBuilt(picked.join('-'));
          emit('workshop.passphrase');
        }}
      >
        Passphrase bauen ({picked.length}/4)
      </button>
      {(built || done) && (
        <div className="compare" aria-label="Vergleich der Ratezeit">
          {bars.map((b) => (
            <div key={b.label} className="bar-row">
              <span className="mono">{b.label}</span>
              <div className="bar" style={{ width: `${Math.max(4, (Math.log10(b.seconds + 1) / maxLog) * 100)}%` }} />
              <strong>{formatDuration(b.seconds)}</strong>
            </div>
          ))}
          <p className="muted small">Balken in logarithmischem Maßstab – sonst wäre der kurze Balken unsichtbar.</p>
        </div>
      )}
    </section>
  );
}

const MAGNITUDE_OPTIONS = [
  { value: 4, label: '10.000 (10⁴)' },
  { value: 6, label: '1 Million (10⁶)' },
  { value: 13, label: '16 Billionen (≈ 10¹³)' },
];

function RootChallenge({ highlight }: { highlight: boolean }) {
  const { state, emit } = useGame();
  const done = state.flags.includes('challenge.root.done');
  const items = EXAMPLES.filter((e) => e.id !== 'random6');
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [feedback, setFeedback] = useState<string | null>(null);

  const check = () => {
    const ok = items.every((e) => answers[e.id] === magnitude(e.guesses));
    if (ok) {
      setFeedback(null);
      emit('challenge.root.done');
    } else setFeedback('Noch nicht. Tipp: Jede zusätzliche Ziffer verzehnfacht die Möglichkeiten; jedes Wort aus 2.000 multipliziert sie mit 2.000.');
  };

  return (
    <details className={`root-challenge ${highlight ? 'highlight' : ''}`} open={highlight}>
      <summary>
        <span className="badge">root-Challenge</span> Optional: Wie viele Möglichkeiten?
      </summary>
      <p>Ordne jedem Passwort zu, wie viele Möglichkeiten Angreifer:innen ungefähr durchprobieren müssten.</p>
      {items.map((e) => (
        <label key={e.id} className="row">
          <span className="mono">{e.label}</span>
          <select
            value={answers[e.id] ?? ''}
            disabled={done}
            onChange={(ev) => setAnswers((a) => ({ ...a, [e.id]: Number(ev.target.value) }))}
          >
            <option value="" disabled>
              wählen …
            </option>
            {MAGNITUDE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label}
              </option>
            ))}
          </select>
        </label>
      ))}
      {done ? (
        <p className="success">✔ root-Challenge geschafft! Du denkst wie ein Profi: in Größenordnungen.</p>
      ) : (
        <button className="btn" onClick={check}>
          Prüfen
        </button>
      )}
      {feedback && (
        <p className="error" role="alert">
          ✖ {feedback}
        </p>
      )}
    </details>
  );
}

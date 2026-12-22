import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode, type RefObject } from 'react';
import { useGame } from '../../engine/GameContext';
import { FEED_EVENTS, type GameState, type Style } from '../../engine/types';
import {
  BOX_CARDS, BOX_SOLUTION, BOX_TASK, MAX_WEIGHT, ROUND_DIAL, ROUNDS, SWYP, TOPICS, WEIGHT_IDS, triesDial,
  type BoxCard, type Brakes, type FeedPost, type LabId, type TopicId, type WeightId, type Weights,
} from '../../content/de/feed';
import type { UiKey } from '../../content/de/ui';
import type { TextKey } from '../../content/de/texts';
import {
  appliedBrakes, appliedWeights, asksGuess, checkBox, freeWeights, guessOptions, placeHits, rank, rounds, score, topicById, topicCount, wishes,
} from '../../logic/feed';
import { dialOf, marksOf } from '../../logic/registers';
import { ui } from '../../logic/text';
import { Svg } from '../AppIcon';
import { Tabs } from '../Tabs';
import { revealWithin } from '../scrollWithin';
import { useT } from '../useT';

/**
 * Feed-Labor (Mission 5, design.md D16): Protokoll, Nachbau, Umbau, Zeitungsseite. Es läuft auf dem eigenen Laptop ohne
 * Anmeldung. Regler wirken erst mit dem Knopf, nichts startet von selbst, und nichts über das Kind wird gemessen: Im
 * Spielstand stehen nur angewendete Werte, Runde, Hilfe-Zähler und die gelegten Karten.
 */

type Tab = 'protokoll' | 'nachbau' | 'umbau' | 'seite';
/** Reiter und das Ereignis, mit dem sein Story-Schritt beginnt (keine gesperrte Vorschau). */
const TAB_FLAG: Record<Tab, string | null> = { protokoll: null, nachbau: FEED_EVENTS.signal, umbau: FEED_EVENTS.loop, seite: 'm5.serie.done' };
const TAB_ORDER: Tab[] = ['protokoll', 'nachbau', 'umbau', 'seite'];
const tabName = (t: Tab) => ui(`feed.tab.${t}`);

/** Themensymbole im Stil der App-Symbole; dekorativ, der Name steht immer daneben. */
const TOPIC_PATHS: Record<TopicId, readonly string[]> = {
  zoff: ['M13 3 6 13h5l-1 8 8-11h-5z'],
  skaten: ['M3 9c1 2 2 3 4 3h10c2 0 3-1 4-3', 'M8 12v3', 'M16 12v3', 'M8 16.5h.01', 'M16 16.5h.01'],
  tiere: ['M5 4l3 3h8l3-3v9a7 7 0 0 1-14 0z', 'M9 12h.01', 'M15 12h.01', 'M12 15v1'],
  musik: ['M9 18V6l10-2v11', 'M6.5 15.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z', 'M16.5 12.5a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z'],
  weltall: ['M15 3.5A8.5 8.5 0 1 0 20.5 15 7 7 0 0 1 15 3.5z', 'M19 6h.01'],
  basteln: ['M7 4l10 13', 'M17 4 7 17', 'M6 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z', 'M18 17a2 2 0 1 0 0 4 2 2 0 0 0 0-4z'],
};

function TopicLabel({ id }: { id: TopicId }) {
  return (
    <span className="feed-topic">
      <Svg className="app-icon app-icon--ui">
        <g fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
          {TOPIC_PATHS[id].map((d) => (
            <path key={d} d={d} />
          ))}
        </g>
      </Svg>
      {topicById(id).name}
    </span>
  );
}

const countWord = (n: number) => ui(`feed.count.${n}` as UiKey);
const list = (xs: readonly (string | number)[]) => (xs.length < 2 ? xs.join('') : `${xs.slice(0, -1).join(', ')} und ${xs.at(-1)}`);

/** Ein Satz zu den geprüften Plätzen, z. B. „Platz 1 und 2 stimmen, 3 und 4 noch nicht.“ */
export function placesText(hits: readonly boolean[]): string {
  const at = (v: boolean) => hits.flatMap((h, i) => (h === v ? [i + 1] : []));
  const ok = at(true);
  if (ok.length === 0) return ui('feed.places.none');
  // Nach einem Stilwechsel kann schon alles passen, obwohl das Rätsel noch offen ist: Erst Berechnen löst es.
  if (ok.length === hits.length) return ui('feed.places.all');
  return ui(ok.length === 1 ? 'feed.places.one' : 'feed.places.some', { ok: list(ok), no: list(at(false)) });
}

/** Rechnung einer Karte in Worten („Warum hier?“). */
export function whyText(post: FeedPost, w: Weights): string[] {
  const { parts } = score(post, w);
  const topic = topicById(post.topic);
  const points = (n: number) => (n === 1 ? ui('feed.points.1') : ui('feed.points', { n: String(n) }));
  const lines = WEIGHT_IDS.filter((k) => parts[k] > 0).map((k) =>
    ui(`feed.why.${k}`, { topic: topic.name, look: ui(`feed.look.${topic.look}`), points: points(parts[k]) }),
  );
  return lines.length ? lines : [ui('feed.why.none')];
}

/** Setzt den Fokus auf `ref`, sobald `done` wahr wird (nicht beim ersten Rendern). */
function useFocusWhen(done: boolean, ref: RefObject<HTMLElement | null>) {
  const before = useRef(done);
  useEffect(() => {
    if (done && !before.current && ref.current) {
      ref.current.focus({ preventScroll: true });
      revealWithin(ref.current);
    }
    before.current = done;
  }, [done, ref]);
}

/** Sichtbare Rückmeldung in einer höflichen Live-Region. `n` erneuert den Text, damit auch ein gleicher Satz angesagt wird. */
function Status({ text, n = 0 }: { text: string; n?: number }) {
  return (
    <p role="status" className="feed-status">
      <span key={n}>{text}</span>
    </p>
  );
}

/** Regler mit vier Stufen: Pfeiltasten, Pos1, Ende, Knöpfe „weniger“ und „mehr“, Klick auf eine Stufe. */
function WeightSlider({ id, value, onChange }: { id: WeightId; value: number; onChange: (n: number) => void }) {
  const name = ui(`feed.w.${id}`);
  const word = ui(`feed.level.${value}` as UiKey);
  const set = (n: number) => onChange(Math.min(MAX_WEIGHT, Math.max(0, n)));
  const onKey = (e: KeyboardEvent) => {
    const next =
      e.key === 'ArrowUp' || e.key === 'ArrowRight' ? value + 1
      : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? value - 1
      : e.key === 'Home' ? 0
      : e.key === 'End' ? MAX_WEIGHT
      : null;
    if (next === null) return;
    e.preventDefault();
    set(next);
  };
  return (
    <div className="feed-weight">
      <span className="feed-weight-name">{name}</span>
      <button type="button" className="btn small feed-step" aria-label={ui('feed.less', { name })} aria-disabled={value === 0} onClick={() => set(value - 1)}>
        −
      </button>
      <div
        role="slider"
        tabIndex={0}
        aria-label={name}
        aria-valuemin={0}
        aria-valuemax={MAX_WEIGHT}
        aria-valuenow={value}
        aria-valuetext={ui('feed.value', { word, n: String(value) })}
        className="feed-slider"
        onKeyDown={onKey}
      >
        {/* Drei Kästchen für 1 bis 3; bei „zählt nicht“ ist keines gefüllt. Ein Klick auf den höchsten gefüllten nimmt ihn weg. */}
        {[1, 2, 3].map((n) => (
          <span key={n} className={`feed-level ${n <= value ? 'on' : ''}`} onClick={() => set(n === value ? n - 1 : n)} />
        ))}
      </div>
      <button type="button" className="btn small feed-step" aria-label={ui('feed.more', { name })} aria-disabled={value === MAX_WEIGHT} onClick={() => set(value + 1)}>
        +
      </button>
      <span className="feed-word" aria-hidden="true">
        {word}
      </span>
    </div>
  );
}

function Weights4({ lab, weights, onChange }: { lab: LabId; weights: Weights; onChange?: (w: Weights) => void }) {
  const { state } = useGame();
  const style = state.settings.style;
  const free = freeWeights(lab, style);
  const fixed = WEIGHT_IDS.filter((w) => !free.includes(w));
  const row = (w: WeightId) => (
    <p key={w} className="feed-weight">
      <span className="feed-weight-name">{ui(`feed.w.${w}`)}</span> <span>{ui('feed.value', { word: ui(`feed.level.${weights[w]}` as UiKey), n: String(weights[w]) })}</span>
    </p>
  );
  const note: UiKey = lab === 'umbau' ? 'feed.fixed.umbau' : fixed.length > 1 ? 'feed.fixed.both' : 'feed.fixed.follow';
  return (
    <section aria-label={ui('feed.weights')} className="feed-weights">
      {onChange ? free.map((w) => <WeightSlider key={w} id={w} value={weights[w]} onChange={(n) => onChange({ ...weights, [w]: n })} />) : WEIGHT_IDS.map(row)}
      {onChange && fixed.length > 0 && (
        <>
          {fixed.map(row)}
          <p className="muted">{ui(note)}</p>
        </>
      )}
    </section>
  );
}

/** Feed-Attrappe: geordnete Liste mit sichtbarem Ende. Spielt nichts ab, lädt nichts nach, zeigt keine Zähler für Likes. */
function FeedList({ title, weights, why, hits, note }: { title: string; weights: Weights; why: boolean; hits?: readonly boolean[]; note?: string }) {
  const [open, setOpen] = useState<string | null>(null);
  const feed = rank(weights);
  return (
    <section className="feed-col" aria-label={title}>
      <h4>{title}</h4>
      {note && <p className="muted">{note}</p>}
      <ol className="feed-list">
        {feed.map((p, i) => (
          <li key={p.id} className={`feed-card ${hits?.[i] ? 'hit' : ''}`}>
            <span className="feed-card-meta">
              {ui('feed.card.n', { n: String(i + 1), total: String(feed.length) })}
              {hits && i < hits.length && <strong className={hits[i] ? 'success' : ''}> · {ui(hits[i] ? 'feed.place.ok' : 'feed.place.no')}</strong>}
            </span>
            <span className="feed-card-title">{p.title}</span>
            <span className="feed-card-meta">
              <TopicLabel id={p.topic} />
              <span>{ui('feed.card.length', { length: p.length })}</span>
              <span>{p.age === 1 ? ui('feed.card.age1') : ui('feed.card.age', { n: String(p.age) })}</span>
              {p.followed && <span className="feed-mark">{ui('feed.card.followed')}</span>}
              {p.hype > 0 && <span className="feed-mark">{ui(p.hype === 1 ? 'feed.card.hype1' : 'feed.card.hype2')}</span>}
            </span>
            {why && (
              <button type="button" className="btn small" aria-expanded={open === p.id} aria-label={`${ui('feed.why')} ${p.title}`} onClick={() => setOpen(open === p.id ? null : p.id)}>
                {ui('feed.why')}
              </button>
            )}
            {why && open === p.id && <span className="feed-why">{whyText(p, weights).join(' ')}</span>}
          </li>
        ))}
      </ol>
      <p className="feed-end">{ui('feed.end')}</p>
    </section>
  );
}

/** Knopf zum nächsten Reiter, sobald es ihn gibt. */
function Goto({ tab, go }: { tab: Tab; go: (t: Tab) => void }) {
  return (
    <button type="button" className="btn primary" onClick={() => go(tab)}>
      {ui('feed.goto', { tab: tabName(tab) })}
    </button>
  );
}

function Protokoll({ go }: { go: (t: Tab) => void }) {
  const { state, act } = useGame();
  const [tried, setTried] = useState<{ topic: TopicId; n: number } | null>(null);
  const done = state.flags.includes(FEED_EVENTS.signal);
  const doneRef = useRef<HTMLDivElement>(null);
  useFocusWhen(done, doneRef);
  const text = done ? ui('feed.log.ok') : tried ? ui(tried.topic === 'skaten' ? 'feed.log.skaten' : 'feed.log.sonst') : '';
  return (
    <div className="feed-panel">
      <table className="krypto-table">
        <caption>{ui('feed.log.head')}</caption>
        <thead>
          <tr>
            <th scope="col">{ui('feed.log.topic')}</th>
            <th scope="col">{ui('feed.log.look')}</th>
            <th scope="col">{ui('feed.log.likes')}</th>
          </tr>
        </thead>
        <tbody>
          {TOPICS.map((t) => (
            <tr key={t.id}>
              <th scope="row">
                <TopicLabel id={t.id} />
              </th>
              <td>{ui(`feed.look.${t.look}`)}</td>
              <td>{t.likes}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>{ui('feed.log.frage')}</p>
      {!done && (
        <div role="group" aria-label={ui('feed.log.frage')} className="krypto-actions">
          {TOPICS.map((t) => (
            <button
              key={t.id}
              type="button"
              className="btn"
              onClick={() => {
                setTried({ topic: t.id, n: (tried?.n ?? 0) + 1 });
                act({ type: 'feedAnswer', topic: t.id });
              }}
            >
              {t.name}
            </button>
          ))}
        </div>
      )}
      <Status text={text} n={tried?.n} />
      {done && (
        <div ref={doneRef} tabIndex={-1} className="feed-done">
          <Goto tab="nachbau" go={go} />
        </div>
      )}
    </div>
  );
}

/** Frage „Was steht gleich ganz oben?“ (D4): ohne Wertung, ohne Speicherung. */
function Guess({ options, onPick }: { options: FeedPost[]; onPick: (tip: string | null) => void }) {
  const ref = useRef<HTMLParagraphElement>(null);
  useEffect(() => {
    ref.current?.focus({ preventScroll: true });
    if (ref.current?.parentElement) revealWithin(ref.current.parentElement);
  }, []);
  return (
    <div role="group" aria-label={ui('feed.guess.ask')} className="feed-guess">
      <p ref={ref} tabIndex={-1}>
        {ui('feed.guess.ask')}
      </p>
      {options.map((p) => (
        <button key={p.id} type="button" className="btn" onClick={() => onPick(p.title)}>
          {p.title}
        </button>
      ))}
      <button type="button" className="btn" onClick={() => onPick(null)}>
        {ui('feed.guess.skip')}
      </button>
    </div>
  );
}

/** Eingestellte, noch nicht berechnete Regler und Bremsen: Sie überstehen einen Reiterwechsel, stehen aber nicht im Spielstand. */
type LabDrafts = Partial<Record<LabId, { style: Style; weights: Weights; brakes: Brakes }>>;

/** Gemeinsamer Ablauf von Nachbau und Umbau: Entwurf, Vorhersage, Anwenden. */
function useLab(lab: LabId, solved: boolean, drafts: RefObject<LabDrafts>) {
  const { state, act } = useGame();
  const applied = appliedWeights(state, lab);
  const style = state.settings.style;
  const draft = drafts.current[lab]?.style === style ? drafts.current[lab] : undefined;
  const [weights, setWeights] = useState(draft?.weights ?? applied);
  const [brakes, setBrakes] = useState<Brakes>(() => draft?.brakes ?? appliedBrakes(state));
  useEffect(() => {
    drafts.current[lab] = { style, weights, brakes };
  }, [drafts, lab, style, weights, brakes]);
  const [asking, setAsking] = useState(false);
  const [guess, setGuess] = useState<{ tip: string | null; top: string } | null>(null);
  const [n, setN] = useState(0);
  const resultRef = useRef<HTMLDivElement>(null);
  const apply = (asked: boolean, tip: string | null) => {
    setAsking(false);
    setGuess(asked ? { tip, top: rank(weights)[0].title } : null);
    setN(n + 1);
    act({ type: 'feedApply', lab, weights, ...(lab === 'umbau' ? { brakes } : {}) });
    // Nach der Vorhersage ist der gedrückte Knopf weg: Der Fokus geht zum Ergebnis.
    if (asked) resultRef.current?.focus({ preventScroll: true });
  };
  useFocusWhen(solved, resultRef);
  // Die Rückmeldung zu „Berechnen“ und „Prüfen“ kommt ins Bild, auch wenn sie unter der Kante läge.
  useEffect(() => {
    if (n > 0 && resultRef.current) revealWithin(resultRef.current);
  }, [n]);
  return {
    state, applied, weights, brakes, asking, guess, n, resultRef, apply,
    calculated: solved || Object.hasOwn(state.dials, triesDial(lab)),
    change: (w: Weights) => {
      setAsking(false);
      setWeights(w);
    },
    changeBrakes: (b: Partial<Brakes>) => setBrakes({ ...brakes, ...b }),
    calc: () => (asksGuess(state, lab) ? setAsking(true) : apply(false, null)),
  };
}

function LabResult({ lab, text }: { lab: ReturnType<typeof useLab>; text: string }) {
  return (
    <div ref={lab.resultRef} tabIndex={-1} className="feed-done">
      <Status text={text} n={lab.n} />
      {lab.guess && <p>{ui('feed.guess.result', { tipp: lab.guess.tip ?? ui('feed.guess.skip'), oben: lab.guess.top }).replace(/([!?])\./g, '$1')}</p>}
    </div>
  );
}

function RoundRow({ topics, n }: { topics: readonly TopicId[]; n: number }) {
  return (
    <div className="feed-round">
      <p>{ui('feed.round.line', { n: String(n), count: countWord(topicCount(topics)) })}</p>
      <ol className="feed-tiles">
        {topics.map((t, i) => (
          <li key={i}>
            <TopicLabel id={t} />
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Die Schleife (D6): drei Runden, jede nur auf Knopfdruck. */
function Rounds({ go }: { go: (t: Tab) => void }) {
  const { state, act } = useGame();
  const t = useT();
  const n = dialOf(state, ROUND_DIAL);
  const all = rounds(SWYP);
  const done = state.flags.includes(FEED_EVENTS.loop);
  const doneRef = useRef<HTMLDivElement>(null);
  useFocusWhen(done, doneRef);
  const last = n > 0 ? ui('feed.round.line', { n: String(n), count: countWord(topicCount(all[n - 1])) }) : '';
  return (
    <section aria-label={ui('feed.rounds')} className="feed-panel">
      <h4>{ui('feed.rounds')}</h4>
      <p>{ui('feed.round.text')}</p>
      {all.slice(0, n).map((topics, i) => (
        <RoundRow key={i} topics={topics} n={i + 1} />
      ))}
      <p role="status" className="sr-only">
        {last}
      </p>
      {!done && n < ROUNDS && (
        <button type="button" className="btn primary" onClick={() => act({ type: 'feedRound' })}>
          {ui('feed.round.next')}
        </button>
      )}
      {done && (
        <div ref={doneRef} tabIndex={-1} className="feed-panel feed-done">
          <p>{ui('feed.round.end')}</p>
          <p>{ui('feed.interview')}</p>
          <p>{t('lab.geld')}</p>
          <Goto tab="umbau" go={go} />
        </div>
      )}
    </section>
  );
}

function Nachbau({ go, drafts }: { go: (t: Tab) => void; drafts: RefObject<LabDrafts> }) {
  const { state } = useGame();
  const t = useT();
  const solved = state.flags.includes(FEED_EVENTS.match);
  const lab = useLab('nachbau', solved, drafts);
  const style = state.settings.style;
  const hits = placeHits(style, lab.applied);
  return (
    <div className="feed-panel">
      {!solved && <p>{t('lab.nachbau.auftrag')}</p>}
      <Weights4 lab="nachbau" weights={solved ? lab.applied : lab.weights} onChange={solved ? undefined : lab.change} />
      <p className="muted">
        {ui('feed.rule')} {ui('feed.simple')}
      </p>
      {!solved &&
        (lab.asking ? (
          <Guess options={guessOptions(lab.applied, lab.weights)} onPick={(tip) => lab.apply(true, tip)} />
        ) : (
          <button type="button" className="btn primary feed-go" onClick={lab.calc}>
            {ui('feed.calc')}
          </button>
        ))}
      <LabResult lab={lab} text={solved ? t('lab.alle') : lab.calculated ? placesText(hits) : ''} />
      {solved && <Rounds go={go} />}
      <div className="feed-compare">
        <FeedList title={ui('feed.swyp')} weights={SWYP} why={solved} note={solved ? undefined : ui('feed.secret')} />
        <FeedList title={ui('feed.mine')} weights={lab.applied} why hits={lab.calculated ? hits : undefined} />
      </div>
    </div>
  );
}

function BrakeFields({ brakes, onChange }: { brakes: Brakes; onChange: (b: Partial<Brakes>) => void }) {
  return (
    <fieldset className="feed-brakes">
      <legend>{ui('feed.brakes')}</legend>
      <label>
        <input type="checkbox" checked={brakes.ende === 1} onChange={(e) => onChange({ ende: e.target.checked ? 1 : 0 })} /> {ui('feed.brake.ende')}
      </label>
      <label>
        <input type="checkbox" checked={brakes.autoplay === 1} onChange={(e) => onChange({ autoplay: e.target.checked ? 1 : 0 })} /> {ui('feed.brake.auto')}
      </label>
      <label>
        {ui('feed.brake.push')}{' '}
        <select value={brakes.push} onChange={(e) => onChange({ push: Number(e.target.value) })}>
          {[0, 1, 2].map((n) => (
            <option key={n} value={n}>
              {ui(`feed.push.${n}` as UiKey)}
            </option>
          ))}
        </select>
      </label>
    </fieldset>
  );
}

function Umbau({ go, drafts }: { go: (t: Tab) => void; drafts: RefObject<LabDrafts> }) {
  const { state } = useGame();
  const solved = state.flags.includes(FEED_EVENTS.better);
  const lab = useLab('umbau', solved, drafts);
  const [own, setOwn] = useState(false);
  // Gelöst bleibt gelöst: Ein Wunsch, den erst ein anderer Stil mitbringt, taucht danach nicht mehr offen auf.
  const list = wishes(state.settings.style, lab.applied, appliedBrakes(state)).filter((w) => !solved || w.ok);
  const ok = list.filter((w) => w.ok).length;
  // Alles erfüllt und doch offen gibt es nur nach einem Stilwechsel: Dann fehlt noch „Umbau prüfen“.
  const open = ok === list.length ? ui('feed.wishes.all') : ui('feed.wishes.left', { ok: String(ok), total: String(list.length) });
  const text = solved ? ui('feed.better') : lab.calculated ? open : '';
  return (
    <div className="feed-panel">
      <section aria-label={ui('feed.wish.head')}>
        <h4>{ui('feed.wish.head')}</h4>
        <ul className="feed-wishes">
          {list.map((w) => (
            <li key={w.id}>
              {ui(`feed.wish.${w.id}`)} <strong className={w.ok ? 'success' : ''}>{w.ok ? `✔ ${ui('feed.wish.ok')}` : ui('feed.wish.open')}</strong>
            </li>
          ))}
        </ul>
      </section>
      <Weights4 lab="umbau" weights={solved ? lab.applied : lab.weights} onChange={solved ? undefined : lab.change} />
      {!solved && <BrakeFields brakes={lab.brakes} onChange={lab.changeBrakes} />}
      {!solved &&
        (lab.asking ? (
          <Guess options={guessOptions(lab.applied, lab.weights)} onPick={(tip) => lab.apply(true, tip)} />
        ) : (
          <button type="button" className="btn primary feed-go" onClick={lab.calc}>
            {ui('feed.check')}
          </button>
        ))}
      <LabResult lab={lab} text={text} />
      {solved && (
        <>
          <button type="button" className="btn" aria-expanded={own} onClick={() => setOwn(!own)}>
            {ui('feed.round.compare')}
          </button>
          {own && (
            <section aria-label={ui('feed.round.own')} className="feed-panel">
              <h4>{ui('feed.round.own')}</h4>
              {rounds(lab.applied).map((topics, i) => (
                <RoundRow key={i} topics={topics} n={i + 1} />
              ))}
            </section>
          )}
        </>
      )}
      {state.flags.includes('m5.serie.done') && <Goto tab="seite" go={go} />}
      <FeedList title={ui('feed.mos')} weights={lab.applied} why />
    </div>
  );
}

const cardText = (c: BoxCard) => ui(`feed.box.${c}`);
/** Im Stil user liegen die erste und die letzte Karte schon (D8, R4). */
const FIXED: readonly BoxCard[] = [BOX_SOLUTION[0], BOX_SOLUTION[BOX_SOLUTION.length - 1]];

type BoxAct = 'in' | 'up' | 'down' | 'out';

/** Gelegte Karten, solange das Fenster offen ist: Sie überstehen einen Reiterwechsel, stehen aber nicht im Spielstand. */
interface BoxDraft {
  style: Style;
  chain: BoxCard[];
}

/** Erklärkasten: Ordnen nur mit Knöpfen, der Fokus bleibt bei der bewegten Karte. */
function Box({ draft }: { draft: RefObject<BoxDraft | null> }) {
  const { state, act } = useGame();
  const t = useT();
  const user = state.settings.style === 'user';
  const movable = BOX_CARDS.filter((c) => !user || !FIXED.includes(c));
  const slots = BOX_SOLUTION.length - (user ? 2 : 0);
  const offset = user ? 2 : 1;
  const [chain, setChain] = useState<BoxCard[]>(() => {
    if (draft.current?.style === state.settings.style) return draft.current.chain;
    const saved = marksOf(state, BOX_TASK);
    return movable.filter((c) => saved.includes(c)).sort((a, b) => saved.indexOf(a) - saved.indexOf(b)).slice(0, slots);
  });
  const [status, setStatus] = useState<{ text: string; n: number }>({ text: '', n: 0 });
  const root = useRef<HTMLDivElement>(null);
  const moved = useRef<{ card: BoxCard; act: BoxAct } | null>(null);
  const say = (text: string) => setStatus((s) => ({ text, n: s.n + 1 }));

  useEffect(() => {
    const m = moved.current;
    moved.current = null;
    if (!m) return;
    const li = root.current?.querySelector<HTMLElement>(`[data-card="${m.card}"]`);
    (li?.querySelector<HTMLElement>(`[data-act="${m.act}"]:not(:disabled)`) ?? li)?.focus({ preventScroll: true });
  }, [chain]);

  const move = (card: BoxCard, how: BoxAct) => {
    const i = chain.indexOf(card);
    const next = chain.filter((c) => c !== card);
    if (how === 'in') next.push(card);
    if (how === 'up') next.splice(i - 1, 0, card);
    if (how === 'down') next.splice(i + 1, 0, card);
    moved.current = { card, act: how };
    setChain(next);
    draft.current = { style: state.settings.style, chain: next };
    say(how === 'out' ? ui('feed.box.back', { card: cardText(card) }) : ui('feed.box.moved', { n: String(next.indexOf(card) + offset), card: cardText(card) }));
  };
  const check = () => {
    const cards = user ? [FIXED[0], ...chain, FIXED[1]] : chain;
    const r = checkBox(cards);
    if (!r.ok) say([r.wrong === 1 ? ui('feed.box.wrongFirst') : ui('feed.box.wrong', { n: String(r.wrong) }), ...(r.blame ? [ui('feed.box.blame')] : [])].join(' '));
    act({ type: 'boxCheck', cards });
  };
  const btn = (card: BoxCard, how: BoxAct, disabled = false) => (
    <button key={how} type="button" className="btn small" data-act={how} disabled={disabled} aria-label={ui('feed.box.action', { card: cardText(card), action: ui(`feed.box.${how}`) })} onClick={() => move(card, how)}>
      {ui(`feed.box.${how}`)}
    </button>
  );
  const fixedCard = (c: BoxCard, n: number) => (
    <li key={c} className="feed-box-card">
      <span className="feed-card-meta">
        {ui('feed.box.slot', { n: String(n) })} · {ui('feed.box.fixed')}
      </span>
      <span>{cardText(c)}</span>
    </li>
  );
  return (
    <div className="feed-panel" ref={root}>
      <h4>{ui('feed.box.head')}</h4>
      <p>{t('lab.kasten.auftrag')}</p>
      <div className="feed-compare">
        <section aria-label={ui('feed.box.chain')} className="feed-col">
          <h4>{ui('feed.box.chain')}</h4>
          <ol className="feed-list">
            {user && fixedCard(FIXED[0], 1)}
            {Array.from({ length: slots }, (_, i) => {
              const c = chain[i];
              const slot = ui('feed.box.slot', { n: String(i + offset) });
              return c ? (
                <li key={c} className="feed-box-card" data-card={c} tabIndex={-1}>
                  <span className="feed-card-meta">{slot}</span>
                  <span>{cardText(c)}</span>
                  <span className="krypto-actions">
                    {btn(c, 'up', i === 0)}
                    {btn(c, 'down', i === chain.length - 1)}
                    {btn(c, 'out')}
                  </span>
                </li>
              ) : (
                <li key={`leer-${i}`} className="feed-box-card empty">
                  {slot} · {ui('feed.box.empty')}
                </li>
              );
            })}
            {user && fixedCard(FIXED[1], BOX_SOLUTION.length)}
          </ol>
        </section>
        <section aria-label={ui('feed.box.stack')} className="feed-col">
          <h4>{ui('feed.box.stack')}</h4>
          <ul className="feed-list">
            {movable
              .filter((c) => !chain.includes(c))
              .map((c) => (
                <li key={c} className="feed-box-card" data-card={c} tabIndex={-1}>
                  <span>{cardText(c)}</span>
                  <span className="krypto-actions">{btn(c, 'in', chain.length >= slots)}</span>
                </li>
              ))}
          </ul>
        </section>
      </div>
      <button type="button" className="btn primary feed-go" disabled={chain.length < slots} onClick={check}>
        {ui('feed.box.check')}
      </button>
      <Status text={status.text} n={status.n} />
    </div>
  );
}

/** Lenas Satz zur Wahl; ohne Wahl (sollte nicht vorkommen) keiner. */
const lenaKey = (flags: readonly string[]): TextKey | null =>
  flags.includes('m5.serie.an') ? 'lena.an' : flags.includes('m5.serie.aus') ? 'lena.aus' : flags.includes('m5.serie.wahl') ? 'lena.wahl' : null;

/** Fertige Zeitungsseite (D11): im Feed-Labor und als Blatt in der Auftragsmappe. Alles kommt aus dem Spielstand. */
export function NewspaperPage({ state }: { state: GameState }) {
  const t = useT();
  const brakes = appliedBrakes(state);
  const lena = lenaKey(state.flags);
  return (
    <article className="feed-page" aria-label={ui('feed.page.title')}>
      <h4>{ui('feed.page.title')}</h4>
      <p className="muted">{ui('feed.page.by')}</p>
      <ol>
        {BOX_SOLUTION.map((c) => (
          <li key={c}>{cardText(c)}</li>
        ))}
      </ol>
      <h5>{ui('feed.page.top')}</h5>
      <ol>
        {rank(appliedWeights(state, 'umbau'))
          .slice(0, 3)
          .map((p) => (
            <li key={p.id}>{p.title}</li>
          ))}
      </ol>
      <h5>{ui('feed.page.brakes')}</h5>
      <ul>
        <li>{ui('feed.page.ende')}</li>
        <li>{ui('feed.page.auto')}</li>
        {/* „alle“ ist keine Bremse. */}
        {brakes.push > 0 && <li>{ui('feed.page.push', { push: ui(`feed.push.${brakes.push}` as UiKey) })}</li>}
      </ul>
      {lena && (
        <>
          <h5>{ui('feed.page.later')}</h5>
          <p>{t(lena)}</p>
        </>
      )}
    </article>
  );
}

function Seite({ draft }: { draft: RefObject<BoxDraft | null> }) {
  const { state } = useGame();
  const t = useT();
  const done = state.flags.includes(FEED_EVENTS.kasten);
  const doneRef = useRef<HTMLDivElement>(null);
  useFocusWhen(done, doneRef);
  if (!done) return <Box key={state.settings.style} draft={draft} />;
  return (
    <div className="feed-panel feed-done" ref={doneRef} tabIndex={-1}>
      <p className="success">{t('lab.kasten.ok')}</p>
      <NewspaperPage state={state} />
    </div>
  );
}

export function FeedLaborApp() {
  const { state } = useGame();
  const style = state.settings.style;
  const tabs = TAB_ORDER.filter((t) => TAB_FLAG[t] === null || state.flags.includes(TAB_FLAG[t]));
  // Geöffnet wird der jüngste Reiter; danach wechselt nur die Spieler:in, damit der Fokus beim Lösen bleibt.
  const [tab, setTab] = useState<Tab>(tabs[tabs.length - 1]);
  const root = useRef<HTMLDivElement>(null);
  const boxDraft = useRef<BoxDraft | null>(null);
  const labDrafts = useRef<LabDrafts>({});
  const [jump, setJump] = useState(0);
  // „Weiter zu …“ setzt den Fokus auf den neuen Reiter, weil der gedrückte Knopf verschwindet.
  useEffect(() => {
    // Der neue Reiter beginnt oben, auch wenn der alte weit nach unten gescrollt war.
    const body = root.current?.closest('.window-body');
    if (jump && body) body.scrollTop = 0;
    if (jump) root.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
  }, [jump]);
  const go = (t: Tab) => {
    setTab(t);
    setJump((n) => n + 1);
  };
  const current: Tab = tabs.includes(tab) ? tab : tabs[tabs.length - 1];
  const panel: Record<Tab, () => ReactNode> = {
    protokoll: () => <Protokoll go={go} />,
    nachbau: () => <Nachbau key={style} go={go} drafts={labDrafts} />,
    umbau: () => <Umbau key={style} go={go} drafts={labDrafts} />,
    seite: () => <Seite draft={boxDraft} />,
  };
  return (
    <div className="krypto feed" ref={root}>
      <Tabs tabs={tabs} active={current} onSelect={setTab} label={ui('feed.tabs')} tabLabel={tabName}>
        {panel[current]()}
      </Tabs>
    </div>
  );
}

/** Blatt von Mission 5 in der Auftragsmappe. */
export function FolderPage() {
  const { state } = useGame();
  return <NewspaperPage state={state} />;
}

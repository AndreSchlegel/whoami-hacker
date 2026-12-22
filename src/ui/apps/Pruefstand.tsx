import { useEffect, useId, useLayoutEffect, useRef, useState, type ReactNode } from 'react';
import { useGame } from '../../engine/GameContext';
import {
  BETRAGSKARTEN,
  BOGEN,
  BOGEN_KARTEN,
  cardLabel,
  clueOf,
  dialId,
  EMPFEHLUNGEN,
  HERKUNFT,
  HERKUNFT_KARTEN,
  LEISTUNGSKARTEN,
  lineById,
  logText,
  M6,
  SAMMELBAR,
  SCHALTER,
  SCHALTER_IDS,
  VERMUTUNGEN,
  VORGABE_USER,
  wahlEvent,
  ZIELE,
  type Betragsplatz,
  type BogenFrage,
  type HerkunftKarte,
  type Leistungsplatz,
  type M6Task,
  type Schalter,
  type Vermutung,
} from '../../content/de/planino';
import type { UiKey } from '../../content/de/ui';
import { checkTask, marksFor, moneyPath, openViews, runTest, settingsOf, slotsOf, taskOpen, taskSolved, type Ansicht, type PruefNote, type TestRun } from '../../logic/pruefstand';
import { marksOf } from '../../logic/registers';
import { ui } from '../../logic/text';
import { AushangM6 } from '../AushangM6';
import { LoginNeeded } from '../LoginNeeded';
import { revealWithin } from '../scrollWithin';
import { Tabs } from '../Tabs';
import { useT } from '../useT';

/**
 * Prüfstand (Mission 6, design.md D3, D15): vier Ansichten, die erst mit ihrem Schritt erscheinen. Zugeordnet wird über
 * Auswahllisten und Optionsgruppen, nie durch Ziehen. Gerechnet wird in `logic/pruefstand.ts`, gespeichert in
 * `marks` und `dials`; die Rückmeldungen selbst stehen nur hier im Fenster.
 */

/** Beschriftung eines Platzes in einer Rückmeldung. */
const SLOT_LABEL: Record<string, UiKey> = {
  wohnort: 'pruef.platz.wohnort',
  hobby: 'pruef.platz.hobby',
  schlaf: 'pruef.platz.schlaf',
  klasse: 'pruef.karte.klasse',
  ort: 'pruef.karte.ort',
  schirm: 'pruef.karte.schirm',
  sport: 'pruef.karte.sport',
  kringel: 'pruef.geld.kringel',
  behaelt: 'pruef.geld.behaelt',
  planino: 'pruef.geld.planino',
  ohne: 'pruef.geld.ohne',
  'toni-gibt': 'pruef.platz.toni',
  aufhoeren: 'pruef.bogen.aufhoeren',
  loeschen: 'pruef.bogen.loeschen',
};
function slotLabel(slot: string): string {
  if (Object.hasOwn(SLOT_LABEL, slot)) return ui(SLOT_LABEL[slot]);
  const beleg = /^(wohnort|hobby|schlaf)([12])$/.exec(slot);
  if (beleg) return `${ui(SLOT_LABEL[beleg[1]])}, ${ui(beleg[2] === '1' ? 'pruef.profil.beleg1' : 'pruef.profil.beleg2')}`;
  const zahler = /^(kringel|planino)-wofuer$/.exec(slot);
  return zahler ? `${ui(SLOT_LABEL[zahler[1]])}, ${ui('pruef.geld.wofuer')}` : slot;
}
/** Rückmeldung als Satz; in „… ist noch leer“ steht der Platz in Anführungszeichen, weil er selbst ein Satz sein kann. */
const noteText = (n: PruefNote) => ui(n.key, n.slot ? { platz: n.key === 'pruef.fb.leer' ? `„${slotLabel(n.slot)}“` : slotLabel(n.slot) } : {});

interface Option {
  value: string;
  label: string;
}

/** Auswahlliste für einen Platz; gelöst steht dort nur noch der Text. */
function CardSelect({ label, value, options, onChange, solved, hideLabel }: { label: string; value: string; options: Option[]; onChange: (v: string | null) => void; solved: boolean; hideLabel?: boolean }) {
  if (solved)
    return (
      <span className="pruef-field">
        {!hideLabel && <span className="muted">{label}: </span>}
        <strong>{options.find((o) => o.value === value)?.label ?? value}</strong>
      </span>
    );
  return (
    <label className="pruef-field">
      <span className={hideLabel ? 'sr-only' : undefined}>{label}</span>
      <select value={value} onChange={(e) => onChange(e.target.value || null)}>
        <option value="">{ui('pruef.waehlen')}</option>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Knopf „Prüfen“ und direkt darunter die Rückmeldung (Live-Region, bleibt beim Lösen stehen). */
function CheckRow({ task }: { task: M6Task }) {
  const { state, act } = useGame();
  const [notes, setNotes] = useState<string[]>([]);
  const solved = taskSolved(state, task);
  const marks = marksOf(state, task).join();
  const ref = useRef<HTMLDivElement>(null);
  const checked = useRef(false);
  // Nach dem Umlegen gilt die alte Rückmeldung nicht mehr.
  useEffect(() => setNotes([]), [marks]);
  useLayoutEffect(() => {
    if (notes.length && ref.current) revealWithin(ref.current);
  }, [notes]);
  // Gelöst verschwindet der Knopf: Der Fokus geht auf das Ergebnis, nicht auf <body>.
  useLayoutEffect(() => {
    if (solved && checked.current) ref.current?.focus();
  }, [solved]);
  const check = () => {
    checked.current = true;
    setNotes([...new Set(checkTask(task, marksOf(state, task), state.settings.style).notes.map(noteText))]);
    act({ type: 'pruefCheck', task });
  };
  return (
    <div className="pruef-check">
      {!solved && (
        <button type="button" className="btn primary" onClick={check}>
          {ui('pruef.pruefen')}
        </button>
      )}
      <div role="status" className="pruef-feedback" ref={ref} tabIndex={-1}>
        {solved ? <p className="success">{ui('pruef.geloest')}</p> : notes.map((n) => <p key={n}>{n}</p>)}
      </div>
    </div>
  );
}

const usePlace = (task: M6Task) => {
  const { act } = useGame();
  return (slot: string, card: string | null) => act({ type: 'pruefPlace', task, slot, card });
};

// ── Profil ──

const GUESS: Record<Vermutung, UiKey> = { wohnort: 'pruef.profil.wohnort', hobby: 'pruef.profil.hobby', schlaf: 'pruef.profil.schlaf' };

function ProfilView() {
  const { state } = useGame();
  const place = usePlace('m6-profil');
  const user = state.settings.style === 'user';
  const solved = taskSolved(state, 'm6-profil');
  const refuted = taskSolved(state, 'm6-irrtum');
  const marks = slotsOf(marksFor(state, 'm6-profil'));
  const given = (slot: string) => user && slot.endsWith('1');
  /** Gesammelte Zeilen, dazu was schon gelegt ist oder vorliegt. */
  const options = (extra: (string | undefined)[]): Option[] =>
    SAMMELBAR.filter((l) => state.clues.includes(clueOf(l.id)) || extra.includes(l.id)).map((l) => ({ value: l.id, label: cardLabel(l) }));
  return (
    <div className="pruef-panel">
      <h3>{ui('pruef.profil.titel')}</h3>
      {!solved && !SAMMELBAR.some((l) => state.clues.includes(clueOf(l.id))) && <p className="muted">{ui('pruef.profil.sammeln')}</p>}
      <ul className="pruef-list">
        {VERMUTUNGEN.map((v) => {
          const wrong = refuted && v === 'schlaf';
          return (
            <li key={v} className="pruef-guess">
              <p className="pruef-guess-name">
                {wrong ? <s>{ui(GUESS[v])}</s> : ui(GUESS[v])}
                {solved && v !== 'schlaf' && <strong> {lineById(marks.get(`${v}1`))?.place}</strong>}
                {wrong && <strong className="badge">{ui('pruef.falsch')}</strong>}
              </p>
              {(['1', '2'] as const).map((n) => {
                const slot = `${v}${n}`;
                const sibling = marks.get(`${v}${n === '1' ? '2' : '1'}`);
                const name = ui(n === '1' ? 'pruef.profil.beleg1' : 'pruef.profil.beleg2');
                const current = marks.get(slot);
                if (given(slot) && !solved)
                  return (
                    <p key={slot} className="pruef-field">
                      {name}: <strong>{cardLabel(lineById(VORGABE_USER[v])!)}</strong> <span className="muted">({ui('pruef.profil.vorgabe')})</span>
                    </p>
                  );
                return (
                  <CardSelect
                    key={slot}
                    label={solved ? name : `${ui(SLOT_LABEL[v])}, ${name}`}
                    value={current ?? ''}
                    options={options([current]).filter((o) => o.value !== sibling || o.value === current)}
                    onChange={(c) => place(slot, c)}
                    solved={solved}
                  />
                );
              })}
            </li>
          );
        })}
      </ul>
      <CheckRow task="m6-profil" />
      {taskOpen(state, 'm6-irrtum') && <Irrtum />}
      {taskOpen(state, 'm6-herkunft') && <HerkunftBlock />}
    </div>
  );
}

/** Zeilen, die eine Vermutung widerlegen, aus den Daten berechnet. */
const IRRTUM_ZEILEN = SAMMELBAR.map((l) => l.id).filter((id) => checkTask('m6-irrtum', [`schlaf:${id}`], 'admin').status === 'ok');

function Irrtum() {
  const { state, act } = useGame();
  const id = useId();
  const solved = taskSolved(state, 'm6-irrtum');
  const [saved] = [...slotsOf(marksOf(state, 'm6-irrtum'))];
  // Vermutung und Zeile bilden zusammen einen Eintrag; bis beide gewählt sind, steht die Hälfte nur im Fenster.
  const [guess, setGuess] = useState<string>(saved?.[0] ?? '');
  const [line, setLine] = useState<string>(saved?.[1] ?? '');
  const update = (g: string, l: string) => {
    setGuess(g);
    setLine(l);
    act({ type: 'pruefPlace', task: 'm6-irrtum', slot: g || 'schlaf', card: g && l ? l : null });
  };
  const options = SAMMELBAR.filter((l) => state.clues.includes(clueOf(l.id)) || l.id === line).map((l) => ({ value: l.id, label: cardLabel(l) }));
  return (
    <section className="pruef-step" aria-labelledby={`${id}-t`}>
      <h4 id={`${id}-t`}>{ui('pruef.irrtum.titel')}</h4>
      {solved ? (
        <p>
          <s>{ui(GUESS.schlaf)}</s> <strong className="badge">{ui('pruef.falsch')}</strong>
        </p>
      ) : (
        <div role="radiogroup" aria-labelledby={`${id}-t`} className="pruef-options">
          {VERMUTUNGEN.map((v) => (
            <label key={v}>
              <input type="radio" name={id} checked={guess === v} onChange={() => update(v, line)} /> {ui(GUESS[v]).replace(/:$/, '')} {placeOf(v)}
            </label>
          ))}
        </div>
      )}
      {!solved && !IRRTUM_ZEILEN.some((z) => state.clues.includes(clueOf(z))) && <p className="muted">{ui('pruef.irrtum.sammeln')}</p>}
      <CardSelect label={ui('pruef.irrtum.weil').replace(/:$/, '')} value={solved ? (saved?.[1] ?? line) : line} options={options} onChange={(c) => update(guess, c ?? '')} solved={solved} />
      <CheckRow task="m6-irrtum" />
    </section>
  );
}
/** Der gefolgerte Ort steht nach dem Lösen des Profils fest. */
const placeOf = (v: Vermutung) => (v === 'schlaf' ? '' : (lineById(VORGABE_USER[v])?.place ?? ''));

function HerkunftBlock() {
  const { state } = useGame();
  const place = usePlace('m6-herkunft');
  const id = useId();
  const marks = slotsOf(marksFor(state, 'm6-herkunft'));
  const options = HERKUNFT.map((h) => ({ value: h, label: ui(`pruef.herkunft.${h}`) }));
  return (
    <section className="pruef-step" aria-labelledby={`${id}-t`}>
      <h4 id={`${id}-t`}>{ui('pruef.herkunft.titel')}</h4>
      <div className="pruef-grid">
        {(Object.keys(HERKUNFT_KARTEN) as HerkunftKarte[]).map((k) => (
          <CardSelect key={k} label={ui(`pruef.karte.${k}`)} value={marks.get(k) ?? ''} options={options} onChange={(c) => place(k, c)} solved={taskSolved(state, 'm6-herkunft')} />
        ))}
      </div>
      <CheckRow task="m6-herkunft" />
    </section>
  );
}

// ── Geldweg ──

function GeldwegView() {
  const { state } = useGame();
  const place = usePlace('m6-geldweg');
  const solved = taskSolved(state, 'm6-geldweg');
  const marks = slotsOf(marksFor(state, 'm6-geldweg'));
  const amounts = moneyPath();
  const euro = (n: string | number) => ui('pruef.geld.euro', { n: String(n) });
  const label = (p: string) => slotLabel(p);
  const amount = (p: Betragsplatz) =>
    // user bekommt die Beträge fertig; gelöst stehen sie in jedem Stil da, auch nach einem Stilwechsel.
    state.settings.style === 'user' || solved ? (
      <strong>{euro(amounts[p])}</strong>
    ) : (
      <CardSelect hideLabel label={`${label(p)}, ${ui('pruef.geld.betrag')}`} value={marks.get(p) ?? ''} options={BETRAGSKARTEN.map((b) => ({ value: b, label: euro(b) }))} onChange={(c) => place(p, c)} solved={false} />
    );
  const service = (p: Leistungsplatz) => (
    <CardSelect hideLabel label={label(p)} value={marks.get(p) ?? ''} options={LEISTUNGSKARTEN.map((k) => ({ value: k, label: ui(`pruef.geld.${k}`) }))} onChange={(c) => place(p, c)} solved={solved} />
  );
  return (
    <div className="pruef-panel">
      <h3>{ui('pruef.tab.geldweg')}</h3>
      <p className="badge pruef-note">{ui('pruef.geld.beispiel')}</p>
      <ol className="pruef-money">
        <li>
          {ui('pruef.geld.kringel')} {amount('kringel')} {ui('pruef.geld.fuer')} {service('kringel-wofuer')}
        </li>
        <li>
          {ui('pruef.geld.behaelt')} {amount('behaelt')}
        </li>
        <li>
          {ui('pruef.geld.planino')} {amount('planino')} {ui('pruef.geld.fuer')} {service('planino-wofuer')}
        </li>
        <li>
          {ui('pruef.geld.toni')} {service('toni-gibt')}
        </li>
        <li>
          {ui('pruef.geld.ohne')} {amount('ohne')}
        </li>
      </ol>
      <CheckRow task="m6-geldweg" />
    </div>
  );
}

// ── Schalter ──

/** Stellungen eines Schalters, von „viel“ nach „aus“. */
function positions(s: Schalter): Array<[number, UiKey]> {
  if (SCHALTER[s].max === 1) return [[1, 'pruef.stellung.an'], [0, 'pruef.stellung.aus']];
  return [[2, 'pruef.stellung.immer'], [1, s === 'standort' ? 'pruef.stellung.benutzen' : 'pruef.stellung.tags'], [0, 'pruef.stellung.aus']];
}

function SchalterView() {
  const { state, act } = useGame();
  const id = useId();
  const solved = state.flags.includes(M6.abfluss);
  const settings = settingsOf(state);
  const [run, setRun] = useState<TestRun | null>(null);
  const [stale, setStale] = useState(false);
  const resultRef = useRef<HTMLDivElement>(null);
  const summaryRef = useRef<HTMLParagraphElement>(null);
  useLayoutEffect(() => {
    if (run && resultRef.current) revealWithin(resultRef.current);
  }, [run]);
  // Mit dem gelungenen Probelauf verschwindet der Knopf: Fokus auf das Ergebnis.
  useLayoutEffect(() => {
    if (solved && run) summaryRef.current?.focus();
  }, [solved, run]);
  // Umgestellt wird auf dem test-handy; nach dem Lösen bleibt das Ergebnis auch ohne Anmeldung sichtbar.
  if (!solved && state.remote?.host !== 'test-handy') return <LoginNeeded />;
  const shown = solved ? runTest(settings) : run;
  const start = () => {
    setRun(runTest(settings));
    setStale(false);
    act({ type: 'probelauf' });
  };
  const summary = shown && ui('pruef.probelauf.stand', { n: String(shown.met), z: String(shown.leaking.length) });
  return (
    <div className="pruef-panel">
      <h3>{ui('pruef.tab.schalter')}</h3>
      <div className="pruef-grid">
        {SCHALTER_IDS.map((s) => (
          <fieldset key={s} className="pruef-switch">
            <legend>{ui(`pruef.schalter.${s}`)}</legend>
            {positions(s).map(([value, key]) =>
              solved ? (
                settings[s] === value && <strong key={value}>{ui(key)}</strong>
              ) : (
                <label key={value}>
                  <input
                    type="radio"
                    name={`${id}-${s}`}
                    checked={settings[s] === value}
                    onChange={() => {
                      act({ type: 'setDial', dial: dialId(s), value });
                      setStale(!!run);
                    }}
                  />{' '}
                  {ui(key)}
                </label>
              ),
            )}
          </fieldset>
        ))}
      </div>
      {!solved && (
        <div className="krypto-actions">
          <button type="button" className="btn primary" onClick={start}>
            {ui('pruef.probelauf')}
          </button>
        </div>
      )}
      <div ref={resultRef} className="pruef-result">
        {/* Angesagt wird nur die Zusammenfassung (D15); Banner und Listen stehen daneben zum Nachlesen. */}
        <p role="status" className="pruef-summary" ref={summaryRef} tabIndex={-1}>
          {solved ? `${ui('hack.m6')}. ${summary}` : stale ? ui('pruef.probelauf.alt') : summary}
        </p>
        {solved && (
          <div aria-hidden="true" className={state.settings.effects ? 'hack-banner term-hack glow3' : 'krypto-hack'}>
            {ui('hack.m6')}
          </div>
        )}
        {shown && !stale && (
          <>
            <h4>{ui('pruef.ziele')}</h4>
            <ul className="pruef-goals">
              {ZIELE.map((z) => (
                <li key={z}>
                  <span className={shown.goals[z] ? 'success' : 'muted'}>
                    <span aria-hidden="true">{shown.goals[z] ? '✔' : '○'}</span> {ui(shown.goals[z] ? 'pruef.ziel.ja' : 'pruef.ziel.nein')}:
                  </span>{' '}
                  {ui(`pruef.ziel.${z}`)}
                </li>
              ))}
            </ul>
            {shown.leaking.length > 0 && (
              <>
                <h4>{ui('pruef.abfluss')}</h4>
                <ul className="pruef-log mono" tabIndex={0} aria-label={ui('pruef.abfluss')}>
                  {shown.leaking.map((l) => (
                    <li key={l.id}>{logText(l)}</li>
                  ))}
                </ul>
              </>
            )}
            {solved && <p>{ui('pruef.mikrofon')}</p>}
          </>
        )}
      </div>
    </div>
  );
}

// ── Prüfbogen, Steckbriefe und Empfehlung ──

function BogenView() {
  const { state, act } = useGame();
  const t = useT();
  const place = usePlace('m6-bogen');
  const solved = taskSolved(state, 'm6-bogen');
  const marks = slotsOf(marksFor(state, 'm6-bogen'));
  const options = BOGEN_KARTEN.map((k) => ({ value: k, label: ui(`pruef.bogen.karte.${k}`) }));
  const chosen = EMPFEHLUNGEN.find((e) => state.flags.includes(wahlEvent(e)));
  return (
    <div className="pruef-panel">
      <h3>{ui('pruef.tab.bogen')}</h3>
      <ol className="pruef-list">
        {(['geld', 'wissen'] as const).map((q) => (
          <li key={q}>
            {ui(`pruef.bogen.${q}`)} <strong>{ui(`pruef.bogen.${q}.antwort`)}</strong>
          </li>
        ))}
        {(Object.keys(BOGEN) as BogenFrage[]).map((q) => (
          <li key={q}>
            {solved && <>{ui(`pruef.bogen.${q}`)} </>}
            <CardSelect hideLabel={solved} label={ui(`pruef.bogen.${q}`)} value={marks.get(q) ?? ''} options={options} onChange={(c) => place(q, c)} solved={solved} />
          </li>
        ))}
      </ol>
      <CheckRow task="m6-bogen" />
      {solved && (
        <section className="pruef-step" aria-label={ui('pruef.wahl.titel')}>
          <h4>{ui('pruef.wahl.titel')}</h4>
          <div className="pruef-choices">
            {EMPFEHLUNGEN.map((e) => (
              <article key={e} className="pruef-choice">
                <h5>{ui(`pruef.steckbrief.${e}.name`)}</h5>
                <p>{ui(`pruef.steckbrief.${e}`)}</p>
                <button type="button" className="btn" aria-pressed={chosen === e} aria-disabled={!!chosen} onClick={() => !chosen && act({ type: 'pruefWahl', app: e })}>
                  {t(`choice.m6-wahl-${e}`)}
                  {chosen === e && <strong> · {ui('pruef.wahl.gewaehlt')}</strong>}
                </button>
              </article>
            ))}
          </div>
          <div role="status">{chosen && <AushangM6 />}</div>
        </section>
      )}
    </div>
  );
}

const VIEW: Record<Ansicht, () => ReactNode> = { profil: ProfilView, geldweg: GeldwegView, schalter: SchalterView, bogen: BogenView };

export function PruefstandApp() {
  const { state } = useGame();
  const views = openViews(state);
  // Vorgewählt ist die neueste Ansicht; kommt später eine dazu, trägt ihr Reiter „Neu“, bis sie geöffnet wird.
  const [active, setActive] = useState<Ansicht | null>(views.at(-1) ?? null);
  const [seen, setSeen] = useState<Ansicht[]>(views);
  const root = useRef<HTMLDivElement>(null);
  const [jump, setJump] = useState(0);
  // „Weiter zu …“: Der gedrückte Knopf ist weg, der Fokus geht auf den neuen Reiter, und die Ansicht beginnt oben.
  useEffect(() => {
    if (!jump) return;
    const body = root.current?.closest('.window-body');
    if (body) body.scrollTop = 0;
    root.current?.querySelector<HTMLElement>('[role="tab"][aria-selected="true"]')?.focus({ preventScroll: true });
  }, [jump]);
  if (views.length === 0) return <p className="muted">{ui('pruef.leer')}</p>;
  const current = active && views.includes(active) ? active : views[views.length - 1];
  const View = VIEW[current];
  // Ist eine Ansicht dazugekommen, führt ein Knopf unten dorthin: Der neue Reiter liegt oft oben außerhalb des Bildes.
  const next = views.find((v) => v !== current && !seen.includes(v));
  const show = (v: Ansicht) => {
    setActive(v);
    setSeen((s) => (s.includes(v) ? s : [...s, v]));
  };
  return (
    <div ref={root}>
    <Tabs
      className="pruef"
      tabs={views}
      active={current}
      onSelect={show}
      label={ui('pruef.views')}
      tabLabel={(v) => ui(`pruef.tab.${v}`)}
      tabBadge={(v) => (v !== current && !seen.includes(v) ? <> <span className="badge">{ui('common.newBig')}</span></> : null)}
    >
      <View key={current} />
      {next && (
        <button
          type="button"
          className="btn primary"
          onClick={() => {
            show(next);
            setJump((n) => n + 1);
          }}
        >
          {ui('feed.goto', { tab: ui(`pruef.tab.${next}`) })}
        </button>
      )}
    </Tabs>
    </div>
  );
}

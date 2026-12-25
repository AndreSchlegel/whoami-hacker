import { useEffect, useId, useMemo, useRef, useState, type RefObject } from 'react';
import { GRENZE_TASK, GRENZEN_USER, LAMPEN, M9, bauDial, KARTE_TASK, RUNDE_DIAL, TESTZETTEL, ZETTEL_MAX } from '../../content/de/arcade';
import { useGame } from '../../engine/GameContext';
import { compare, recount, withinLimit } from '../../logic/arcade/judge';
import { DACH, DACH_DEMO, RULE_IDS, STANDARD } from '../../logic/arcade/levels';
import type { GameRun, Move, RuleCard, Rules } from '../../logic/arcade/types';
import { dialOf, marksOf } from '../../logic/registers';
import { ui } from '../../logic/text';
import { bauKarte, bauRegeln, kette, leseZahl, SCHRITTE, schrittVon, vorspiel, zahl, zuegeAn, type Schritt } from '../arcade/labor/logik';
import { Spielwerkstatt } from '../arcade/labor/Spielwerkstatt';
import { Ergebnis, Kopf, Lichterkette, Regler, Seite, testName, Testzettel, Weg, type Fahrt, type Urteil } from '../arcade/labor/teile';
import { ArcadeGame, ArcadeReplay } from '../arcade/lazy';
import { requestOpenApp } from '../bridge';

/**
 * App „Dachkatze“ (Mission 9, add-mission-9-der-cheat): links der eigene Rechner, rechts der Übungsserver, dazwischen reist
 * der Zettel. Gerechnet wird in `logic/arcade`, ob ein Schritt geschafft ist, sagt der Reducer. Ein geschaffter Schritt
 * bleibt stehen, bis man „Weiter“ drückt; das ist reiner Anzeigezustand, nach dem Neuladen gilt der Spielstand.
 */
interface AnsichtProps {
  /** Nächste Ansicht; `null`, solange der Schritt offen ist. */
  weiter: (() => void) | null;
  fokus: boolean;
  /** Zuletzt gefälschte Zahl dieser Sitzung; nach dem Neuladen die größte. */
  falsch: number;
  setFalsch: (n: number) => void;
}

/** Bewegt den Fokus auf das Ergebnis, wenn der gedrückte Knopf verschwindet. */
const zumErgebnis = (ref: RefObject<HTMLDivElement | null>) => ref.current?.focus({ preventScroll: true });

function Spielen({ weiter, fokus }: AnsichtProps) {
  const { act } = useGame();
  const [runde, setRunde] = useState<{ funken: number; n: number } | null>(null);
  const fertig = (run: GameRun) => {
    const funken = run.taken.length;
    // Wer nach der geschafften Runde noch einmal spielt, schickt einen neuen Zettel.
    if (weiter) act({ type: 'setDial', dial: RUNDE_DIAL, value: funken });
    else act({ type: 'arcadePlayed', moves: run.moves });
    setRunde({ funken, n: (runde?.n ?? 0) + 1 });
  };
  const text = !runde ? '' : runde.funken === 0 ? ui('labor.spielen.ok0') : runde.funken === 1 ? ui('labor.spielen.ok1') : ui('labor.spielen.ok', { n: String(runde.funken) });
  return (
    <>
      <Kopf text={ui('labor.spielen')} fokus={fokus} />
      <div className="labor-seiten labor-seiten--feld">
        <Seite art="rechner">
          <ArcadeGame level={DACH} rules={STANDARD} demo={DACH_DEMO} onDone={fertig} autoFocus />
        </Seite>
        <Weg funken={runde ? String(runde.funken) : null} fahrt="hin" n={runde?.n} />
        <Seite art="server">
          <Lichterkette kette={kette(runde?.funken ?? 0)} n={runde?.n} />
          {!runde && <p>{ui('labor.spielen.warten')}</p>}
        </Seite>
      </div>
      <Ergebnis text={text} n={runde?.n} weiter={weiter} />
    </>
  );
}

/** Getippte Zahl (admin, root) mit freundlicher Meldung bei Unfug. */
function ZahlFeld({ label, value, fehler, onChange, onEnter, breit = false }: { label: string; value: string; fehler: string; onChange: (t: string) => void; onEnter: () => void; breit?: boolean }) {
  const id = useId();
  return (
    <>
      <input
        type="text"
        inputMode="text"
        autoComplete="off"
        spellCheck={false}
        maxLength={12}
        className={`labor-zahl ${breit ? 'breit' : ''}`}
        aria-label={label}
        aria-invalid={fehler !== ''}
        aria-describedby={id}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') onEnter();
        }}
      />
      <span id={id} role="alert" className="labor-fehler">
        {fehler}
      </span>
    </>
  );
}

const ZETTEL_USER = [6, LAMPEN, ZETTEL_MAX, -5] as const;

function Faelschen({ weiter, fokus, setFalsch }: AnsichtProps) {
  const { state, act } = useGame();
  const user = state.settings.style === 'user';
  const echt = dialOf(state, RUNDE_DIAL);
  const [text, setText] = useState(String(echt));
  const [fehler, setFehler] = useState('');
  const [gesendet, setGesendet] = useState<{ funken: number; n: number } | null>(null);
  const [unterwegs, setUnterwegs] = useState(false);
  const gelesen = leseZahl(text);
  const waehle = (t: string) => {
    setText(t);
    setFehler('');
    setUnterwegs(false);
  };
  const senden = () => {
    if ('fehler' in gelesen) return setFehler(ui(`labor.zahl.${gelesen.fehler}`));
    const { n: funken } = gelesen;
    setFehler('');
    setUnterwegs(true);
    setGesendet({ funken, n: (gesendet?.n ?? 0) + 1 });
    if (funken !== echt) setFalsch(funken);
    act({ type: 'arcadeClaim', funken });
  };
  const k = kette(gesendet?.funken ?? echt);
  const f = gesendet?.funken ?? 0;
  const antwort = !gesendet
    ? ''
    : f === echt
      ? ui('labor.claim.echt')
      : f > LAMPEN
        ? ui('labor.claim.viel', { n: zahl(f) })
        : f < 0
          ? ui('labor.claim.minus', { n: zahl(f) })
          : ui(k.an === LAMPEN ? 'labor.claim.alle' : 'labor.claim.sonst');
  return (
    <>
      <Kopf text={ui('labor.faelschen')} fokus={fokus} />
      <div className="labor-seiten">
        <Seite art="rechner">
          <p>{ui('labor.faelschen.echt', { n: String(echt) })}</p>
          <div className="labor-schreiben">
            <code>funken =</code>
            {user ? (
              <div role="group" aria-label={ui('labor.faelschen.wahl')} className="labor-knoepfe">
                {ZETTEL_USER.map((n) => (
                  <button key={n} type="button" className={`btn ${text === String(n) ? 'active' : ''}`} aria-pressed={text === String(n)} onClick={() => waehle(String(n))}>
                    {zahl(n)}
                  </button>
                ))}
              </div>
            ) : (
              <ZahlFeld breit label={ui('labor.faelschen.wahl')} value={text} fehler={fehler} onChange={waehle} onEnter={senden} />
            )}
          </div>
          <button type="button" className={`btn ${weiter ? '' : 'primary'}`} onClick={senden}>
            {ui('labor.abschicken')}
          </button>
        </Seite>
        <Weg funken={'n' in gelesen ? zahl(gelesen.n) : '?'} fahrt={unterwegs ? 'hin' : 'liegt'} n={unterwegs ? gesendet?.n : 0} />
        <Seite art="server">
          <Lichterkette kette={k} n={gesendet?.n} />
        </Seite>
      </div>
      <Ergebnis text={antwort} n={gesendet?.n} weiter={weiter} />
    </>
  );
}

function Pruefkarte() {
  return (
    <p className="labor-pruefkarte">
      <span aria-hidden="true">✓</span>
      <span>
        <strong>{ui('labor.karte')}</strong> {ui('labor.karte.text')}
      </span>
      <span className="labor-drin">{ui('labor.karte.drin')}</span>
    </p>
  );
}

function Wohin({ weiter, fokus, falsch }: AnsichtProps) {
  const { state, act } = useGame();
  const imSpiel = state.flags.includes(M9.imSpiel);
  const amServer = state.flags.includes(M9.amServer);
  const echt = dialOf(state, RUNDE_DIAL);
  const [versuch, setVersuch] = useState<{ where: 'spiel' | 'server'; n: number } | null>(null);
  const ref = useRef<HTMLDivElement>(null);
  const bauen = (where: 'spiel' | 'server') => {
    setVersuch({ where, n: (versuch?.n ?? 0) + 1 });
    act({ type: 'arcadePlace', where });
    zumErgebnis(ref);
  };
  const fahrt: Fahrt = amServer ? 'prall' : imSpiel ? 'hin' : 'liegt';
  // Nach dem Neuladen steht der Satz zum eingebauten Ort wieder da.
  const text = amServer ? ui('labor.wohin.server', { n: zahl(ZETTEL_MAX) }) : imSpiel ? ui('labor.wohin.spiel') : '';
  return (
    <>
      <Kopf text={ui('labor.wohin')} fokus={fokus} />
      {!imSpiel && !amServer && (
        <p className="labor-pruefkarte lose">
          <strong>{ui('labor.karte')}</strong> {ui('labor.karte.text')}
        </p>
      )}
      <div className="labor-seiten">
        <Seite art="rechner">
          {imSpiel ? (
            <>
              <Pruefkarte />
              <ol className="labor-ablauf">
                <li>{ui('labor.spiel.1', { n: String(echt) })}</li>
                <li>{ui('labor.spiel.2', { n: zahl(ZETTEL_MAX) })}</li>
              </ol>
            </>
          ) : (
            <Steckplatz knopf={amServer ? null : ui('labor.karte.spiel')} onClick={() => bauen('spiel')} />
          )}
        </Seite>
        <Weg funken={zahl(ZETTEL_MAX)} fahrt={fahrt} n={versuch?.n} />
        <Seite art="server">
          {amServer ? <Pruefkarte /> : <Steckplatz knopf={ui('labor.karte.server')} onClick={() => bauen('server')} />}
          <Lichterkette kette={kette(imSpiel ? ZETTEL_MAX : falsch)} n={versuch?.where === 'spiel' ? versuch.n : 0} />
        </Seite>
      </div>
      <Ergebnis text={text} n={versuch?.n} weiter={weiter} fokusRef={ref} />
    </>
  );
}

function Steckplatz({ knopf, onClick }: { knopf: string | null; onClick: () => void }) {
  return (
    <div className="labor-steckplatz">
      <span className="muted">{ui('labor.karte.leer')}</span>
      {knopf && (
        <button type="button" className="btn" onClick={onClick}>
          {knopf}
        </button>
      )}
    </div>
  );
}

function Grenze({ weiter, fokus }: AnsichtProps) {
  const { state, act } = useGame();
  const user = state.settings.style === 'user';
  const [text, setText] = useState('');
  const [fehler, setFehler] = useState('');
  const [test, setTest] = useState<{ limit: number; n: number } | null>(null);
  const gesehen = marksOf(state, GRENZE_TASK);
  const testen = () => {
    const g = leseZahl(text);
    if ('fehler' in g) return setFehler(ui(user ? 'labor.grenze.waehlen' : `labor.zahl.${g.fehler}`));
    if (g.n < 0) return setFehler(ui('labor.zahl.minus'));
    setFehler('');
    setTest({ limit: g.n, n: (test?.n ?? 0) + 1 });
    act({ type: 'arcadeLimit', limit: g.n });
  };
  const urteile: Urteil[] | null = test && TESTZETTEL.map((z) => ({ ok: withinLimit(z, test.limit) }));
  const streng = test && TESTZETTEL.some((z) => z.ehrlich && !withinLimit(z, test.limit));
  const satz = test ? ui(streng ? 'labor.grenze.streng' : 'labor.grenze.locker', { n: zahl(test.limit) }) : '';
  return (
    <>
      <Kopf text={ui('labor.grenze')} fokus={fokus} />
      <div className="labor-seiten labor-seiten--tests">
        <section className="labor-seite" aria-label={ui('labor.test')}>
          <h4 className="labor-seite-name">{ui('labor.test')}</h4>
          <Testzettel urteile={urteile} n={test?.n} />
        </section>
        <Seite art="server">
          <p className="muted">{ui('labor.grenze.regel')}</p>
          <div className="labor-regel">
            <code>{ui('labor.grenze.wenn')}</code>
            {user ? (
              <span role="group" aria-label={ui('labor.grenze.zahl')} className="labor-knoepfe">
                {GRENZEN_USER.map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={`btn ${text === String(n) ? 'active' : ''}`}
                    aria-pressed={text === String(n)}
                    onClick={() => {
                      setText(String(n));
                      setFehler('');
                    }}
                  >
                    {n}
                  </button>
                ))}
              </span>
            ) : (
              <ZahlFeld
                label={ui('labor.grenze.zahl')}
                value={text}
                fehler={fehler}
                onChange={(t) => {
                  setText(t);
                  setFehler('');
                }}
                onEnter={testen}
              />
            )}
            <code>{ui('labor.grenze.dann')}</code>
          </div>
          {user && (
            <span role="alert" className="labor-fehler">
              {fehler}
            </span>
          )}
          <button type="button" className={`btn ${weiter ? '' : 'primary'}`} onClick={testen}>
            {ui('labor.testen')}
          </button>
          {gesehen.length > 0 && (
            <ul className="labor-gesehen" aria-label={ui('labor.grenze.gesehen')}>
              {(['streng', 'locker'] as const)
                .filter((g) => gesehen.includes(g))
                .map((g) => (
                  <li key={g}>{ui(`labor.grenze.gesehen.${g}`)}</li>
                ))}
            </ul>
          )}
        </Seite>
      </div>
      <Ergebnis text={weiter ? `${satz} ${ui('labor.grenze.fertig')}` : satz} n={test?.n} weiter={weiter} />
    </>
  );
}

function Nachspielen(p: AnsichtProps) {
  const { state } = useGame();
  // Wer nach dem Umlegen neu lädt, macht gleich mit der Gegenprobe weiter.
  const [probe, setProbe] = useState<'offen' | 'geladen' | 'weiter'>(() => (zuegeAn(state) ? 'geladen' : 'offen'));
  if (probe === 'offen') return <Umschalten fokus={p.fokus} onWeiter={() => setProbe('weiter')} />;
  return <Gegenprobe {...p} fokus={probe === 'weiter'} />;
}

const NACHGEZAEHLT: readonly Urteil[] = TESTZETTEL.map(recount);

function Umschalten({ fokus, onWeiter }: { fokus: boolean; onWeiter: () => void }) {
  const { state, act } = useGame();
  const an = zuegeAn(state);
  const [tipp, setTipp] = useState<string | null>(null);
  const [n, setN] = useState(0);
  const ref = useRef<HTMLDivElement>(null);
  return (
    <>
      <Kopf text={ui('labor.nachspielen')} fokus={fokus} />
      <div className="labor-seiten labor-seiten--tests">
        <section className="labor-seite" aria-label={ui('labor.test')}>
          <h4 className="labor-seite-name">{ui('labor.test')}</h4>
          <Testzettel urteile={an ? NACHGEZAEHLT : null} n={n} zuege={an} verdeckt={state.settings.style === 'root' && !an} />
        </section>
        <div className="labor-stapel">
          <Seite art="rechner">
            <fieldset className="labor-schalter">
              <legend>{ui('labor.schalter')}</legend>
              {(['ergebnis', 'zuege'] as const).map((w) => (
                <label key={w} className={`labor-wahl ${(w === 'zuege') === an ? 'an' : ''}`}>
                  <input
                    type="radio"
                    name="m9-schalter"
                    checked={(w === 'zuege') === an}
                    disabled={an && w === 'ergebnis'}
                    onChange={() => {
                      setN(1);
                      act({ type: 'arcadeMoves' });
                      zumErgebnis(ref);
                    }}
                  />
                  {ui(`labor.schalter.${w}`)}
                </label>
              ))}
            </fieldset>
            {state.settings.style === 'root' && !an && (
              <div role="group" aria-label={ui('labor.tipp')} className="labor-tipp">
                <p>{ui('labor.tipp')}</p>
                <div className="labor-knoepfe">
                  {TESTZETTEL.map((z) => (
                    <button key={z.id} type="button" className={`btn small ${tipp === testName(z) ? 'active' : ''}`} aria-pressed={tipp === testName(z)} onClick={() => setTipp(testName(z))}>
                      {testName(z)}
                    </button>
                  ))}
                </div>
              </div>
            )}
            {an && tipp && <p>{ui('labor.tipp.dein', { name: tipp })}</p>}
          </Seite>
          <Seite art="server">
            <p>{ui(an ? 'labor.schalter.an' : 'labor.schalter.server')}</p>
          </Seite>
        </div>
      </div>
      <Ergebnis text={an ? ui('labor.nachspielen.ok') : ''} n={n} weiter={an ? onWeiter : null} fokusRef={ref} />
    </>
  );
}

/** Sprungkraft der Gegenprobe: 1 bis 6 genügt, um den Unterschied zu sehen. */
const PROBE_MAX = 6;

function Gegenprobe({ weiter, fokus }: AnsichtProps) {
  const { act } = useGame();
  const [kraft, setKraft] = useState(STANDARD.sprungkraft);
  const rules = useMemo<Rules>(() => ({ ...STANDARD, sprungkraft: kraft }), [kraft]);
  const [runde, setRunde] = useState<{ rules: Rules; moves: readonly Move[]; funken: number } | null>(null);
  const [sendung, setSendung] = useState<{ rules: Rules; moves: readonly Move[]; n: number } | null>(null);
  const [zuEnde, setZuEnde] = useState(false);
  const zaehler = useRef(0);
  const sendenRef = useRef<HTMLButtonElement>(null);
  const serverRef = useRef<HTMLDivElement>(null);
  const laeuft = sendung !== null && !zuEnde;
  const vergleich = useMemo(() => sendung && compare(sendung.rules, sendung.moves), [sendung]);
  /** Neue Runde oder neuer Wert: Zettel und Satz der alten Sendung gelten nicht mehr. */
  const neu = () => {
    setRunde(null);
    setSendung(null);
    setZuEnde(false);
  };
  const senden = () => {
    if (!runde || laeuft) return;
    zaehler.current += 1;
    setSendung({ rules: runde.rules, moves: runde.moves, n: zaehler.current });
    setZuEnde(false);
    act({ type: 'arcadeSend', rules: runde.rules, moves: runde.moves });
  };
  // In kleinen Fenstern liegt der Knopf unter der Kante: nach der Runde heranholen.
  useEffect(() => {
    if (runde) sendenRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [runde]);
  // Untereinander läge die Geisterkatze sonst unter der Kante.
  useEffect(() => {
    if (sendung) serverRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [sendung]);
  const satz = () => {
    if (!vergleich) return !runde ? ui(kraft <= STANDARD.sprungkraft ? 'labor.probe.stell' : 'labor.probe.spielen') : runde.funken === 1 ? ui('labor.probe.fertig1') : ui('labor.probe.fertig', { n: String(runde.funken) });
    if (!zuEnde) return ui('labor.probe.laeuft');
    const { own, server, gebremst } = vergleich;
    if (gebremst && !server.done) return ui('labor.probe.ausgang');
    if (gebremst) return ui('labor.probe.nein', { du: String(own.taken.length), server: String(server.taken.length) });
    return ui('labor.probe.gleich');
  };
  const abgelehnt = zuEnde && vergleich?.gebremst === true;
  return (
    <>
      <Kopf text={ui('labor.probe')} fokus={fokus} />
      <div className="labor-seiten labor-seiten--probe">
        <Seite art="rechner">
          <div className="labor-werte">
            <Regler
              id="sprungkraft"
              value={kraft}
              max={PROBE_MAX}
              onChange={(n) => {
                setKraft(n);
                neu();
              }}
            />
            <code>sprungkraft = {kraft}</code>
          </div>
          {/* Neuer Wert, neue Runde: Sonst hätte eine Runde zwei Regeln, und die ließe sich nicht vergleichen. */}
          <ArcadeGame
            key={kraft}
            level={DACH}
            rules={rules}
            demo={vorspiel(rules)}
            onStep={(run) => {
              if (!run.done && (runde || sendung)) neu();
            }}
            onDone={(run) => setRunde({ rules, moves: run.moves, funken: run.taken.length })}
          />
          <button ref={sendenRef} type="button" className={`btn ${weiter && zuEnde ? '' : 'primary'}`} aria-disabled={!runde || laeuft} onClick={senden}>
            {ui('labor.probe.senden')}
          </button>
        </Seite>
        <Weg
          funken={sendung ? String(vergleich?.own.taken.length) : runde ? String(runde.funken) : null}
          zuege
          fahrt={!sendung ? 'liegt' : abgelehnt ? 'prall' : 'hin'}
          n={sendung ? sendung.n * 2 + Number(abgelehnt) : 0}
        />
        <Seite art="server">
          <div className="labor-werte" ref={serverRef}>
            <span>{ui('labor.probe.server')}</span>
            <code>sprungkraft = {STANDARD.sprungkraft}</code>
          </div>
          {sendung ? (
            <ArcadeReplay key={sendung.n} level={DACH} rules={STANDARD} moves={sendung.moves} label={ui('labor.probe.feld')} ghost onEnd={() => setZuEnde(true)} />
          ) : (
            <p className="labor-leer">{ui('labor.probe.warten')}</p>
          )}
        </Seite>
      </div>
      <Ergebnis text={satz()} n={(sendung?.n ?? 0) * 2 + Number(zuEnde)} weiter={laeuft ? null : weiter} />
    </>
  );
}

function Lampen({ fokus, falsch }: AnsichtProps) {
  return (
    <>
      <Kopf text={ui('labor.lampen')} fokus={fokus} />
      <Seite art="server">
        <div className="labor-lampenfrage">
          <Lichterkette kette={kette(falsch)} />
          <div>
            <p>{ui('labor.lampen.text')}</p>
            <button type="button" className="btn primary" onClick={() => requestOpenApp('chat')}>
              {ui('labor.lampen.chat')}
            </button>
          </div>
        </div>
      </Seite>
    </>
  );
}

function Werkstatt({ fokus }: AnsichtProps) {
  const { state, act } = useGame();
  // Nur neu, wenn sich Werte ändern: Eine neue Regel wirkt mitten in der Runde.
  const rules = useMemo(() => bauRegeln(state), [state.dials]);
  const card = useMemo(() => bauKarte(state), [state.marks]);
  const onRules = (next: Rules) =>
    RULE_IDS.forEach((id) => {
      if (next[id] !== rules[id]) act({ type: 'setDial', dial: bauDial(id), value: next[id] });
    });
  const onCard = (c: RuleCard | null) => act({ type: 'setMarks', task: KARTE_TASK, items: c ? [c.when, c.then] : [] });
  return (
    <>
      <Kopf text={ui('bau.titel')} fokus={fokus} />
      <Spielwerkstatt rules={rules} onRules={onRules} card={card} onCard={onCard} autoFocus />
    </>
  );
}

const ANSICHT: Record<Schritt, (p: AnsichtProps) => React.ReactNode> = {
  spielen: Spielen,
  zettel: Faelschen,
  wohin: Wohin,
  grenze: Grenze,
  nachspielen: Nachspielen,
  lampen: Lampen,
  werkstatt: Werkstatt,
};

export function DachkatzeApp() {
  const { state } = useGame();
  const stand = schrittVon(state);
  const [gezeigt, setGezeigt] = useState<Schritt>(stand);
  const [fokus, setFokus] = useState(false);
  const [falsch, setFalsch] = useState<number>(ZETTEL_MAX);
  // Nur der gerade geschaffte Schritt bleibt stehen; alles andere (Laden, Entscheidung im Chat) folgt dem Spielstand.
  const wartet = stand !== 'werkstatt' && SCHRITTE.indexOf(gezeigt) === SCHRITTE.indexOf(stand) - 1;
  const schritt = wartet ? gezeigt : stand;
  useEffect(() => {
    if (!wartet) setGezeigt(stand);
  }, [wartet, stand]);
  const Ansicht = ANSICHT[schritt];
  const weiter = () => {
    setFokus(true);
    setGezeigt(stand);
  };
  return (
    <div className="labor">
      <Ansicht key={schritt} weiter={wartet ? weiter : null} fokus={fokus} falsch={falsch} setFalsch={setFalsch} />
    </div>
  );
}

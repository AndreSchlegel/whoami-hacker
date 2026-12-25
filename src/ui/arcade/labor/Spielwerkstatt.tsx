import { useCallback, useEffect, useId, useState } from 'react';
import { THEN_IDS, WHEN_IDS } from '../../../content/de/arcade';
import { DACH, RULE_IDS, RULE_LIMITS, STANDARD } from '../../../logic/arcade/levels';
import type { GameRun, RuleCard, RuleId, Rules, ThenId, WhenId } from '../../../logic/arcade/types';
import { ui } from '../../../logic/text';
import { ArcadeGame } from '../lazy';
import { Regler } from './teile';

/**
 * Spielwerkstatt: vier Werte als Regler und als Codezeile, dazu eine Wenn-dann-Karte. Kein `useGame`: In der App hängt sie am
 * Spielstand, im Schnellstart an `SpielwerkstattOhneStand`.
 */
export interface SpielwerkstattProps {
  rules: Rules;
  onRules: (rules: Rules) => void;
  card: RuleCard | null;
  onCard: (card: RuleCard | null) => void;
  /** Fokus gleich ins Spielfeld: Pfeiltasten gehen sofort. */
  autoFocus?: boolean;
}

/** Zahl in der Codezeile. Beim Tippen gilt sie, sobald sie passt; sonst bleibt der alte Wert und ein Satz sagt, was geht. */
function CodeZahl({ id, value, gerade, onChange }: { id: RuleId; value: number; gerade: number | null; onChange: (n: number) => void }) {
  const [text, setText] = useState<string | null>(null);
  const hint = useId();
  const { min, max } = RULE_LIMITS[id];
  const passt = (t: string) => /^\d+$/.test(t.trim()) && Number(t) >= min && Number(t) <= max;
  const falsch = text !== null && text.trim() !== '' && !passt(text);
  const set = (n: number) => {
    setText(null);
    onChange(Math.min(max, Math.max(min, n)));
  };
  return (
    <div className="bau-code">
      <label className="bau-zeile">
        <code aria-hidden="true">{id} =</code>
        <span className="sr-only">{ui('bau.code', { name: ui(`bau.name.${id}`) })}</span>
        <input
          type="text"
          inputMode="numeric"
          autoComplete="off"
          maxLength={3}
          value={text ?? String(value)}
          aria-invalid={falsch}
          aria-describedby={hint}
          onFocus={(e) => e.target.select()}
          onChange={(e) => {
            setText(e.target.value);
            if (passt(e.target.value)) onChange(Number(e.target.value));
          }}
          onBlur={() => setText(null)}
          onKeyDown={(e) => {
            if (e.key !== 'ArrowUp' && e.key !== 'ArrowDown') return;
            e.preventDefault();
            set(value + (e.key === 'ArrowUp' ? 1 : -1));
          }}
        />
        {gerade !== null && <span className="bau-gerade">{ui('bau.gerade', { n: String(gerade) })}</span>}
      </label>
      <span id={hint} role="status" className="bau-hinweis">
        {falsch ? ui('bau.code.grenze', { name: id, min: String(min), max: String(max) }) : ''}
      </span>
    </div>
  );
}

function Karte({ card, onCard }: Pick<SpielwerkstattProps, 'card' | 'onCard'>) {
  // Eine halbe Karte gilt noch nicht und steht deshalb nur hier.
  const [wenn, setWenn] = useState<WhenId | ''>(card?.when ?? '');
  const [dann, setDann] = useState<ThenId | ''>(card?.then ?? '');
  const wahl = (when: WhenId | '', then: ThenId | '') => {
    setWenn(when);
    setDann(then);
    const next = when && then ? { when, then } : null;
    if (next || card) onCard(next);
  };
  return (
    <section className="bau-karte" aria-label={ui('bau.karte')}>
      <h4>{ui('bau.karte')}</h4>
      <div className="bau-wahl">
        <label>
          <span>{ui('bau.wenn')}</span>
          <select value={wenn} onChange={(e) => wahl(e.target.value as WhenId | '', dann)}>
            <option value="">{ui('bau.keine')}</option>
            {WHEN_IDS.map((w) => (
              <option key={w} value={w}>
                {ui(`bau.wenn.${w}`)}
              </option>
            ))}
          </select>
        </label>
        <label>
          <span>{ui('bau.dann')}</span>
          <select value={dann} onChange={(e) => wahl(wenn, e.target.value as ThenId | '')}>
            <option value="">{ui('bau.keine')}</option>
            {THEN_IDS.map((t) => (
              <option key={t} value={t}>
                {ui(`bau.dann.${t}`)}
              </option>
            ))}
          </select>
        </label>
      </div>
      <code className={`bau-regel ${wenn && dann ? '' : 'leer'}`}>{ui('bau.zeile', { wenn: wenn || '…', dann: dann ? ui(`bau.zeile.${dann}`) : '…' })}</code>
    </section>
  );
}

export function Spielwerkstatt({ rules, onRules, card, onCard, autoFocus }: SpielwerkstattProps) {
  /** Werte der laufenden Runde: Eine Karte darf sie ändern, ohne die eingestellten zu überschreiben. */
  const [jetzt, setJetzt] = useState<Rules | null>(null);
  const [zurueck, setZurueck] = useState(0);
  useEffect(() => setJetzt(null), [rules, card]);
  const onStep = useCallback((run: GameRun) => setJetzt(run.done ? null : run.rules), []);
  const onRestart = useCallback(() => setJetzt(null), []);
  const wieNeu = !card && RULE_IDS.every((id) => rules[id] === STANDARD[id]);
  const set = (id: RuleId, n: number) => {
    if (n !== rules[id]) onRules({ ...rules, [id]: n });
  };
  return (
    <div className="bau">
      <div className="bau-innen">
        <div className="bau-feld">
          {/* Ohne Vorspielen: Eine andere fertige Runde begänne von vorn, hier soll jede Änderung mitten im Spiel wirken. */}
          <ArcadeGame level={DACH} rules={rules} card={card} onStep={onStep} onRestart={onRestart} autoFocus={autoFocus} />
        </div>
        <div className="bau-werte">
          <section aria-label={ui('bau.werte')} className="bau-regler">
            {RULE_IDS.map((id) => (
              <div key={id} className="bau-wert">
                <Regler id={id} value={rules[id]} onChange={(n) => set(id, n)} />
                <CodeZahl id={id} value={rules[id]} gerade={jetzt && jetzt[id] !== rules[id] ? jetzt[id] : null} onChange={(n) => set(id, n)} />
              </div>
            ))}
          </section>
          <Karte key={zurueck} card={card} onCard={onCard} />
          <div className="bau-zurueck">
            <button
              type="button"
              className="btn"
              onClick={() => {
                onRules(STANDARD);
                onCard(null);
                setZurueck((n) => n + 1);
              }}
            >
              {ui('bau.zurueck')}
            </button>
            <span role="status">{zurueck > 0 && wieNeu && <span key={zurueck}>{ui('bau.zurueck.ok')}</span>}</span>
          </div>
        </div>
        <ul className="bau-ideen" aria-label={ui('bau.ideen')}>
          <li>{ui('bau.idee.1')}</li>
          <li>{ui('bau.idee.2')}</li>
          <li>{ui('bau.idee.3')}</li>
        </ul>
      </div>
    </div>
  );
}

/** Für den Schnellstart: eigener Zustand, nichts wird gespeichert. */
export function SpielwerkstattOhneStand() {
  const [rules, setRules] = useState<Rules>(STANDARD);
  const [card, setCard] = useState<RuleCard | null>(null);
  return <Spielwerkstatt rules={rules} onRules={setRules} card={card} onCard={setCard} />;
}

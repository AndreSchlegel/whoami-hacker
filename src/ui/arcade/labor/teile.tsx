import { useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { LAMPEN, PIXEL_LAMPEN, TESTZETTEL, type TestSlip } from '../../../content/de/arcade';
import { RULE_LIMITS } from '../../../logic/arcade/levels';
import type { RuleId } from '../../../logic/arcade/types';
import { ui } from '../../../logic/text';
import { Art } from '../../art/Art';
import { revealWithin } from '../../scrollWithin';
import { zahl, type Kette } from './logik';

/** Bausteine der App „Dachkatze“: zwei Seiten, der Weg dazwischen, Lichterkette, Testzettel, Regler. */

/** Überschrift eines Schritts. Nach „Weiter“ bekommt sie den Fokus, weil der gedrückte Knopf verschwindet. */
export function Kopf({ text, fokus = false }: { text: string; fokus?: boolean }) {
  const ref = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (!fokus || !ref.current) return;
    const body = ref.current.closest('.window-body');
    if (body) body.scrollTop = 0;
    ref.current.focus({ preventScroll: true });
    // Nur beim Erscheinen.
  }, []);
  return (
    <h3 ref={ref} tabIndex={-1} className="labor-kopf">
      {text}
    </h3>
  );
}

export function Seite({ art, children }: { art: 'rechner' | 'server'; children: ReactNode }) {
  const name = ui(`labor.${art}`);
  return (
    <section className={`labor-seite labor-seite--${art}`} aria-label={name}>
      <h4 className="labor-seite-name">
        <Art w={32} h={28} tone={art === 'server' ? 'violet' : 'cyan'} className="labor-geraet">
          {art === 'server' ? (
            <>
              <path className="art-main" d="M5 3h22v9H5zM5 16h22v9H5z" />
              <path className="art-second" d="M10 7.5h.01M10 20.5h.01M17 7.5h5M17 20.5h5" />
            </>
          ) : (
            <>
              <path className="art-main" d="M6 4h20v14H6z" />
              <path className="art-second" d="M2 24h28M12 11h8" />
            </>
          )}
        </Art>
        {name}
      </h4>
      {children}
    </section>
  );
}

export type Fahrt = 'liegt' | 'hin' | 'prall';

/** Der Weg zum Server mit dem Zettel. `n` lässt ihn erneut losfahren; ohne Effekte steht er gleich am Ende. */
export function Weg({ funken, fahrt, n = 0, zuege = false }: { funken: string | null; fahrt: Fahrt; n?: number; zuege?: boolean }) {
  return (
    <div className={`labor-weg labor-weg--${fahrt}`} role="group" aria-label={ui('labor.weg')}>
      {funken !== null && (
        <div className="labor-zettel" key={n}>
          <span className="labor-zettel-name">{ui('labor.zettel')}</span>
          <code>
            funken = <b>{funken}</b>
          </code>
          {zuege && <span className="labor-zettel-zuege">{ui('labor.zettel.zuege')}</span>}
          <span className="labor-zettel-lage">
            <span aria-hidden="true">{fahrt === 'hin' ? '✓ ' : fahrt === 'prall' ? '✗ ' : ''}</span>
            {ui(`labor.weg.${fahrt}`)}
          </span>
        </div>
      )}
    </div>
  );
}

const REIHE = 10;
/** 40 Lampen in vier Bögen. Pixels Lampen tragen ein P, solange man sie noch unterscheiden kann. */
export function Lichterkette({ kette, n = 0 }: { kette: Kette; n?: number }) {
  const { an, erkennbar } = kette;
  const du = an - PIXEL_LAMPEN;
  const satz = erkennbar
    ? du > 0
      ? ui('labor.kette.beide', { n: String(an), pixel: String(PIXEL_LAMPEN), du: String(du) })
      : ui('labor.kette.pixel', { n: String(an) })
    : ui(an === LAMPEN ? 'labor.kette.alle' : 'labor.kette.weniger', { n: String(an) });
  return (
    <figure className="labor-kette" aria-label={ui('labor.kette')}>
      <Art w={320} h={164} className="labor-lampen">
        {Array.from({ length: LAMPEN / REIHE }, (_, r) => (
          <path key={r} className="art-env" d={`M4 ${10 + r * 39}q156 24 312 0`} />
        ))}
        {/* Erst nach einem Zettel gehen Lampen an; beim Öffnen brennen sie schon. */}
        <g key={n} className={n > 0 ? 'frisch' : ''}>
          {Array.from({ length: LAMPEN }, (_, i) => {
            const t = ((i % REIHE) + 0.5) / REIHE;
            const x = 4 + 312 * t;
            const y = 10 + Math.floor(i / REIHE) * 39 + 48 * t * (1 - t);
            const pixel = erkennbar && i < PIXEL_LAMPEN;
            return (
              <g key={i} className={`lampe ${i < an ? 'an' : ''} ${pixel ? 'pixel' : ''}`} data-an={i < an}>
                <path className="lampe-fassung" d={`M${x - 3} ${y}h6v5h-6z`} />
                <circle cx={x} cy={y + 13} r="8.5" />
                {pixel && (
                  <text x={x} y={y + 17} textAnchor="middle">
                    P
                  </text>
                )}
              </g>
            );
          })}
        </g>
      </Art>
      <figcaption>{satz}</figcaption>
    </figure>
  );
}

/** Ergebnis eines Versuchs mit „Weiter“, sobald der Schritt geschafft ist. `n` sagt auch denselben Satz neu an. */
export function Ergebnis({ text, n = 0, weiter, fokusRef }: { text: string; n?: number; weiter?: (() => void) | null; fokusRef?: RefObject<HTMLDivElement | null> }) {
  const own = useRef<HTMLDivElement>(null);
  const ref = fokusRef ?? own;
  useEffect(() => {
    if (n > 0 && ref.current) revealWithin(ref.current);
  }, [n, weiter === null, ref]);
  return (
    <div className="labor-ergebnis" ref={ref} tabIndex={-1}>
      <p role="status">
        <span key={n}>{text}</span>
      </p>
      {weiter && (
        <button type="button" className="btn primary" onClick={weiter}>
          {ui('common.next')}
        </button>
      )}
    </div>
  );
}

export interface Urteil {
  ok: boolean;
  /** Vom Server nachgezählte Funken; `null`: ohne Züge gibt es nichts zu zählen. Fehlt bei der Grenze. */
  funken?: number | null;
}
export const testName = (z: TestSlip): string => ui(`labor.test.${z.id}`);

/** Die vier Testzettel mit Herkunft und Urteil. Zeichen und Wort, nie nur Farbe. */
export function Testzettel({ urteile, n = 0, zuege = false, verdeckt = false }: { urteile: readonly Urteil[] | null; n?: number; zuege?: boolean; /** Herkunft verschweigen, solange jemand tippen darf. */ verdeckt?: boolean }) {
  return (
    <ul className="labor-tests" aria-label={ui('labor.test')}>
      {TESTZETTEL.map((z, i) => {
        const u = urteile?.[i];
        const richtig = u?.ok === z.ehrlich;
        return (
          <li key={z.id} className={`labor-test ${u ? (richtig ? 'richtig' : 'daneben') : ''}`}>
            <span className="labor-test-kopf">
              <strong>{testName(z)}</strong>
              {!verdeckt && <span className="labor-herkunft">{ui(z.ehrlich ? 'labor.test.ehrlich' : 'labor.test.falsch')}</span>}
            </span>
            <code>funken = {zahl(z.funken)}</code>
            {zuege && u && <span>{u.funken === null || u.funken === undefined ? ui('labor.zaehlt.nichts') : ui('labor.zaehlt', { n: String(u.funken) })}</span>}
            {u ? (
              <span className="labor-urteil" key={n}>
                <span>
                  → {ui(u.ok ? 'labor.test.ja' : 'labor.test.nein')}
                </span>
                <strong className={richtig ? 'success' : 'error'}>
                  <span aria-hidden="true">{richtig ? '✓ ' : '✗ '}</span>
                  {ui(richtig ? 'labor.test.richtig' : 'labor.test.daneben')}
                </strong>
              </span>
            ) : (
              <span className="muted">{ui('labor.test.offen')}</span>
            )}
          </li>
        );
      })}
    </ul>
  );
}

/** Regler für einen Wert des Spiels: natives Schiebefeld, also Pfeiltasten, Pos1 und Ende. */
export function Regler({ id, value, max = RULE_LIMITS[id].max, onChange }: { id: RuleId; value: number; max?: number; onChange: (n: number) => void }) {
  return (
    <label className="labor-regler">
      <span>{ui(`bau.name.${id}`)}</span>
      <input type="range" min={RULE_LIMITS[id].min} max={max} step={1} value={value} onChange={(e) => onChange(Number(e.target.value))} />
    </label>
  );
}

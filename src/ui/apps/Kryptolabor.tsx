import { LexButton } from '../lexikon';
import { CRYPTO_TAB_TERMS } from '../../content/de/lexikon-verweise';
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react';
import { LoginNeeded } from '../LoginNeeded';
import { useGame } from '../../engine/GameContext';
import { ui } from '../../logic/text';
import { caesarShift, practiceChecksum } from '../../logic/crypto';
import { displayPath, findNode, visiblePath } from '../../logic/fs';
import { renderTermLine } from '../../logic/terminal';
import { SECRET_MASK } from '../../logic/cryptoCommands';
import { HOSTS } from '../../content/de/agpc';
import { CLUES } from '../../content/de/clues';
import { CLUE_CHECKSUM, CLUE_KEY, CRYPTO_FILES, cryptoFileByPath } from '../../content/de/uebergabe';
import type { GameState, TermLine } from '../../engine/types';
import { Tabs } from '../Tabs';
import { LockArt } from '../art/LockArt';
import { revealWithin } from '../scrollWithin';
import { LineView } from './Terminal';

type Tab = 'caesar' | 'freq' | 'hash' | 'key';
/** Reiter und der Befehl, der ihn freischaltet (design.md A6: keine gesperrten Platzhalter). */
const TAB_CMD: Record<Tab, string> = { caesar: 'caesar', freq: 'haeufigkeit', hash: 'pruefsumme', key: 'entschluessele' };
const TAB_ORDER: Tab[] = ['caesar', 'freq', 'hash', 'key'];
const TAB_LABEL: Record<Tab, Parameters<typeof ui>[0]> = { caesar: 'krypto.tab.caesar', freq: 'krypto.tab.freq', hash: 'krypto.tab.hash', key: 'krypto.tab.key' };

/** Satz für die Vorführung „Ein Buchstabe ändert alles“ und zwei Abwandlungen mit je einem anderen Buchstaben. */
export const DEMO_SENTENCES = ['Die Kiste ist super', 'Die Liste ist super', 'Die Kiste ist supar'] as const;
const CHECKSUM_RE = /^[0-9A-Fa-f]{0,4}(?:-[0-9A-Fa-f]{0,4})?$/;
const LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
/** Zeilen, deren Text als Ein-Satz-Meldung in die Live-Region darf (Ergebnis statt Ausgabe). */
const RESULT_KEYS = new Set(['hash.match', 'hash.diff', 'hash.format', 'decrypt.wrong', 'decrypt.unverified', 'decrypt.notEncrypted', 'decrypt.noCard', 'decrypt.mismatch', 'crypto.usage', 'crypto.shiftRange', 'crypto.notText', 'crypto.hack']);

interface LabFile {
  id: string;
  path: string;
  name: string;
  /** Pfad für den Befehl, unabhängig vom aktuellen Ordner. */
  arg: string;
}

/** Sichtbare Dateien der Übergabe für einen Reiter (nur Inhaltsdaten, nur mit gesetztem Flag). */
function labFiles(state: GameState, kind: 'cipher' | 'blob'): LabFile[] {
  const host = state.remote ? HOSTS[state.remote.host] : undefined;
  if (!host) return [];
  return CRYPTO_FILES.flatMap((f) => {
    const node = findNode(host.root, f.path);
    if (!node || !visiblePath(host.root, f.path, state.flags)) return [];
    if (kind === 'cipher' ? f.shift === undefined : !node.blob) return [];
    return [{ id: f.id, path: f.path, name: node.name, arg: displayPath(f.path, host.home) }];
  });
}

function FileSelect({ files, value, onChange }: { files: LabFile[]; value: string; onChange: (id: string) => void }) {
  if (files.length === 0) return <p className="muted">{ui('krypto.noFile')}</p>;
  return (
    <label className="krypto-field">
      {ui('krypto.file')}{' '}
      <select value={value} onChange={(e) => onChange(e.target.value)}>
        {files.map((f) => (
          <option key={f.id} value={f.id}>
            {f.arg}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Verschiebung als Drehfeld (`spinbutton`): Pfeiltasten, Bild-Tasten, Pos1 = 0, Ende = 25. Kein Freitext. */
function ShiftSpinner({ value, onChange, onEnter }: { value: number; onChange: (n: number) => void; onEnter: () => void }) {
  const set = (n: number) => onChange(((n % 26) + 26) % 26);
  const onKey = (e: KeyboardEvent) => {
    // Enter wendet an (Spec: „Pfeiltasten … und Enter“, Review Kann 4).
    if (e.key === 'Enter') {
      e.preventDefault();
      onEnter();
      return;
    }
    const next =
      e.key === 'ArrowUp' || e.key === 'ArrowRight' ? value + 1
      : e.key === 'ArrowDown' || e.key === 'ArrowLeft' ? value - 1
      : e.key === 'PageUp' ? value + 5
      : e.key === 'PageDown' ? value - 5
      : e.key === 'Home' ? 0
      : e.key === 'End' ? 25
      : null;
    if (next === null) return;
    e.preventDefault();
    set(next);
  };
  return (
    <div className="krypto-spin">
      <button type="button" className="btn small" aria-label={ui('krypto.shiftDown')} onClick={() => set(value - 1)}>
        −
      </button>
      <div role="spinbutton" tabIndex={0} aria-label={ui('krypto.shift')} aria-valuemin={0} aria-valuemax={25} aria-valuenow={value} aria-valuetext={`${value}, ${ui('krypto.mapping', { a: 'A', b: LETTERS[value] })}`} className="krypto-spin-value mono" onKeyDown={onKey}>
        {value}
      </div>
      <button type="button" className="btn small" aria-label={ui('krypto.shiftUp')} onClick={() => set(value + 1)}>
        +
      </button>
    </div>
  );
}

/** Geometrie des Rads (viewBox 200 × 200): Der innere Ring hat Platz für 26 Buchstaben in 10er-Schrift (Befund B2). */
export const WHEEL = { c: 100, outer: 98, inner: 70, plainR: 85, cipherR: 56 } as const;

const STEP = 360 / 26;

/**
 * Caesar-Rad als Grafik, nur für Sehende: außen Klartext, innen um `shift` verschoben. Für Screenreader verborgen
 * (Hülle und SVG `aria-hidden`, Buchstaben ohne Rolle), gleichwertig ist der Satz „A wird zu …“ (Befund B1).
 * Der innere Ring lässt sich mit Maus, Stift oder Finger ziehen und rastet beim Loslassen ein. Das ist nur ein
 * zusätzlicher Weg: Drehfeld, Knöpfe und Tasten können dasselbe.
 */
function Wheel({ shift, onChange }: { shift: number; onChange: (n: number) => void }) {
  /** Stellung während des Ziehens, in Buchstaben und mit Bruchteil; sonst null. */
  const [turn, setTurn] = useState<number | null>(null);
  const drag = useRef<{ id: number; angle: number; pos: number } | null>(null);
  const angleOf = (e: PointerEvent<SVGSVGElement>) => {
    const b = e.currentTarget.getBoundingClientRect();
    return (Math.atan2(e.clientY - (b.top + b.height / 2), e.clientX - (b.left + b.width / 2)) * 180) / Math.PI;
  };
  const onDown = (e: PointerEvent<SVGSVGElement>) => {
    if (drag.current || e.button !== 0) return;
    drag.current = { id: e.pointerId, angle: angleOf(e), pos: shift };
    e.currentTarget.setPointerCapture?.(e.pointerId);
    setTurn(shift);
  };
  const onMove = (e: PointerEvent<SVGSVGElement>) => {
    const d = drag.current;
    if (!d || d.id !== e.pointerId) return;
    const angle = angleOf(e);
    // Kleinster Weg zwischen zwei Messungen, damit der Sprung bei ±180° nicht zurückdreht.
    const by = ((((angle - d.angle + 180) % 360) + 360) % 360) - 180;
    d.angle = angle;
    // Gegen den Uhrzeigersinn wandert der nächste Buchstabe unter das A.
    d.pos -= by / STEP;
    setTurn(d.pos);
    const next = ((Math.round(d.pos) % 26) + 26) % 26;
    if (next !== shift) onChange(next);
  };
  const onEnd = (e: PointerEvent<SVGSVGElement>) => {
    if (drag.current?.id !== e.pointerId) return;
    drag.current = null;
    setTurn(null);
  };
  const ring = (r: number, offset: number, cls: string) =>
    [...LETTERS].map((ch, i) => {
      const a = ((i - offset) * STEP - 90) * (Math.PI / 180);
      return (
        <text key={`${cls}${ch}`} x={WHEEL.c + r * Math.cos(a)} y={WHEEL.c + r * Math.sin(a)} className={cls} textAnchor="middle" dominantBaseline="central">
          {ch}
        </text>
      );
    });
  return (
    <div className="krypto-wheel" aria-hidden="true">
      <svg viewBox="0 0 200 200" aria-hidden="true" focusable="false" role="presentation" className={turn === null ? undefined : 'turning'} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={onEnd} onPointerCancel={onEnd} onLostPointerCapture={onEnd}>
        <circle cx={WHEEL.c} cy={WHEEL.c} r={WHEEL.outer} className="wheel-outer" />
        <circle cx={WHEEL.c} cy={WHEEL.c} r={WHEEL.inner} className="wheel-inner" />
        {ring(WHEEL.plainR, 0, 'wheel-plain')}
        {ring(WHEEL.cipherR, turn ?? shift, 'wheel-cipher')}
        <path className="wheel-grip" d="M74 108a28 28 0 1 1 52 0M65 101l9 8 6-10M135 101l-9 8-6-10" />
      </svg>
    </div>
  );
}

/**
 * Erste Zeile der Datei, Buchstabe über Buchstabe: oben der Geheimtext, darunter dieselbe Stelle zurückgeschoben. Jedes
 * Wort bleibt zusammen, damit die Zeilen auch umbrochen ausgerichtet sind. Screenreader bekommen beide Zeilen als Text.
 */
function LiveText({ text, shift, preview }: { text: string; shift: number; preview: boolean }) {
  const plain = caesarShift(text, -shift);
  const plainLabel = ui('krypto.live.plain', { n: String(shift) });
  let at = 0;
  return (
    <div className="krypto-live">
      <p className="sr-only">
        {ui('krypto.live.cipher')}: {text}
      </p>
      {preview && (
        <p className="sr-only">
          {plainLabel}: {plain}
        </p>
      )}
      <div aria-hidden="true">
        <p className="krypto-live-label cipher">{ui('krypto.live.cipher')}</p>
        <div className="krypto-words mono">
          {text.split(' ').map((word, w) => {
            const start = at;
            at += word.length + 1;
            return (
              <span key={w} className="krypto-word">
                {[...word].map((ch, i) => (
                  <span key={i} className="krypto-cell">
                    <span className="cipher">{ch}</span>
                    {/* Neuer Schlüssel je Buchstabe: So kippt genau, was sich ändert. */}
                    {preview && (
                      <span key={plain[start + i]} className="plain">
                        {plain[start + i]}
                      </span>
                    )}
                  </span>
                ))}
              </span>
            );
          })}
        </div>
        {preview && <p className="krypto-live-label">{plainLabel}</p>}
      </div>
    </div>
  );
}

/** Wer im Labor etwas tut, sieht genau den Block der eigenen Aktion – auch wenn danach im Terminal getippt wird. */
function useLabRunner() {
  const { state, act } = useGame();
  const [shown, setShown] = useState<{ n: number; cmd: string; lines: TermLine[] } | null>(null);
  const pending = useRef<{ cmd: string; before: Set<TermLine> } | null>(null);
  useEffect(() => {
    const p = pending.current;
    if (!p) return;
    pending.current = null;
    const lines = state.terminal.lines.filter((l) => !p.before.has(l));
    setShown((old) => ({ n: (old?.n ?? 0) + 1, cmd: p.cmd, lines }));
  }, [state.terminal.lines]);
  const run = (cmd: string) => {
    pending.current = { cmd, before: new Set(state.terminal.lines) };
    act({ type: 'terminalRun', raw: cmd });
  };
  return { shown, run };
}

/** Ein Satz für die Live-Region: das Ergebnis, sonst der Hinweis auf „Ausgabe“. */
function liveSentence(lines: TermLine[]): string {
  const out = lines.filter((l) => l.kind !== 'in');
  // Der Lernschritt als Satz (crypto-lab, „Häufigkeit mit Screenreader“): häufigster Buchstabe bzw. ob Caesar passt.
  const top = out.find((l) => l.key === 'freq.row');
  if (top) return ui('krypto.live.freq', { letter: top.params?.letter ?? '' });
  const line = out.find((l) => l.key === 'caesar.line');
  if (line?.params) {
    const def = cryptoFileByPath(line.params.file ?? '');
    const n = line.params.shift ?? '';
    return ui(def?.shift === Number(n) ? 'krypto.live.caesarRead' : 'krypto.live.caesarTry', { n });
  }
  const sum = out.find((l) => l.key === 'hash.value');
  if (sum && !out.some((l) => l.key === 'hash.match' || l.key === 'hash.diff')) return ui('krypto.live.sum', { sum: sum.params?.sum ?? '' });
  const result = [...out].reverse().find((l) => RESULT_KEYS.has(l.key) || l.kind === 'err');
  if (!result) return ui('krypto.live.done');
  const text = renderTermLine(result);
  return text.split(/(?<=[.!?])\s/)[0];
}

export function KryptolaborApp() {
  const { state } = useGame();
  const tabs = TAB_ORDER.filter((t) => state.commands.includes(TAB_CMD[t]));
  const [tab, setTab] = useState<Tab>('caesar');
  const { shown, run } = useLabRunner();
  const outputRef = useRef<HTMLElement>(null);
  // Das Ergebnis der eigenen Aktion in Sicht holen, sonst läuft das Einblenden unter dem Fensterrand ab.
  useLayoutEffect(() => {
    if (shown && outputRef.current) revealWithin(outputRef.current);
  }, [shown]);
  const cipherFiles = labFiles(state, 'cipher');
  const blobFiles = labFiles(state, 'blob');
  const [cipherId, setCipherId] = useState('');
  const [blobId, setBlobId] = useState('');
  const [keyId, setKeyId] = useState('');
  const [shift, setShift] = useState(0);
  const [expected, setExpected] = useState('');
  const [demo, setDemo] = useState(0);
  const host = state.remote ? HOSTS[state.remote.host] : undefined;
  if (!host) return <LoginNeeded />;
  if (tabs.length === 0) return <p className="muted">{ui('crypto.empty')}</p>;

  const cipher = cipherFiles.find((f) => f.id === cipherId) ?? cipherFiles[0];
  const blob = blobFiles.find((f) => f.id === blobId) ?? blobFiles[0];
  // Reiter „Schlüssel“: nur geprüfte Dateien, eigene Auswahl (Review Kann 6).
  const keyFiles = blobFiles.filter((f) => state.crypto?.verified.includes(f.id));
  const keyFile = keyFiles.find((f) => f.id === keyId) ?? keyFiles[0];
  const cipherNode = cipher ? findNode(host.root, cipher.path) : undefined;
  const firstLine = cipherNode?.lines?.[0]?.text ?? '';
  const boardSum = state.clues.includes(CLUE_CHECKSUM) ? (CLUES[CLUE_CHECKSUM]?.label.match(/[0-9A-F]{4}-[0-9A-F]{4}/)?.[0] ?? null) : null;
  const hasKey = state.clues.includes(CLUE_KEY);
  const valueOk = /^[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}$/.test(expected);

  const current: Tab = tabs.includes(tab) ? tab : tabs[0];
  const panel = (): ReactNode => {
    switch (current) {
      case 'caesar':
        return (
          <div className="krypto-panel">
            <FileSelect files={cipherFiles} value={cipher?.id ?? ''} onChange={setCipherId} />
            <div className="krypto-caesar">
              <Wheel shift={shift} onChange={setShift} />
              <div className="krypto-turn">
                <ShiftSpinner value={shift} onChange={setShift} onEnter={() => cipher && run(`caesar ${shift} ${cipher.arg}`)} />
                <p>{ui('krypto.mapping', { a: 'A', b: LETTERS[shift] })}</p>
                <button type="button" className="btn primary" disabled={!cipher} onClick={() => cipher && run(`caesar ${shift} ${cipher.arg}`)}>
                  {ui('krypto.apply')}
                </button>
              </div>
            </div>
            {/* root sieht nur den Geheimtext und dreht nach eigener Rechnung. */}
            {cipher && <LiveText text={firstLine} shift={shift} preview={state.settings.style !== 'root'} />}
            <div className="krypto-actions krypto-all">
              <button type="button" className="btn small" disabled={!cipher} onClick={() => cipher && run(`caesar alle ${cipher.arg}`)}>
                {ui('krypto.all')}
              </button>
            </div>
          </div>
        );
      case 'freq': {
        // Tabelle aus der eigenen Ausgabe, nicht aus der aktuellen Auswahl (Review Kann 5).
        const rows = (shown?.lines ?? []).filter((l) => l.key === 'freq.row').map((l) => ({ letter: l.params?.letter ?? '', count: Number(l.params?.count) || 0 }));
        const max = rows[0]?.count ?? 1;
        return (
          <div className="krypto-panel">
            <FileSelect files={cipherFiles} value={cipher?.id ?? ''} onChange={setCipherId} />
            <div className="krypto-actions">
              <button type="button" className="btn primary" disabled={!cipher} onClick={() => cipher && run(`haeufigkeit ${cipher.arg}`)}>
                {ui('krypto.count')}
              </button>
            </div>
            {rows.length > 0 && (
              <div className="krypto-freq">
                <div className="krypto-bars" aria-hidden="true">
                  {rows.map((r) => (
                    <div key={r.letter} className="krypto-bar">
                      <span className="mono">{r.letter}</span>
                      <span className="krypto-bar-fill" style={{ width: `${(r.count / max) * 100}%` }} />
                    </div>
                  ))}
                </div>
                <table className="krypto-table">
                  <caption>{ui('krypto.freq.table')}</caption>
                  <thead>
                    <tr>
                      <th scope="col">{ui('krypto.freq.letter')}</th>
                      <th scope="col">{ui('krypto.freq.n')}</th>
                    </tr>
                  </thead>
                  <tbody>
                    {rows.map((r) => (
                      <tr key={r.letter}>
                        <td className="mono">{r.letter}</td>
                        <td>{r.count}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        );
      }
      case 'hash': {
        const base = practiceChecksum(DEMO_SENTENCES[0]);
        const sum = practiceChecksum(DEMO_SENTENCES[demo]);
        const diff = [...sum].filter((c, i) => c !== base[i]).length;
        return (
          <div className="krypto-panel">
            <FileSelect files={blobFiles} value={blob?.id ?? ''} onChange={setBlobId} />
            <label className="krypto-field">
              {ui('krypto.hash.value')}{' '}
              <input
                type="text"
                className="mono"
                value={expected}
                maxLength={9}
                pattern="[0-9A-Fa-f]{4}-[0-9A-Fa-f]{4}"
                inputMode="text"
                autoComplete="off"
                spellCheck={false}
                size={10}
                onChange={(e) => CHECKSUM_RE.test(e.target.value) && setExpected(e.target.value.toUpperCase())}
              />
            </label>
            <div className="krypto-actions">
              {boardSum && (
                <button type="button" className="btn" onClick={() => setExpected(boardSum)}>
                  {ui('krypto.hash.fromBoard')}
                </button>
              )}
              <button type="button" className="btn primary" disabled={!blob || !valueOk} onClick={() => blob && run(`pruefsumme ${blob.arg} ${expected}`)}>
                {ui('krypto.hash.check')}
              </button>
              <button type="button" className="btn" disabled={!blob} onClick={() => blob && run(`pruefsumme ${blob.arg}`)}>
                {ui('krypto.hash.only')}
              </button>
            </div>
            <section className="krypto-demo" aria-labelledby="krypto-demo-title">
              <h4 id="krypto-demo-title">{ui('krypto.demo.title')}</h4>
              <p className="muted">{ui('krypto.demo.text')}</p>
              <div role="group" aria-label={ui('krypto.demo.sentences')} className="krypto-actions">
                {DEMO_SENTENCES.map((s, i) => (
                  <button key={s} type="button" className={`btn small ${demo === i ? 'active' : ''}`} aria-pressed={demo === i} onClick={() => setDemo(i)}>
                    {s}
                  </button>
                ))}
              </div>
              <p className="mono">{ui('krypto.demo.sum', { sum })}</p>
              <p>{demo === 0 ? ui('krypto.demo.same') : ui('krypto.demo.diff', { n: String(diff) })}</p>
            </section>
          </div>
        );
      }
      case 'key':
        return (
          <div className="krypto-panel">
            <p>{ui('krypto.key.compare')}</p>
            <FileSelect files={keyFiles} value={keyFile?.id ?? ''} onChange={setKeyId} />
            <p className="mono">{hasKey ? ui('krypto.key.label', { mask: SECRET_MASK }) : ui('krypto.key.none')}</p>
            {hasKey && (
              <div className="krypto-actions">
                <button type="button" className="btn primary" disabled={!keyFile} onClick={() => keyFile && run(`entschluessele ${keyFile.arg} ${SECRET_MASK}`)}>
                  {ui('krypto.key.use')}
                </button>
              </div>
            )}
          </div>
        );
    }
  };

  return (
    <div className="krypto">
      <Tabs tabs={tabs} active={tab} onSelect={setTab} label={ui('krypto.tabs')} tabLabel={(t) => ui(TAB_LABEL[t])}>
        {/* Lexikon zum Werkzeug des Reiters (add-lexikon-verweise D8), nur bei freigeschaltetem Ziel. */}
        <div className="lex-btn-row">
          <LexButton target={CRYPTO_TAB_TERMS[current]} label={ui(TAB_LABEL[current])} />
        </div>
        {panel()}
      </Tabs>
      {shown && (
        <>
          <p className="dateien-cmd">
            {ui('krypto.cmd')} <code>{shown.cmd}</code>
          </p>
          <section key={shown.n} ref={outputRef} className="krypto-output mono" aria-label={ui('krypto.output')}>
            <h4 className="sr-only">{ui('krypto.output')}</h4>
            {shown.lines
              .filter((l) => l.kind !== 'in')
              .map((l, i) =>
                l.key === 'crypto.hack' ? (
                  <div key={i} className="krypto-opened">
                    <LockArt />
                    <div className={state.settings.effects ? 'hack-banner term-hack glow3' : 'krypto-hack'}>{renderTermLine(l)}</div>
                  </div>
                ) : (
                  <div key={i} className={l.kind === 'err' ? 'term-err' : l.key === 'caesar.line' ? 'krypto-reveal' : undefined}>
                    <LineView l={l} state={state} suggest={() => undefined} />
                  </div>
                ),
              )}
          </section>
        </>
      )}
      <p className="sr-only" role="status" aria-live="polite" aria-label={ui('krypto.live')}>
        {shown ? liveSentence(shown.lines) : ''}
      </p>
    </div>
  );
}

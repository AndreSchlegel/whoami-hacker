import { LexButton } from '../lexikon';
import { MAP_ACTION_TERMS } from '../../content/de/lexikon-verweise';
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { LoginNeeded } from '../LoginNeeded';
import { useGame } from '../../engine/GameContext';
import { ui } from '../../logic/text';
import { useT } from '../useT';
import { HOSTS } from '../../content/de/agpc';
import { deviceById, isDnsServer, visibleDevices } from '../../logic/net';
import { mapBand } from './mapBand';
import type { DeviceDef, GameState, NetDef, NetState, TermLine } from '../../engine/types';
import { useId } from 'react';
import type { UiKey } from '../../content/de/ui';
import { LineView } from './Terminal';
import { NamePath, showNamePath } from './NamePath';
import { DeviceIcon, UiIcon } from '../AppIcon';
import { onMapDevice, suggestToTerminal } from '../bridge';
import { revealWithin } from '../scrollWithin';
import { renderTermLine } from '../../logic/terminal';

/** Gruppen der Liste und der Tastaturbedienung: Internet › Router › Geräte (design.md D2). */
type Group = 'internet' | 'router' | 'devices';
const groupOf = (d: DeviceDef): Group => (d.kind === 'internet' ? 'internet' : d.kind === 'router' ? 'router' : 'devices');

const KIND_LABEL: Record<DeviceDef['kind'], UiKey> = {
  self: 'map.kind.self',
  router: 'map.kind.router',
  treff: 'map.kind.treff',
  guest: 'map.kind.guest',
  ghost: 'map.kind.ghost',
  internet: 'map.kind.internet',
};

/** Status als Text (nie nur Farbe). */
function statusKey(d: DeviceDef, net: NetState): UiKey {
  if (d.kind === 'self') return 'map.status.connected';
  if (d.kind === 'guest') return 'map.status.guest';
  if (d.down) return 'map.status.noAnswer';
  if (net.flagged.includes(d.id)) return 'map.status.flagged';
  if (net.scanned.includes(d.id)) return 'map.status.scanned';
  return 'map.status.answers';
}

/** Nachbarn entlang der Verbindungen: Eltern, Kinder und Geschwister (für die Pfeiltasten). */
function neighbours(d: DeviceDef, shown: DeviceDef[]) {
  // Der Router hängt oben am Internet: Pfeil hoch führt zum ersten Internet-Knoten unter ihm.
  const parent = shown.find((x) => x.id === d.parent) ?? (d.kind === 'router' ? shown.find((x) => x.kind === 'internet' && x.parent === d.id) : undefined);
  const children = shown.filter((x) => x.parent === d.id && x.kind !== 'internet');
  // Geschwister in Lesereihenfolge der Karte: erst nach Spalte (x), dann von oben nach unten (y).
  const siblings = shown
    .filter((x) => x.parent === d.parent && x.kind !== 'router' && (x.kind === 'internet') === (d.kind === 'internet'))
    .sort((a, b) => a.pos.x - b.pos.x || a.pos.y - b.pos.y);
  return { parent, children, siblings };
}

interface Action {
  id: string;
  label: UiKey;
  cmd: string;
}

/**
 * Aktionen eines Geräts als gleichwertige Terminal-Befehle (design.md D2). Nur freigeschaltete Befehle;
 * Gäste haben keine Aktionen (Scope). Markieren läuft nicht über das Terminal, sondern über `mapFlag`.
 */
/** Aktionen mit Lexikon-Knopf: Anpingen, Scannen, Einstellungen (design.md D8). */
const LEX_ACTION: Partial<Record<string, string>> = { ping: MAP_ACTION_TERMS.ping, scan: MAP_ACTION_TERMS.scan, router: MAP_ACTION_TERMS.settings };

function actionsFor(d: DeviceDef, def: NetDef, s: GameState): Action[] {
  const has = (c: string) => s.commands.includes(c);
  const a: Action[] = [];
  if (d.kind === 'guest') return a;
  if (d.kind === 'self' && has('ipconfig')) a.push({ id: 'ipconfig', label: 'map.action.ipconfig', cmd: 'ipconfig' });
  if (d.kind !== 'self' && has('ping')) a.push({ id: 'ping', label: 'map.action.ping', cmd: `ping ${d.ip}` });
  if ((d.kind === 'router' || d.kind === 'treff') && has('scan')) a.push({ id: 'scan', label: 'map.action.scan', cmd: `scan ${d.ip}` });
  if (d.kind === 'router' && has('router')) {
    a.push({ id: 'router', label: 'map.action.router', cmd: 'router' });
    a.push({ id: 'devices', label: 'map.action.devices', cmd: 'router geraete' });
  }
  if (isDnsServer(def, d.id) && has('nslookup')) a.push({ id: 'lookup', label: 'map.action.lookup', cmd: `nslookup ${def.devices.find((x) => x.id === def.webId)?.name ?? ''} ${d.ip}` });
  return a;
}

/**
 * App „Netzwerkkarte“ (Mission 3, K6). Reiter „Karte“: Linien als `aria-hidden`-SVG, darüber echte Knöpfe je Gerät
 * mit einem einzigen Tab-Stopp (Pfeiltasten entlang der Verbindungen, Pos1 zum eigenen Gerät, Enter für Details,
 * Escape schließt sie). Reiter „Liste“: dieselben Geräte und Aktionen als gegliederte Liste. Ergebnisse stehen im
 * Detailfeld direkt unter den Knöpfen in einer `aria-live`-Region, werden in Sicht geholt und gehören zu genau einem
 * Gerät: Beim Wechsel zu einem anderen sind sie weg (Spieletest F3). Jede Aktion schickt den gleichwertigen Befehl durch den Terminal-Runner.
 */
export function NetzkarteApp() {
  const { state, act } = useGame();
  const t = useT();
  const [tab, setTab] = useState<'map' | 'list'>('map');
  const [active, setActive] = useState<string>('self');
  const [open, setOpenId] = useState<string | null>(null);
  /** Antwort auf die letzte Aktion: Text (Markieren) oder ausgeführter Befehl, immer mit ihrem Gerät. */
  const [answer, setAnswer] = useState<({ device: string } & ({ note: string } | { cmd: string; from: number })) | null>(null);
  const answerRef = useRef<HTMLDivElement>(null);
  const setOpen = (id: string | null) => {
    setOpenId(id);
    if (id) setAnswer((a) => (a && a.device !== id ? null : a));
  };
  useLayoutEffect(() => {
    if (answer && answerRef.current) revealWithin(answerRef.current);
  }, [answer]);
  const [dnsInput, setDnsInput] = useState('');
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>());
  const entryRefs = useRef(new Map<string, HTMLButtonElement>());
  const tabRefs = useRef(new Map<'map' | 'list', HTMLButtonElement>());
  const closeRef = useRef<HTMLButtonElement>(null);
  const baseId = useId();
  const host = state.remote ? HOSTS[state.remote.host] : undefined;
  const def = host?.net;
  const net = state.net;

  // „In der Karte zeigen“ aus dem Hilfe-Panel: Karte, Gerät auswählen, Details öffnen.
  useEffect(
    () =>
      onMapDevice((id) => {
        setTab('map');
        setActive(id);
        setOpenId(id);
        setAnswer((a) => (a && a.device !== id ? null : a));
      }),
    [],
  );

  if (!host) return <LoginNeeded />;
  if (!def || !net) return <p className="muted">{ui('map.noNet')}</p>;
  const style = state.settings.style;
  const shown = visibleDevices(def, style, net);
  const current = shown.find((d) => d.id === active) ?? shown[0];
  const detail = open ? shown.find((d) => d.id === open) : undefined;
  const names = showNamePath(def, state);
  const band = mapBand(shown);
  const ty = (y: number) => ((y - band.top) / band.span) * 100;

  const run = (d: DeviceDef, cmd: string) => {
    // Nur der Block dieses Befehls zählt (Echo-Zeile an Position `from`), nie spätere Terminal-Eingaben.
    setAnswer({ device: d.id, cmd, from: state.terminal.lines.length });
    act({ type: 'terminalRun', raw: cmd });
  };

  const flag = (d: DeviceDef) => {
    act({ type: 'mapFlag', id: d.id });
    const note = d.target ? ui('map.flagged', { name: d.name }) : d.flagReason ? t(d.flagReason) : null;
    setAnswer(note ? { device: d.id, note } : null);
    // Der Knopf „Markieren“ verschwindet; der Fokus bleibt im Detailfeld.
    requestAnimationFrame(() => closeRef.current?.focus());
  };

  const selectTab = (next: 'map' | 'list', focus = false) => {
    setTab(next);
    if (focus) requestAnimationFrame(() => tabRefs.current.get(next)?.focus());
  };

  const focusNode = (id: string) => {
    setActive(id);
    nodeRefs.current.get(id)?.focus();
  };

  const onNodeKey = (e: KeyboardEvent<HTMLButtonElement>, d: DeviceDef) => {
    const { parent, children, siblings } = neighbours(d, shown);
    const idx = siblings.findIndex((x) => x.id === d.id);
    let next: DeviceDef | undefined;
    switch (e.key) {
      case 'ArrowUp':
        next = parent;
        break;
      case 'ArrowDown':
        next = children.find((c) => c.kind === 'self') ?? children[0];
        break;
      case 'ArrowLeft':
        next = idx > 0 ? siblings[idx - 1] : undefined;
        break;
      case 'ArrowRight':
        next = idx >= 0 && idx < siblings.length - 1 ? siblings[idx + 1] : undefined;
        break;
      case 'Home':
        next = shown.find((x) => x.kind === 'self');
        break;
      case 'Escape':
        if (open) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(null);
        }
        return;
      default:
        return;
    }
    e.preventDefault();
    if (next) focusNode(next.id);
  };

  const closeDetails = () => {
    const id = open;
    setOpen(null);
    // Fokus zurück auf den Knoten bzw. den Listeneintrag, je nach Reiter.
    if (id) requestAnimationFrame(() => (tab === 'map' ? nodeRefs : entryRefs).current.get(id)?.focus());
  };
  const detailsId = `${baseId}-details`;

  /** Art und Status; bei Gästen sind beide gleich („Gast“), dann nur einmal. */
  const about = (d: DeviceDef, sep = ' · ') => [...new Set([ui(KIND_LABEL[d.kind]), ui(statusKey(d, net))])].join(sep);
  const label = (d: DeviceDef) => `${d.name}, ${d.ip}, ${about(d, ', ')}`;

  return (
    <div className="netzkarte">
      <div
        role="tablist"
        aria-label={ui('map.tabs')}
        className="map-tabs"
        onKeyDown={(e) => {
          const next = e.key === 'ArrowRight' || e.key === 'End' ? 'list' : e.key === 'ArrowLeft' || e.key === 'Home' ? 'map' : null;
          if (next) {
            e.preventDefault();
            selectTab(e.key === 'ArrowRight' || e.key === 'ArrowLeft' ? (tab === 'map' ? 'list' : 'map') : next, true);
          }
        }}
      >
        {(['map', 'list'] as const).map((id) => (
          <button
            key={id}
            role="tab"
            type="button"
            ref={(el) => {
              if (el) tabRefs.current.set(id, el);
              else tabRefs.current.delete(id);
            }}
            id={`map-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`map-panel-${id}`}
            tabIndex={tab === id ? 0 : -1}
            className={`btn small ${tab === id ? 'active' : ''}`}
            onClick={() => selectTab(id)}
          >
            {ui(id === 'map' ? 'map.tab.map' : 'map.tab.list')}
          </button>
        ))}
      </div>

      {tab === 'map' ? (
        <div role="tabpanel" id="map-panel-map" aria-labelledby="map-tab-map">
          {names && <NamePath def={def} net={net} state={state} />}
          <p className="sr-only">{ui('map.srHint')}</p>
          <p className="muted small">{ui('map.keys')}</p>
          <div
            className="map-canvas"
            style={{ aspectRatio: `10 / ${((11 * band.span) / 100).toFixed(3)}`, minHeight: `max(9rem, calc(3.2rem + ${((34 * band.span) / 100).toFixed(2)}rem))` }}
          >
            <svg className="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              {shown.map((d) => {
                const p = shown.find((x) => x.id === d.parent);
                if (!p) return null;
                // Leitungen ins Internet sind immer heil (kaputt war nur die Namensübersetzung). Gestrichelt ist nur der
                // Weg zu einem Gerät im Treff, das es nicht mehr gibt.
                const cls = ['map-line', d.down && d.kind !== 'internet' ? 'down' : '', d.kind === 'guest' ? 'guest' : ''].join(' ');
                return <line key={d.id} x1={p.pos.x} y1={ty(p.pos.y)} x2={d.pos.x} y2={ty(d.pos.y)} className={cls} vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
            <ul className="map-nodes" aria-label={ui('map.devices')}>
              {shown.map((d) => (
                <li key={d.id} style={{ left: `${d.pos.x}%`, top: `${ty(d.pos.y)}%` }}>
                  <button
                    type="button"
                    ref={(el) => {
                      if (el) nodeRefs.current.set(d.id, el);
                      else nodeRefs.current.delete(d.id);
                    }}
                    tabIndex={d.id === current?.id ? 0 : -1}
                    className={`map-node kind-${d.kind} ${d.down ? 'down' : ''} ${net.flagged.includes(d.id) ? 'flagged' : ''} ${open === d.id ? 'active' : ''}`}
                    aria-label={label(d)}
                    aria-expanded={open === d.id}
                    aria-controls={open === d.id ? detailsId : undefined}
                    onFocus={() => setActive(d.id)}
                    onClick={() => setOpen(open === d.id ? null : d.id)}
                    onKeyDown={(e) => onNodeKey(e, d)}
                  >
                    {d.icon && <DeviceIcon name={d.icon} />}
                    <span className="map-node-text">
                      <span className="map-node-name">
                        {/* Lange Namen brechen an den Punkten um, nicht mitten im Wort. */}
                        {d.name.split('.').map((part, i) => (
                          <Fragment key={i}>
                            {i > 0 && (
                              <>
                                .<wbr />
                              </>
                            )}
                            {part}
                          </Fragment>
                        ))}
                      </span>
                      <span className="map-node-status">
                        {d.kind === 'guest' && <UiIcon name="lock" />} {ui(statusKey(d, net))}
                      </span>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
        </div>
      ) : (
        <div role="tabpanel" id="map-panel-list" aria-labelledby="map-tab-list">
          {names && <NamePath def={def} net={net} state={state} textOnly />}
          {(['internet', 'router', 'devices'] as const).map((g) => {
            const items = shown.filter((d) => groupOf(d) === g);
            if (!items.length) return null;
            return (
              <section key={g} className="map-group">
                <h3>{ui(g === 'internet' ? 'map.group.internet' : g === 'router' ? 'map.group.router' : 'map.group.devices')}</h3>
                <ul className="map-list">
                  {items.map((d) => (
                    <li key={d.id}>
                      <button
                        type="button"
                        ref={(el) => {
                          if (el) entryRefs.current.set(d.id, el);
                          else entryRefs.current.delete(d.id);
                        }}
                        className={`map-entry ${open === d.id ? 'active' : ''}`}
                        aria-expanded={open === d.id}
                        aria-controls={open === d.id ? detailsId : undefined}
                        onClick={() => setOpen(open === d.id ? null : d.id)}
                      >
                        {d.icon && <DeviceIcon name={d.icon} />} <strong>{d.name}</strong> <span className="mono">{d.ip}</span> ·{' '}
                        {d.kind === 'guest' && <UiIcon name="lock" />} {about(d)}
                      </button>
                    </li>
                  ))}
                </ul>
              </section>
            );
          })}
        </div>
      )}

      {detail && (
        <section
          id={detailsId}
          className="map-details"
          aria-label={ui('map.details', { name: detail.name })}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              closeDetails();
            }
          }}
        >
          <h3>{detail.name}</h3>
          <dl>
            <dt>{ui('map.address')}</dt>
            <dd className="mono">{detail.ip}</dd>
            <dt>{ui('map.kind')}</dt>
            <dd>{ui(KIND_LABEL[detail.kind])}</dd>
            <dt>{ui('map.status')}</dt>
            <dd>{ui(statusKey(detail, net))}</dd>
            {(detail.kind === 'router' || detail.kind === 'treff') && (
              <>
                <dt>{ui('map.ports')}</dt>
                <dd>
                  <Ports d={detail} scanned={net.scanned.includes(detail.id)} />
                </dd>
              </>
            )}
          </dl>
          {detail.kind === 'guest' ? (
            <p className="tip-box">
              <UiIcon name="lock" /> {ui('map.guestNote')}
            </p>
          ) : (
            <div className="map-actions">
              {actionsFor(detail, def, state).map((a) => {
                const term = LEX_ACTION[a.id];
                return (
                  <Fragment key={a.id}>
                    <button type="button" className="btn small" onClick={() => run(detail, a.cmd)}>
                      {ui(a.label)}
                    </button>
                    {/* Lexikon zur Aktion (add-lexikon-verweise D8), in Karte und Liste gleich. */}
                    {term && <LexButton target={term} label={ui(a.label)} />}
                  </Fragment>
                );
              })}
              {net.scanned.includes(detail.id) && !net.flagged.includes(detail.id) && (
                <button type="button" className="btn small" aria-describedby={`${detailsId}-flagnote`} onClick={() => flag(detail)}>
                  {ui('map.action.flag')}
                </button>
              )}
            </div>
          )}
          {detail.kind === 'router' && state.commands.includes('router') && (!def.dnsChangeFlag || state.flags.includes(def.dnsChangeFlag)) && (
            <form
              className="map-dns"
              onSubmit={(e) => {
                e.preventDefault();
                if (dnsInput.trim()) run(detail, `router dns ${dnsInput.trim()}`);
              }}
            >
              <label htmlFor="map-dns-input">{ui('map.dnsField')}</label>
              <input id="map-dns-input" className="mono" value={dnsInput} maxLength={64} onChange={(e) => setDnsInput(e.target.value)} autoComplete="off" spellCheck={false} />
              <button type="submit" className="btn small">
                {ui('map.action.dns')}
              </button>
              <LexButton target={MAP_ACTION_TERMS.dns} label={ui('map.action.dns')} />
            </form>
          )}
          <div className="map-answer" ref={answerRef}>
            {/* Live-Region: nur eine kurze Zusammenfassung des eigenen Kartenbefehls; die volle Ausgabe steht darunter. */}
            <div className="map-live" role="status" aria-live="polite" aria-label={ui('map.live')}>
              {answer?.device === detail.id && <p>{'note' in answer ? answer.note : summary(state, answer.from)}</p>}
            </div>
            {answer?.device === detail.id && 'cmd' in answer && <LastOutput state={state} cmd={answer.cmd} from={answer.from} />}
          </div>
          {/* Erklärt nur den Markieren-Knopf (Befund Selbsttest: stand nach jedem Scan und wirkte wie eine Scan-Meldung). */}
          {detail.kind !== 'guest' && net.scanned.includes(detail.id) && !net.flagged.includes(detail.id) && (
            <p className="muted small" id={`${detailsId}-flagnote`}>
              {ui('map.flagNote')}
            </p>
          )}
          <button type="button" className="btn small" ref={closeRef} onClick={closeDetails}>
            {ui('map.close')}
          </button>
        </section>
      )}
    </div>
  );
}

/** Ports eines Geräts: erst nach dem Scan, Bedeutung je Stil (root: nur Port und Dienst). */
function Ports({ d, scanned }: { d: DeviceDef; scanned: boolean }) {
  const t = useT();
  if (!scanned) return <>{ui('map.portsUnknown')}</>;
  if (!d.ports.length) return <>{ui('map.portsNone')}</>;
  return (
    <ul className="map-ports">
      {d.ports.map((p) => {
        const meaning = t(p.meaning);
        return (
          <li key={p.port} className={p.risky ? 'risky' : ''}>
            <span className="mono">
              {p.port}/{p.service}
            </span>
            {meaning && ` ${meaning}`}
          </li>
        );
      })}
    </ul>
  );
}

/** Ausgabe des zuletzt aus der Karte ausgeführten Befehls (dieselben Zeilen wie im Terminal) plus der Befehl selbst. */
/** Die Ausgabezeilen genau des Kartenbefehls, der an Position `from` begann (bis zur nächsten Eingabe). */
function blockLines(state: GameState, from: number): TermLine[] {
  const lines = state.terminal.lines;
  // Das Terminal kürzt vorne bzw. wird mit `clear` geleert: dann gibt es den Block nicht mehr.
  if (from >= lines.length || lines[from]?.kind !== 'in') return [];
  const rest = lines.slice(from + 1);
  const end = rest.findIndex((l) => l.kind === 'in');
  return end < 0 ? rest : rest.slice(0, end);
}

/** Kurzfassung für die Live-Region: Zahl der Geräte bzw. offenen Ports, sonst die erste Ausgabezeile. */
function summary(state: GameState, from: number): string {
  const block = blockLines(state, from);
  const devices = block.filter((l) => l.key === 'router.dev').length;
  if (devices) return ui('map.summary.devices', { count: String(devices) });
  const ports = block.filter((l) => l.key === 'scan.port').length;
  const head = block.find((l) => l.key === 'scan.head');
  if (head) return ui('map.summary.ports', { count: String(ports) });
  const important = block.find((l) => l.key === 'net.hack' || l.key === 'ping.ok' || l.key === 'ping.lost' || l.key === 'dns.answer' || l.key === 'dns.timeout' || l.kind === 'err');
  return important ? renderTermLine(important) : block[0] ? renderTermLine(block[0]) : '';
}

function LastOutput({ state, cmd, from }: { state: GameState; cmd: string; from: number }): ReactNode {
  const out = blockLines(state, from);
  return (
    <section className="map-out" aria-label={ui('map.output')}>
      <div className="map-output mono">
        {out.map((l, i) => (
          <div key={i} className={`term-${l.kind}`}>
            <LineView l={l} state={state} suggest={suggestToTerminal} />
          </div>
        ))}
      </div>
      <p className="dateien-cmd">
        {ui('map.cmd')} <code>{cmd}</code>
      </p>
    </section>
  );
}

/** Für Tests und das Hilfe-Panel: das Gerät hinter einer ID im Netz des verbundenen Rechners. */
export function mapDevice(state: GameState, id: string): DeviceDef | undefined {
  const def = state.remote ? HOSTS[state.remote.host]?.net : undefined;
  return def ? deviceById(def, id) : undefined;
}

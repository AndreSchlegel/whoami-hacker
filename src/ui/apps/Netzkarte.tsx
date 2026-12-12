import { useEffect, useRef, useState, type KeyboardEvent, type ReactNode } from 'react';
import { useGame } from '../../engine/GameContext';
import { ui } from '../../logic/text';
import { useT } from '../useT';
import { HOSTS } from '../../content/de/agpc';
import { deviceById, dnsWorks, isDnsServer, visibleDevices } from '../../logic/net';
import type { DeviceDef, GameState, NetDef, NetState, TermLine } from '../../engine/types';
import type { UiKey } from '../../content/de/ui';
import { LineView } from './Terminal';
import { onMapDevice, suggestToTerminal } from '../bridge';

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

/** Ist der Weg ins Internet „verbunden“? Erst, wenn der eingetragene DNS-Server antwortet (Hack-Moment). */
const pathOk = (def: NetDef, net: NetState) => dnsWorks(def, net.dns);

/** Nachbarn entlang der Verbindungen: Eltern, Kinder und Geschwister (für die Pfeiltasten). */
function neighbours(d: DeviceDef, shown: DeviceDef[]) {
  const parent = shown.find((x) => x.id === d.parent);
  const children = shown.filter((x) => x.parent === d.id);
  const siblings = shown.filter((x) => x.parent === d.parent && x.kind !== 'router');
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
 * Escape schließt sie). Reiter „Liste“: dieselben Geräte und Aktionen als gegliederte Liste. Ergebnisse stehen in
 * einer `aria-live`-Region. Jede Aktion schickt den gleichwertigen Befehl durch den Terminal-Runner.
 */
export function NetzkarteApp() {
  const { state, act } = useGame();
  const t = useT();
  const [tab, setTab] = useState<'map' | 'list'>('map');
  const [active, setActive] = useState<string>('self');
  const [open, setOpen] = useState<string | null>(null);
  const [lastCmd, setLastCmd] = useState<string | null>(null);
  const [note, setNote] = useState<string | null>(null);
  const [dnsInput, setDnsInput] = useState('');
  const nodeRefs = useRef(new Map<string, HTMLButtonElement>());
  const host = state.remote ? HOSTS[state.remote.host] : undefined;
  const def = host?.net;
  const net = state.net;

  // „In der Karte zeigen“ aus dem Hilfe-Panel: Karte, Gerät auswählen, Details öffnen.
  useEffect(
    () =>
      onMapDevice((id) => {
        setTab('map');
        setActive(id);
        setOpen(id);
      }),
    [],
  );

  if (!def || !net) return <p className="muted">{ui('map.noNet')}</p>;
  const style = state.settings.style;
  const shown = visibleDevices(def, style, net);
  const current = shown.find((d) => d.id === active) ?? shown[0];
  const detail = open ? shown.find((d) => d.id === open) : undefined;
  const connected = pathOk(def, net);
  const glow = connected && state.settings.effects;

  const run = (cmd: string) => {
    setNote(null);
    setLastCmd(cmd);
    act({ type: 'terminalRun', raw: cmd });
  };

  const flag = (d: DeviceDef) => {
    setLastCmd(null);
    act({ type: 'mapFlag', id: d.id });
    setNote(d.target ? ui('map.flagged', { name: d.name }) : d.flagReason ? t(d.flagReason) : null);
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
    if (id) requestAnimationFrame(() => nodeRefs.current.get(id)?.focus());
  };

  const label = (d: DeviceDef) => `${d.name}, ${d.ip}, ${ui(KIND_LABEL[d.kind])}, ${ui(statusKey(d, net))}`;

  return (
    <div className="netzkarte">
      <div role="tablist" aria-label={ui('map.tabs')} className="map-tabs">
        {(['map', 'list'] as const).map((id) => (
          <button
            key={id}
            role="tab"
            type="button"
            id={`map-tab-${id}`}
            aria-selected={tab === id}
            aria-controls={`map-panel-${id}`}
            className={`btn small ${tab === id ? 'active' : ''}`}
            onClick={() => setTab(id)}
          >
            {ui(id === 'map' ? 'map.tab.map' : 'map.tab.list')}
          </button>
        ))}
      </div>

      {tab === 'map' ? (
        <div role="tabpanel" id="map-panel-map" aria-labelledby="map-tab-map">
          <p className="sr-only">{ui('map.srHint')}</p>
          <p className="muted small">{ui('map.keys')}</p>
          <div className="map-canvas">
            <svg className="map-lines" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true" focusable="false">
              {shown.map((d) => {
                const p = shown.find((x) => x.id === d.parent);
                if (!p) return null;
                const internet = d.kind === 'internet' || p.kind === 'internet';
                const cls = [
                  'map-line',
                  d.down ? 'down' : '',
                  internet && !connected ? 'broken' : '',
                  internet && glow ? 'glow' : '',
                  d.kind === 'guest' ? 'guest' : '',
                ].join(' ');
                return <line key={d.id} x1={p.pos.x} y1={p.pos.y} x2={d.pos.x} y2={d.pos.y} className={cls} vectorEffect="non-scaling-stroke" />;
              })}
            </svg>
            <ul className="map-nodes" aria-label={ui('map.devices')}>
              {shown.map((d) => (
                <li key={d.id} style={{ left: `${d.pos.x}%`, top: `${d.pos.y}%` }}>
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
                    onFocus={() => setActive(d.id)}
                    onClick={() => setOpen(open === d.id ? null : d.id)}
                    onKeyDown={(e) => onNodeKey(e, d)}
                  >
                    <span className="map-node-name">
                      {d.kind === 'guest' && <span aria-hidden="true">🔒 </span>}
                      {d.name}
                    </span>
                    <span className="map-node-status">{ui(statusKey(d, net))}</span>
                  </button>
                </li>
              ))}
            </ul>
          </div>
          {connected && <p className="map-path-note">{ui('map.path.connected')}</p>}
        </div>
      ) : (
        <div role="tabpanel" id="map-panel-list" aria-labelledby="map-tab-list">
          {(['internet', 'router', 'devices'] as const).map((g) => {
            const items = shown.filter((d) => groupOf(d) === g);
            if (!items.length) return null;
            return (
              <section key={g} className="map-group">
                <h3>{ui(g === 'internet' ? 'map.group.internet' : g === 'router' ? 'map.group.router' : 'map.group.devices')}</h3>
                {g === 'internet' && <p className="muted small">{ui(connected ? 'map.path.connected' : 'map.path.noNames')}</p>}
                <ul className="map-list">
                  {items.map((d) => (
                    <li key={d.id}>
                      <button type="button" className={`map-entry ${open === d.id ? 'active' : ''}`} aria-expanded={open === d.id} onClick={() => setOpen(open === d.id ? null : d.id)}>
                        <strong>
                          {d.kind === 'guest' && <span aria-hidden="true">🔒 </span>}
                          {d.name}
                        </strong>{' '}
                        <span className="mono">{d.ip}</span> · {ui(KIND_LABEL[d.kind])} · {ui(statusKey(d, net))}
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
            <p className="tip-box">{ui('map.guestNote')}</p>
          ) : (
            <div className="map-actions">
              {actionsFor(detail, def, state).map((a) => (
                <button key={a.id} type="button" className="btn small" onClick={() => run(a.cmd)}>
                  {ui(a.label)}
                </button>
              ))}
              {net.scanned.includes(detail.id) && !net.flagged.includes(detail.id) && (
                <button type="button" className="btn small" onClick={() => flag(detail)}>
                  {ui('map.action.flag')}
                </button>
              )}
            </div>
          )}
          {detail.kind === 'router' && state.commands.includes('router') && (
            <form
              className="map-dns"
              onSubmit={(e) => {
                e.preventDefault();
                if (dnsInput.trim()) run(`router dns ${dnsInput.trim()}`);
              }}
            >
              <label htmlFor="map-dns-input">{ui('map.dnsField')}</label>
              <input id="map-dns-input" className="mono" value={dnsInput} maxLength={64} onChange={(e) => setDnsInput(e.target.value)} autoComplete="off" spellCheck={false} />
              <button type="submit" className="btn small">
                {ui('map.action.dns')}
              </button>
            </form>
          )}
          {net.scanned.includes(detail.id) && <p className="muted small">{ui('map.flagNote')}</p>}
          <button type="button" className="btn small" onClick={closeDetails}>
            {ui('map.close')}
          </button>
        </section>
      )}

      <div className="map-live" role="status" aria-live="polite" aria-label={ui('map.live')}>
        {note && <p>{note}</p>}
        {lastCmd && <LastOutput state={state} cmd={lastCmd} />}
      </div>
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
function LastOutput({ state, cmd }: { state: GameState; cmd: string }): ReactNode {
  const lines = state.terminal.lines;
  let from = -1;
  for (let i = lines.length - 1; i >= 0; i--) {
    if (lines[i].kind === 'in') {
      from = i;
      break;
    }
  }
  const out: TermLine[] = from >= 0 ? lines.slice(from + 1) : [];
  return (
    <>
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
    </>
  );
}

/** Für Tests und das Hilfe-Panel: das Gerät hinter einer ID im Netz des verbundenen Rechners. */
export function mapDevice(state: GameState, id: string): DeviceDef | undefined {
  const def = state.remote ? HOSTS[state.remote.host]?.net : undefined;
  return def ? deviceById(def, id) : undefined;
}

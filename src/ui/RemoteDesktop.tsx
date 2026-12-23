import { useEffect, useId, useRef, type ReactNode } from 'react';
import type { AppId, HostId } from '../engine/types';
import type { UiKey } from '../content/de/ui';
import { useGame } from '../engine/GameContext';
import { remoteDeskApps } from '../logic/device';
import { ui } from '../logic/text';
import { AppIcon } from './AppIcon';
import { focusableIn } from './focus';
import { LoginNeeded } from './LoginNeeded';
import { SystemMonitor } from './SystemMonitor';
import { useWindowActive, WindowActive } from './windowActive';
import { CableArt, HostArt } from './art/HostArt';

/**
 * Fenster „Fernwartung“ (device-context): ein Bildschirm im Bildschirm. Alles, was auf dem fremden Rechner liegt
 * (Terminal, Dateien, Netzwerkkarte, Kryptolabor, Systemanzeige), ist nur hier, nie lose auf dem eigenen Desktop.
 * Innen gibt es keine verschiebbaren Fenster: Die Leiste links wählt die App, die übrigen bleiben im Hintergrund offen.
 */
export function RemoteDesktop({
  open,
  active,
  focusSignal,
  glow,
  onOpen,
  onClose,
  renderApp,
}: {
  /** Auf dem fremden Rechner geöffnete Apps in Reihenfolge. */
  open: readonly AppId[];
  active: AppId | null;
  /** Zählt hoch, wenn der Fokus in die aktive App soll. */
  focusSignal: number;
  glow: AppId | null;
  onOpen: (app: AppId) => void;
  onClose: (app: AppId) => void;
  renderApp: (app: AppId) => ReactNode;
}) {
  const { state, act } = useGame();
  const stage = useRef<HTMLDivElement>(null);
  const rail = useRef<HTMLDivElement>(null);
  const host = state.remote?.host ?? null;
  const inFront = useWindowActive();

  useEffect(() => {
    if (focusSignal === 0) return;
    const panel = stage.current?.querySelector<HTMLElement>('.rdp-app:not([hidden])');
    if (!panel || panel.contains(document.activeElement)) return;
    const body = panel.querySelector<HTMLElement>('.rdp-app-body');
    ((body && (body.querySelector<HTMLElement>('[autofocus]') ?? focusableIn(body)[0])) ?? panel).focus({ preventScroll: true });
    // Nur auf Wunsch (Öffnen, Taskleiste): Beim Schließen einer App bleibt der Fokus an der Symbolleiste.
  }, [focusSignal]);

  if (!host)
    return (
      <div className="rdp-off">
        <CableArt />
        <h3>{ui('rdp.off')}</h3>
        <p>{ui('rdp.offText')}</p>
        <LoginNeeded />
      </div>
    );

  return (
    <div className="rdp">
      <div className="rdp-bar">
        <HostArt host={host} small />
        <p className="rdp-who">
          <strong className="mono">{host}</strong> <span>{ui(`rdp.host.${host}` as UiKey)}</span>
        </p>
        <button type="button" className="btn small" onClick={() => act({ type: 'terminalRun', raw: 'trennen' })}>
          {ui('rdp.disconnect')}
        </button>
      </div>
      <div className="rdp-screen">
        <div className="rdp-rail" ref={rail}>
          <ul className="rdp-icons" aria-label={ui('rdp.apps', { host })}>
            {remoteDeskApps(state).map((app) => {
              const isNew = state.newApps.includes(app);
              const name = ui(`desktop.app.${app}` as UiKey);
              return (
                <li key={app}>
                  <button
                    type="button"
                    className={`desktop-icon ${app === glow ? 'attn' : ''}`}
                    data-app-icon={app}
                    data-glow={app === glow || undefined}
                    aria-label={isNew ? `${name}, ${ui('common.new')}` : name}
                    aria-current={app === active ? 'true' : undefined}
                    title={name}
                    onClick={() => onOpen(app)}
                  >
                    <span className="icon" aria-hidden="true">
                      <AppIcon app={app} size="tile" />
                      {isNew && <span className="badge">{ui('common.newBig')}</span>}
                    </span>
                    <span>{name}</span>
                  </button>
                </li>
              );
            })}
          </ul>
          <SystemMonitor />
        </div>
        <div className="rdp-stage" ref={stage}>
          <HostArt host={host} />
          {open.map((app) => (
            <RemoteApp key={app} app={app} host={host} hidden={app !== active} onClose={() => {
              onClose(app);
              rail.current?.querySelector<HTMLElement>(`[data-app-icon="${app}"]`)?.focus();
            }}>
              <WindowActive.Provider value={inFront && app === active}>{renderApp(app)}</WindowActive.Provider>
            </RemoteApp>
          ))}
        </div>
      </div>
    </div>
  );
}

/** Eine App auf dem fremden Rechner: Akzent `remote` und Titel „Terminal – auf kiste-pc“. */
function RemoteApp({ app, host, hidden, onClose, children }: { app: AppId; host: HostId; hidden: boolean; onClose: () => void; children: ReactNode }) {
  const id = useId();
  const title = `${ui(`desktop.app.${app}` as UiKey)}${ui('device.windowSuffix', { host })}`;
  return (
    <section className="rdp-app remote" tabIndex={-1} aria-labelledby={id} hidden={hidden}>
      <header className="rdp-app-title">
        <AppIcon app={app} />
        <h3 id={id}>{title}</h3>
        <button type="button" className="window-close" aria-label={ui('desktop.closeWindow', { title })} onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="rdp-app-body window-body">{children}</div>
    </section>
  );
}

/** Das eigene Terminal während einer Sitzung: Es gibt nur eine Verbindung, gearbeitet wird im Fenster „Fernwartung“. */
export function TerminalAway({ host, onGo }: { host: HostId; onGo: () => void }) {
  return (
    <div className="rdp-off">
      <CableArt connected />
      <p>{ui('rdp.away', { host })}</p>
      <button type="button" className="btn primary" onClick={onGo}>
        {ui('rdp.go')}
      </button>
    </div>
  );
}

import { useCallback, useEffect, useId, useRef, useState, type CSSProperties, type ReactNode } from 'react';
import { focusableIn, useFocusRescue } from './focus';
import { useGame } from '../engine/GameContext';
import { RANKS } from '../engine/reducer';
import { unreadCount, unreadMailCount } from '../engine/selectors';
import { glowTarget } from '../logic/orientation';
import { TaskButton } from './TaskButton';
import { WindowActive } from './windowActive';
import { currentDevice, hasApp, hasRemoteDesk, opensRemotely, REMOTE_ONLY_APPS } from '../logic/device';
import { tipTarget } from '../content/de/tips';
import { Count, unreadLabel } from './Count';
import { ui } from '../logic/text';
import type { AppId } from '../engine/types';
import { MailApp } from './apps/Mail';
import { HandbookApp } from './apps/Handbook';
import { Browser } from './apps/Browser';
import { ChatApp } from './apps/Chat';
import { PinnwandApp } from './apps/Pinnwand';
import { WerkstattApp } from './apps/Werkstatt';
import { TerminalApp } from './apps/Terminal';
import { DateienApp } from './apps/Dateien';
import { NetzkarteApp } from './apps/Netzkarte';
import { KryptolaborApp } from './apps/Kryptolabor';
import { KistePostApp } from './apps/KistePost';
import { FeedLaborApp } from './apps/FeedLabor';
import { PruefstandApp } from './apps/Pruefstand';
import { DachkatzeApp } from './apps/Dachkatze';
import { PasswortManagerApp } from './apps/PasswortManager';
import { UebungsraumApp } from './apps/Uebungsraum';
import { RemoteDesktop, TerminalAway } from './RemoteDesktop';
import { onOpenAppRequest, showHandbookEntry } from './bridge';
import { TaskbarWindows } from './TaskbarWindows';
import { AppIcon, UiIcon } from './AppIcon';
import { LexikonContext, LexikonView, type LexikonApi, type LexikonNav } from './lexikon';
import { RankOverview } from './RankOverview';
import { MissionFolder } from './MissionFolder';
import { GuardButtons } from './GuardButtons';
import { useGuard } from './guardContext';
import { DesktopBackground } from './DesktopBackground';

/** Desktop-Apps in Reihenfolge; das Symbol kommt aus dem Symbolsatz (`icons.ts`, app-icons). */
export const DESKTOP_APPS: Array<{ id: AppId; label: string }> = [
  { id: 'mail', label: ui('desktop.app.mail') },
  { id: 'handbook', label: ui('desktop.app.handbook') },
  // Lexikon (add-lexikon-verweise D3): sichtbar, sobald das Handbuch da ist; nie „Neu“, nie leuchtend, kein Tipp-Ziel.
  { id: 'lexikon', label: ui('desktop.app.lexikon') },
  { id: 'browser', label: ui('desktop.app.browser') },
  { id: 'chat', label: ui('desktop.app.chat') },
  { id: 'pinnwand', label: ui('desktop.app.pinnwand') },
  { id: 'werkstatt', label: ui('desktop.app.werkstatt') },
  { id: 'terminal', label: ui('desktop.app.terminal') },
  // Dateien, Netzwerkkarte und Kryptolabor gibt es nur auf fremden Rechnern: Sie liegen in diesem Fenster.
  { id: 'fernwartung', label: ui('desktop.app.fernwartung') },
  { id: 'feedlabor', label: ui('desktop.app.feedlabor') },
  { id: 'pruefstand', label: ui('desktop.app.pruefstand') },
  { id: 'dachkatze', label: ui('desktop.app.dachkatze') },
  { id: 'pwmanager', label: ui('desktop.app.pwmanager') },
  { id: 'uebungsraum', label: ui('desktop.app.uebungsraum') },
];

/** Browser-Seiten in Reihenfolge; die erste freigeschaltete ist die Startseite (Direkteinstieg ohne Fotobox). */
const BROWSER_PAGES = ['fotobox-mika', 'fotobox-login', 'neon-home', 'neon-team', 'kiste-home'] as const;

function appContent(app: AppId, pages: readonly string[]): ReactNode {
  switch (app) {
    case 'mail':
      return <MailApp />;
    case 'handbook':
      return <HandbookApp />;
    case 'browser':
      return <Browser allowed={[...BROWSER_PAGES]} initial={BROWSER_PAGES.find((p) => pages.includes(p)) ?? 'fotobox-mika'} />;
    case 'chat':
      return <ChatApp />;
    case 'pinnwand':
      return <PinnwandApp />;
    case 'werkstatt':
      return <WerkstattApp />;
    case 'terminal':
      return <TerminalApp />;
    case 'dateien':
      return <DateienApp />;
    case 'netzkarte':
      return <NetzkarteApp />;
    case 'kryptolabor':
      return <KryptolaborApp />;
    case 'postfach':
      return <KistePostApp />;
    case 'feedlabor':
      return <FeedLaborApp />;
    case 'pruefstand':
      return <PruefstandApp />;
    case 'dachkatze':
      return <DachkatzeApp />;
    case 'pwmanager':
      return <PasswortManagerApp />;
    case 'uebungsraum':
      return <UebungsraumApp />;
    default:
      return null;
  }
}

interface Win {
  app: AppId;
  x: number;
  y: number;
  z: number;
}

/** Ziel-Apps der Tipps liegen in den Inhalten (`content/de/tips.ts`); hier nur weitergereicht. */
export { TIP_TARGET } from '../content/de/tips';

export function Desktop() {
  const { state, act } = useGame();
  const tipApp = tipTarget(state.tip);
  // Höchstens ein leuchtendes Symbol nach der Vorrang-Regel (design.md D4); „Neu“ bleibt an allen neuen Apps.
  const glow = glowTarget(state);
  // Mit laufender Sitzung (Neuladen) liegt der fremde Bildschirm schon offen da.
  const [wins, setWins] = useState<Win[]>(() => (state.remote ? [{ app: 'fernwartung', x: 140, y: 12, z: 1 }] : []));
  // Geöffnete Apps auf dem fremden Rechner; reiner React-Zustand wie die eigenen Fenster.
  const [far, setFar] = useState<{ open: AppId[]; active: AppId | null }>(() =>
    state.remote && state.apps.includes('terminal') ? { open: ['terminal'], active: 'terminal' } : { open: [], active: null },
  );
  const zTop = useRef(1);
  const iconsRef = useRef<HTMLUListElement>(null);
  const [iconsW, setIconsW] = useState(140);
  const [focusReq, setFocusReq] = useState<{ app: AppId; n: number } | null>(null);
  const [ranksOpen, setRanksOpen] = useState(false);
  const guard = useGuard();
  // Lexikon-Fenster: Wunsch (Ziel, Suchwort) und auslösendes Element; reiner React-Zustand, nichts wird gespeichert.
  const [lexNav, setLexNav] = useState<LexikonNav>({ target: null, query: '', n: 0 });
  const lexOpener = useRef<HTMLElement | null>(null);
  const rankName = state.rank >= 0 ? RANKS[state.rank] : '–';

  // Breite der Icon-Spalten messen, damit neue Fenster nicht auf den Icons landen.
  useEffect(() => {
    const el = iconsRef.current;
    if (!el || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setIconsW(Math.max(el.offsetWidth, 0) + 8));
    ro.observe(el);
    return () => ro.disconnect();
  }, []);
  // Kommt mit einer neuen App eine Spalte dazu, rücken offene Fenster zur Seite: Sonst läge die neue App dahinter.
  useEffect(() => {
    setWins((ws) => (ws.some((w) => w.x < iconsW) ? ws.map((w) => (w.x < iconsW ? { ...w, x: iconsW } : w)) : ws));
  }, [iconsW]);
  const label = (app: AppId) => DESKTOP_APPS.find((a) => a.id === app)?.label ?? app;
  /** „Neu“ am Symbol: noch nie geöffnet (das Handbuch zusätzlich bei neuen Einträgen, ohne Leuchten; L6). */
  const isNew = (app: AppId) => (app === 'fernwartung' ? !!state.remote && state.newApps.some((a) => REMOTE_ONLY_APPS.includes(a)) : state.newApps.includes(app));
  /** Zahl am Symbol: ungelesene Nachrichten im NEON-Chat bzw. Mails im eigenen Postfach (design.md D5/D6). */
  // Neue Pinnwand-Karten: „Neu“ am Symbol, ohne Zahl und ohne Leuchten (design.md D18, wie beim Handbuch).
  const newClues = state.cluesSeen < state.clues.length;
  const iconCount = (app: AppId) => (app === 'chat' ? unreadCount(state, 'nyx') : app === 'mail' ? unreadMailCount(state) : 0);

  const focus = useCallback((app: AppId) => {
    zTop.current += 1;
    const z = zTop.current;
    setWins((ws) => ws.map((w) => (w.app === app ? { ...w, z } : w)));
  }, []);

  /** Taskleiste: Fenster nach vorn und Fokus hinein. (Mausklicks ins Fenster heben nur das Fenster an.) */
  const activate = (app: AppId) => {
    // Nach vorn holen über die Taskleiste beendet einen Tipp auf diese App wie das Öffnen (design.md D7).
    if (app === tipApp) act({ type: 'dismissTip' });
    focus(app);
    setFocusReq((r) => ({ app, n: (r?.n ?? 0) + 1 }));
  };

  const open = (app: AppId) => {
    // Lexikon und Fernwartung sind abgeleitet und nie „neu“: kein Eintrag im Spielstand (design.md D12).
    if (app !== 'lexikon' && app !== 'fernwartung' && app !== 'postfach') act({ type: 'openedApp', app });
    // Ein Tipp endet nur an seinem eigenen Ziel (Review S1): Die Mail beendet keinen Chat-Tipp.
    if (app === tipApp) act({ type: 'dismissTip' });
    if (opensRemotely(state, app)) {
      if (state.remote) setFar((f) => ({ open: f.open.includes(app) ? f.open : [...f.open, app], active: app }));
      showWindow('fernwartung');
    } else showWindow(app);
  };

  /** Eigenes Fenster öffnen oder nach vorn holen, Fokus hinein. */
  const showWindow = (app: AppId) => {
    zTop.current += 1;
    const z = zTop.current;
    setWins((ws) => {
      if (ws.some((w) => w.app === app)) return ws.map((w) => (w.app === app ? { ...w, z } : w));
      const offset = ws.length * 32;
      return [...ws, { app, x: iconsW + offset, y: app === 'fernwartung' ? 12 : 24 + offset, z }];
    });
    setFocusReq((r) => ({ app, n: (r?.n ?? 0) + 1 }));
  };

  // Andere Teile der Oberfläche (Hilfe-Panel) können eine App öffnen lassen; nur freigeschaltete Apps.
  const openRef = useRef(open);
  openRef.current = open;
  const hasRef = useRef((app: AppId) => hasApp(state, app));
  hasRef.current = (app) => hasApp(state, app);
  useEffect(
    () =>
      onOpenAppRequest((app) => {
        if (!hasRef.current(app)) return false;
        openRef.current(app);
        return true;
      }),
    [],
  );

  // Sitzung beginnt: Das Terminal zieht in den fremden Bildschirm um. Sitzung endet: Es kommt an derselben Stelle zurück,
  // damit die letzten Zeilen lesbar bleiben; der Fokus folgt nur, wenn der fremde Bildschirm vorn war.
  const host = state.remote?.host ?? null;
  const topRef = useRef<AppId | undefined>(undefined);
  const lastHost = useRef(host);
  useEffect(() => {
    if (lastHost.current === host) return;
    lastHost.current = host;
    setFar({ open: [], active: null });
    if (!host) {
      // Auch wenn dort zuletzt kein Terminal offen war: Es zeigt, dass man abgemeldet ist, und nimmt den Fokus auf.
      setWins((ws) => (ws.some((w) => w.app === 'fernwartung') ? ws.filter((w) => w.app !== 'terminal').map((w) => (w.app === 'fernwartung' ? { ...w, app: 'terminal' as AppId } : w)) : ws));
      if (topRef.current === 'fernwartung') setFocusReq((r) => ({ app: 'terminal', n: (r?.n ?? 0) + 1 }));
      return;
    }
    setWins((ws) => ws.filter((w) => w.app !== 'terminal'));
    openRef.current('terminal');
  }, [host]);

  /** Verweis, Knopf oder Terminal: Lexikon-Fenster öffnen oder nach vorn holen und zum Ziel springen (design.md D4). */
  const lexikon: LexikonApi = {
    open: (target, opener, query = '', opts = {}) => {
      lexOpener.current = opener ?? null;
      setLexNav((n) => ({ target, query, n: n.n + 1, focusContent: !!opts.focusContent }));
      open('lexikon');
    },
  };
  const lexRef = useRef(lexikon);
  lexRef.current = lexikon;
  // Stabile Funktion für den Kontext: Verweise rendern nicht bei jedem Desktop-Zustand neu.
  const [lexApi] = useState<LexikonApi>(() => ({ open: (...args) => lexRef.current.open(...args) }));

  const close = (app: AppId) => {
    // Lexikon: Fokus zurück zum auslösenden Verweis, solange er angezeigt wird (design.md D4).
    const opener = app === 'lexikon' ? lexOpener.current : null;
    if (app === 'lexikon') lexOpener.current = null;
    if (opener?.isConnected && !opener.closest('[inert],[hidden]')) opener.focus();
    // Sonst Fokus zurück auf das Symbol der App (sonst fiele er auf body).
    else document.querySelector<HTMLElement>(`[data-app-icon="${app}"]`)?.focus();
    setWins((ws) => ws.filter((w) => w.app !== app));
  };
  const move = (app: AppId, x: number, y: number) => setWins((ws) => ws.map((w) => (w.app === app ? { ...w, x, y } : w)));
  const topApp = wins.reduce<Win | null>((top, w) => (!top || w.z > top.z ? w : top), null)?.app;
  topRef.current = topApp;
  // Liegt das leuchtende Ziel auf dem fremden Rechner, leuchtet dessen Symbol, solange der fremde Bildschirm vorn ist,
  // sonst auf dem eigenen Desktop der Weg dorthin. Nie beide (attention-highlight).
  const farGlow = glow && host && topApp === 'fernwartung' && opensRemotely(state, glow) ? glow : null;
  const ownGlow = farGlow ? null : glow && opensRemotely(state, glow) ? 'fernwartung' : glow;
  // Ein Tipp endet, sobald sein Ziel-Fenster vorn ist (Browser-Abnahme B2): Sonst läge die Tipp-Karte über genau dem
  // Fenster, zu dem sie führt. Der Chat-Tipp endet erst, wenn die Nachrichten gelesen sind (Chat.tsx, Review M1).
  useEffect(() => {
    if (tipApp && tipApp !== 'chat' && (topApp === 'fernwartung' && host ? far.active : topApp) === tipApp) act({ type: 'dismissTip' });
  }, [tipApp, topApp, act, host, far.active]);

  return (
    <LexikonContext.Provider value={lexApi}>
    <div className="desktop" style={{ '--icons-w': `${iconsW}px` } as CSSProperties}>
      <DesktopBackground />
      <h1 className="sr-only">whoami: Hacker</h1>
      <ul className="desktop-icons" aria-label={ui('desktop.apps')} ref={iconsRef}>
        {DESKTOP_APPS.filter((a) => state.apps.includes(a.id) || (a.id === 'lexikon' && state.apps.includes('handbook')) || (a.id === 'fernwartung' && hasRemoteDesk(state))).map((a) => (
          <li key={a.id}>
            <button
              className={`desktop-icon ${a.id === ownGlow ? 'attn' : ''} ${a.id === 'fernwartung' && host ? 'connected' : ''}`}
              data-app-icon={a.id}
              data-glow={a.id === ownGlow || undefined}
              aria-label={[a.label, isNew(a.id) && ui('common.new'), a.id === 'handbook' && state.newHandbook.length > 0 && ui('desktop.newEntries'), a.id === 'pinnwand' && newClues && ui('desktop.newClues'), unreadLabel(a.id === 'mail' ? 'mail' : 'message', iconCount(a.id)), a.id === 'fernwartung' && host && ui('desktop.connected', { host })]
                .filter(Boolean)
                .join(', ')}
              onClick={() => (a.id === 'lexikon' && !wins.some((w) => w.app === 'lexikon') ? lexikon.open(null) : a.id === 'terminal' && host ? showWindow('terminal') : open(a.id))}
            >
              <span className="icon" aria-hidden="true">
                <AppIcon app={a.id} size="tile" />
                {(isNew(a.id) || (a.id === 'handbook' && state.newHandbook.length > 0) || (a.id === 'pinnwand' && newClues)) && (
                  <span className="badge">{ui('common.newBig')}</span>
                )}
                <Count n={iconCount(a.id)} />
              </span>
              <span>{a.label}</span>
            </button>
          </li>
        ))}
      </ul>

      {wins.map((w) => (
        <Window
          key={w.app}
          app={w.app}
          title={w.app === 'fernwartung' && host ? ui('rdp.title', { host }) : label(w.app)}
          remote={w.app === 'fernwartung' && !!host}
          win={w}
          active={w.app === topApp}
          focusSignal={focusReq?.app === w.app ? focusReq.n : 0}
          onFocus={() => focus(w.app)}
          onClose={() => close(w.app)}
          onMove={(x, y) => move(w.app, x, y)}
        >
          <WindowActive.Provider value={w.app === topApp}>
            {w.app === 'lexikon' ? (
              <LexikonView
                nav={lexNav}
                onOpenHandbook={(id) => {
                  open('handbook');
                  showHandbookEntry(id);
                }}
              />
            ) : w.app === 'fernwartung' ? (
              <RemoteDesktop
                open={far.open}
                active={far.active}
                focusSignal={focusReq?.app === 'fernwartung' ? focusReq.n : 0}
                glow={farGlow}
                onOpen={open}
                onClose={(app) =>
                  setFar((f) => {
                    const rest = f.open.filter((a) => a !== app);
                    return { open: rest, active: rest.at(-1) ?? null };
                  })
                }
                renderApp={(app) => appContent(app, state.pages)}
              />
            ) : w.app === 'terminal' && host ? (
              <TerminalAway host={host} onGo={() => open('terminal')} />
            ) : (
              appContent(w.app, state.pages)
            )}
          </WindowActive.Provider>
        </Window>
      ))}

      {/* Vier Zonen (design.md D20): Identität (Anzeigen), Aufgabe (Werkzeug), Fenster (Knöpfe), System (Werkzeuge). */}
      <footer className="taskbar">
        <div className="taskbar-zone taskbar-identity" role="group" aria-label={ui('desktop.zone.identity')}>
          <span className="taskbar-item taskbar-status taskbar-user mono">{state.name}@neon</span>
          <DeviceLabel />
          <button
            type="button"
            className="taskbar-item taskbar-status rank-btn"
            aria-label={ui('desktop.rankOpen', { rank: rankName })}
            aria-haspopup="dialog"
            onClick={() => setRanksOpen(true)}
          >
            <span className="taskbar-label">{ui('desktop.rank')}</span> <strong>{rankName}</strong>
          </button>
        </div>
        <div className="taskbar-zone taskbar-task" role="group" aria-label={ui('task.bar')}>
          <TaskButton onOpenFolder={() => setRanksOpen(true)} />
        </div>
        <TaskbarWindows apps={wins.map((w) => w.app)} topApp={topApp} label={label} onActivate={activate} />
        <div className="taskbar-zone taskbar-system" role="group" aria-label={ui('desktop.zone.system')}>
          <GuardButtons className="taskbar-item taskbar-tool" />
          <span className="taskbar-help" />
          <span className="taskbar-settings" />
        </div>
      </footer>
      {ranksOpen && (
        <RankOverview current={state.rank} onClose={() => setRanksOpen(false)}>
          <MissionFolder
            onOpenGate={(id) => {
              setRanksOpen(false);
              guard?.openGate(id);
            }}
          />
        </RankOverview>
      )}
    </div>
    </LexikonContext.Provider>
  );
}

/**
 * Geräte-Kennung (device-context): Text und Symbol, nie nur Farbe. Bei Platzmangel zeigt CSS nur den Rechnernamen;
 * der zugängliche Text bleibt vollständig.
 */
function DeviceLabel() {
  const { state } = useGame();
  const d = currentDevice(state);
  const full = d.kind === 'remote' ? ui('device.remote', { host: d.host }) : d.kind === 'connecting' ? ui('device.connecting', { host: d.host }) : ui('device.own');
  return (
    <span className={`taskbar-item taskbar-status taskbar-device ${d.kind === 'remote' ? 'remote' : ''}`}>
      {d.kind === 'connecting' ? <span aria-hidden="true">…</span> : <UiIcon name={d.kind === 'remote' ? 'remote' : 'device'} />}
      <span className="device-long" aria-hidden="true">
        {full}
      </span>
      <span className="device-short" aria-hidden="true">
        {d.kind === 'own' ? ui('device.ownShort') : d.host}
      </span>
      <span className="sr-only">{full}</span>
    </span>
  );
}

function Window({
  app,
  title,
  remote,
  win,
  active,
  focusSignal,
  children,
  onFocus,
  onClose,
  onMove,
}: {
  app: AppId;
  title: string;
  /** Der Bildschirm des verbundenen Rechners: Akzent `remote`. */
  remote?: boolean;
  win: Win;
  active: boolean;
  focusSignal: number;
  children: ReactNode;
  onFocus: () => void;
  onClose: () => void;
  onMove: (x: number, y: number) => void;
}) {
  const drag = useRef<{ dx: number; dy: number } | null>(null);
  const ref = useRef<HTMLElement>(null);
  const titleId = useId();
  useFocusRescue(ref);

  // Öffnen/Wechseln: Fokus ins Fenster (erstes Element, sonst das Fenster selbst).
  useEffect(() => {
    const el = ref.current;
    if (!el || focusSignal === 0 || el.contains(document.activeElement)) return;
    const body = el.querySelector<HTMLElement>('.window-body');
    (body ? (body.querySelector<HTMLElement>('[autofocus]') ?? focusableIn(body)[0]) : null)?.focus({ preventScroll: true });
    if (!el.contains(document.activeElement)) el.focus({ preventScroll: true });
  }, [focusSignal]);

  return (
    <section
      ref={ref}
      tabIndex={-1}
      className={`window ${active ? 'active' : ''} ${remote ? 'remote' : ''} ${app === 'fernwartung' ? 'window-wide' : ''}`}
      style={{ '--x': `${win.x}px`, '--y': `${win.y}px`, zIndex: 10 + win.z } as CSSProperties}
      aria-labelledby={titleId}
      onMouseDownCapture={onFocus}
      onFocusCapture={() => !active && onFocus()}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented && !(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement || e.target instanceof HTMLSelectElement)) {
          e.preventDefault();
          onClose();
        }
      }}
    >
      <header
        className="window-title"
        onPointerDown={(e) => {
          if ((e.target as HTMLElement).closest('button')) return;
          drag.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
          (e.currentTarget as HTMLElement).setPointerCapture?.(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          // Begrenzung am Display (Desktop-Fläche), nicht am Browserfenster: Titelleiste und Schließen-Knopf bleiben sichtbar.
          const desktop = ref.current?.closest<HTMLElement>('.desktop');
          const w = desktop?.clientWidth || window.innerWidth;
          const h = desktop?.clientHeight || window.innerHeight;
          onMove(
            Math.min(Math.max(0, e.clientX - drag.current.dx), Math.max(0, w - 120)),
            Math.min(Math.max(0, e.clientY - drag.current.dy), Math.max(0, h - 100)),
          );
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      >
        {/* Symbol außerhalb von <h2>: Der Name des Fensters (aria-labelledby) bleibt allein der Titel (add-neon-optik D6). */}
        <span className="window-title-main">
          <AppIcon app={app} />
          <h2 id={titleId} className="window-heading">
            {title}
          </h2>
        </span>
        <button className="window-close" aria-label={ui('desktop.closeWindow', { title })} onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="window-body">{children}</div>
    </section>
  );
}

import { useCallback, useRef, useState, type ReactNode } from 'react';
import { useGame } from '../engine/GameContext';
import { RANKS } from '../engine/reducer';
import type { AppId } from '../engine/types';
import { MailApp } from './apps/Mail';
import { HandbookApp } from './apps/Handbook';
import { Browser } from './apps/Browser';
import { ChatApp } from './apps/Chat';
import { PinnwandApp } from './apps/Pinnwand';
import { WerkstattApp } from './apps/Werkstatt';
import { BerichtApp } from './apps/Bericht';
import { TerminalApp } from './apps/Terminal';

export const DESKTOP_APPS: Array<{ id: AppId; label: string; icon: string }> = [
  { id: 'mail', label: 'Mail', icon: '✉' },
  { id: 'handbook', label: 'Handbuch', icon: '📖' },
  { id: 'browser', label: 'Browser', icon: '🌐' },
  { id: 'chat', label: 'NEON-Chat', icon: '◆' },
  { id: 'pinnwand', label: 'Pinnwand', icon: '📌' },
  { id: 'werkstatt', label: 'Passwort-Werkstatt', icon: '🔧' },
  { id: 'bericht', label: 'Bericht', icon: '📝' },
  { id: 'terminal', label: 'Terminal', icon: '>_' },
];

function appContent(app: AppId): ReactNode {
  switch (app) {
    case 'mail':
      return <MailApp />;
    case 'handbook':
      return <HandbookApp />;
    case 'browser':
      return <Browser allowed={['fotobox-mika', 'fotobox-login', 'neon-home', 'neon-team']} initial="fotobox-mika" />;
    case 'chat':
      return <ChatApp />;
    case 'pinnwand':
      return <PinnwandApp />;
    case 'werkstatt':
      return <WerkstattApp />;
    case 'bericht':
      return <BerichtApp />;
    case 'terminal':
      return <TerminalApp />;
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

export function Desktop() {
  const { state, act } = useGame();
  const [wins, setWins] = useState<Win[]>([]);
  const zTop = useRef(1);
  const label = (app: AppId) => DESKTOP_APPS.find((a) => a.id === app)?.label ?? app;

  const focus = useCallback((app: AppId) => {
    zTop.current += 1;
    const z = zTop.current;
    setWins((ws) => ws.map((w) => (w.app === app ? { ...w, z } : w)));
  }, []);

  const open = (app: AppId) => {
    act({ type: 'openedApp', app });
    if (app === 'mail') act({ type: 'dismissTip' });
    zTop.current += 1;
    const z = zTop.current;
    setWins((ws) => {
      if (ws.some((w) => w.app === app)) return ws.map((w) => (w.app === app ? { ...w, z } : w));
      const offset = ws.length * 32;
      return [...ws, { app, x: 140 + offset, y: 40 + offset, z }];
    });
  };

  const close = (app: AppId) => setWins((ws) => ws.filter((w) => w.app !== app));
  const move = (app: AppId, x: number, y: number) => setWins((ws) => ws.map((w) => (w.app === app ? { ...w, x, y } : w)));
  const topApp = wins.reduce<Win | null>((top, w) => (!top || w.z > top.z ? w : top), null)?.app;

  return (
    <div className="desktop">
      <ul className="desktop-icons" aria-label="Apps">
        {DESKTOP_APPS.filter((a) => state.apps.includes(a.id)).map((a) => (
          <li key={a.id}>
            <button
              className="desktop-icon"
              aria-label={[a.label, state.newApps.includes(a.id) && 'neu', a.id === 'chat' && state.unread.includes('nyx') && 'ungelesene Nachricht']
                .filter(Boolean)
                .join(', ')}
              onClick={() => open(a.id)}
            >
              <span className="icon mono" aria-hidden="true">
                {a.icon}
              </span>
              <span>{a.label}</span>
              {state.newApps.includes(a.id) && <span className="badge">Neu</span>}
              {a.id === 'chat' && state.unread.includes('nyx') && <span className="badge">✉</span>}
            </button>
          </li>
        ))}
      </ul>

      {wins.map((w) => (
        <Window
          key={w.app}
          title={label(w.app)}
          win={w}
          active={w.app === topApp}
          onFocus={() => focus(w.app)}
          onClose={() => close(w.app)}
          onMove={(x, y) => move(w.app, x, y)}
        >
          {appContent(w.app)}
        </Window>
      ))}

      <footer className="taskbar">
        <span className="taskbar-user mono">
          {state.name}@neon · Rang: <strong>{state.rank >= 0 ? RANKS[state.rank] : '–'}</strong>
        </span>
        <nav className="taskbar-windows" aria-label="Offene Fenster">
          {wins.map((w) => (
            <button key={w.app} className={`btn small ${w.app === topApp ? 'active' : ''}`} onClick={() => focus(w.app)}>
              {label(w.app)}
            </button>
          ))}
        </nav>
      </footer>
    </div>
  );
}

function Window({
  title,
  win,
  active,
  children,
  onFocus,
  onClose,
  onMove,
}: {
  title: string;
  win: Win;
  active: boolean;
  children: ReactNode;
  onFocus: () => void;
  onClose: () => void;
  onMove: (x: number, y: number) => void;
}) {
  const drag = useRef<{ dx: number; dy: number } | null>(null);

  return (
    <section
      className={`window ${active ? 'active' : ''}`}
      style={{ left: win.x, top: win.y, zIndex: 10 + win.z }}
      aria-label={title}
      onMouseDownCapture={onFocus}
      onFocusCapture={() => !active && onFocus()}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && !e.defaultPrevented) {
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
          onMove(Math.max(0, e.clientX - drag.current.dx), Math.max(0, e.clientY - drag.current.dy));
        }}
        onPointerUp={() => {
          drag.current = null;
        }}
      >
        <span>{title}</span>
        <button className="window-close" aria-label={`${title} schließen`} onClick={onClose}>
          ✕
        </button>
      </header>
      <div className="window-body">{children}</div>
    </section>
  );
}

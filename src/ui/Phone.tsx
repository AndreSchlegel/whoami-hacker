import { useEffect, useRef, useState } from 'react';
import { useFocusRescue } from './focus';
import { useGame } from '../engine/GameContext';
import type { AppId, ConvId, PageId } from '../engine/types';
import { ConvList, ConvView, PROFILES } from './apps/Chat';
import { Browser } from './apps/Browser';
import { useT } from './useT';

type PhoneView = { app: 'home' } | { app: 'messages' } | { app: 'phoneBrowser'; page: PageId } | { app: 'neon'; conv?: ConvId };

const PHONE_APPS: Array<{ id: AppId; label: string; icon: string }> = [
  { id: 'messages', label: 'Nachrichten', icon: '💬' },
  { id: 'phoneBrowser', label: 'Browser', icon: '🌐' },
  { id: 'neon', label: 'NEON', icon: '◆' },
];

export function Phone() {
  const { state, act } = useGame();
  const t = useT();
  const [view, setView] = useState<PhoneView>({ app: 'home' });
  const screenRef = useRef<HTMLDivElement>(null);
  useFocusRescue(screenRef);
  const viewKey = JSON.stringify(view);
  const firstRender = useRef(true);

  // Nach einem App-Wechsel den Fokus auf den neuen Inhalt setzen (Tastaturbedienung).
  useEffect(() => {
    if (firstRender.current) {
      firstRender.current = false;
      return;
    }
    screenRef.current?.focus();
  }, [viewKey]);

  const open = (app: AppId) => {
    act({ type: 'openedApp', app });
    act({ type: 'dismissTip' });
    if (app === 'phoneBrowser') setView({ app, page: 'neon-home' });
    else if (app === 'neon') setView({ app });
    else setView({ app: 'messages' });
  };

  // Benachrichtigung für die neueste ungelesene Unterhaltung, die gerade nicht offen ist.
  const openConv: ConvId | null =
    view.app === 'messages' ? 'ayla' : view.app === 'neon' && view.conv ? view.conv : null;
  const notifyConv = state.unread.find((c) => c !== openConv && !state.blocked.includes(c));
  const lastMsg = notifyConv ? [...state.messages].reverse().find((m) => m.conv === notifyConv) : undefined;

  const openNotification = () => {
    if (!notifyConv) return;
    act({ type: 'dismissTip' });
    if (notifyConv === 'ayla') open('messages');
    else {
      act({ type: 'openedApp', app: 'neon' });
      setView({ app: 'neon', conv: notifyConv });
    }
  };

  return (
    <div className="phone-wrap">
      <section className="phone" aria-label="Smartphone">
        <h1 className="sr-only">whoami: Hacker – Smartphone</h1>
        <div className="phone-status">
          <span>{new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>📶 🔋</span>
        </div>
        <div role="status" className="sr-only">
          {notifyConv && lastMsg ? `Neue Nachricht von ${PROFILES[notifyConv].name}` : ''}
        </div>
        {notifyConv && lastMsg && (
          <button className="notification" aria-label={`Nachricht von ${PROFILES[notifyConv].name} öffnen`} onClick={openNotification}>
            <strong>{PROFILES[notifyConv].name}</strong>
            <span className="notification-text">{t(lastMsg.textId)}</span>
          </button>
        )}
        <div className="phone-screen" ref={screenRef} tabIndex={-1}>
          {view.app === 'home' && (
            <div className="phone-home">
              {PHONE_APPS.filter((a) => state.apps.includes(a.id)).map((a) => (
                <button key={a.id} className="phone-icon" onClick={() => open(a.id)}>
                  <span className="icon" aria-hidden="true">
                    {a.icon}
                  </span>
                  {a.label}
                  {state.newApps.includes(a.id) && <span className="badge">neu</span>}
                </button>
              ))}
            </div>
          )}
          {view.app === 'messages' && <ConvView conv="ayla" onLink={(page) => setView({ app: 'phoneBrowser', page })} />}
          {view.app === 'phoneBrowser' && <Browser allowed={['neon-home', 'neon-team']} initial={view.page} />}
          {view.app === 'neon' &&
            (view.conv ? (
              <ConvView key={view.conv} conv={view.conv} />
            ) : (
              <ConvList
                convs={(['nyx', 'fake'] as ConvId[]).filter((c) => state.messages.some((m) => m.conv === c))}
                onOpen={(c) => setView({ app: 'neon', conv: c })}
              />
            ))}
        </div>
        <nav className="phone-nav" aria-label="Handy-Navigation">
          {view.app === 'neon' && view.conv && (
            <button className="btn small" onClick={() => setView({ app: 'neon' })}>
              ‹ Chats
            </button>
          )}
          <button className="btn small" onClick={() => setView({ app: 'home' })} aria-label="Startbildschirm">
            ⌂ Home
          </button>
        </nav>
      </section>
    </div>
  );
}

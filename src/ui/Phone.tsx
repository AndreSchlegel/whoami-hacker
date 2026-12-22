import { useEffect, useRef, useState } from 'react';
import { focusWithPulse, useFocusRescue } from './focus';
import { useGame } from '../engine/GameContext';
import { unreadConvs, unreadCount } from '../engine/selectors';
import { Count, unreadLabel } from './Count';
import { phoneGlowTarget } from '../logic/orientation';
import { TaskButton } from './TaskButton';
import type { AppId, ConvId, PageId } from '../engine/types';
import { ConvList, ConvView } from './apps/Chat';
import { PROFILES } from '../content/de/world';
import { ui } from '../logic/text';
import { Browser } from './apps/Browser';
import { useT } from './useT';
import { Modal } from './Modal';
import { AppIcon } from './AppIcon';
import { LexikonContext, LexikonView, type LexikonApi, type LexikonNav } from './lexikon';

type PhoneView = { app: 'home' } | { app: 'messages' } | { app: 'phoneBrowser'; page: PageId } | { app: 'neon'; conv?: ConvId };

const PHONE_APPS = [
  { id: 'messages', label: ui('phone.app.messages') },
  { id: 'phoneBrowser', label: ui('phone.app.phoneBrowser') },
  { id: 'neon', label: ui('phone.app.neon') },
] as const satisfies ReadonlyArray<{ id: AppId; label: string }>;

export function Phone() {
  const { state, act } = useGame();
  const t = useT();
  const [view, setView] = useState<PhoneView>({ app: 'home' });
  // Lexikon auf dem Smartphone: ein Dialog über der App (add-lexikon-verweise D3). Der Dialog gibt den Fokus beim
  // Schließen selbst an den Verweis zurück. Nichts davon wird gespeichert.
  const [lex, setLex] = useState<(LexikonNav & { opener: HTMLElement | null }) | null>(null);
  const [lexApi] = useState<LexikonApi>(() => ({
    // Den Auslöser merken: Der Dialog gibt den Fokus dorthin zurück, auch wenn der Klick ihn nicht fokussiert hat (Review S1).
    open: (target, opener, query = '', opts = {}) =>
      setLex((n) => ({ target, query, n: (n?.n ?? 0) + 1, focusContent: !!opts.focusContent, opener: n?.opener ?? opener ?? null })),
  }));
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

  /** Link aus einem Chat (Nachricht oder „Auf der Teamseite prüfen“): Handy-Browser mit dieser Seite (Spieletest F1). */
  const openPage = (page: PageId) => {
    act({ type: 'openedApp', app: 'phoneBrowser' });
    setView({ app: 'phoneBrowser', page });
  };

  // Benachrichtigung für die neueste ungelesene Unterhaltung, die gerade nicht offen ist.
  /** Zahl an den Nachrichten-Apps: Ayla in „Nachrichten“, Nyx und das Fake-Konto in „NEON“ (blockiert zählt nicht). */
  const phoneCount = (app: AppId) => (app === 'messages' ? unreadCount(state, 'ayla') : app === 'neon' ? unreadCount(state, 'nyx') + unreadCount(state, 'fake') : 0);
  const openConv: ConvId | null =
    view.app === 'messages' ? 'ayla' : view.app === 'neon' && view.conv ? view.conv : null;
  const notifyConv = unreadConvs(state).find((c) => c !== openConv);
  // Höchstens ein leuchtendes Ziel (design.md D4): die Benachrichtigung vor allem, sonst Tipp-Ziel oder neue Fokus-App.
  const glow = phoneGlowTarget(state, openConv);
  const lastMsg = notifyConv ? [...state.messages].reverse().find((m) => m.conv === notifyConv) : undefined;

  // Erscheint eine Benachrichtigung, ist sie das nächste Tab-Ziel: Der Fokus liegt sonst auf dem Container
  // dahinter (nach Szenen- oder App-Wechsel), und ein einfaches Tab würde sie überspringen.
  const notifRef = useRef<HTMLButtonElement>(null);
  const notifId = notifyConv && lastMsg ? lastMsg.id : null;
  useEffect(() => {
    if (!notifId) return;
    const a = document.activeElement;
    // Nur ein wirklich freier Fokus wird verschoben; der Container der geöffneten App (`screenRef`) zählt nicht.
    const idle = !a || a === document.body || a.classList.contains('game');
    if (idle && notifRef.current) focusWithPulse(notifRef.current);
  }, [notifId]);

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
    <LexikonContext.Provider value={lexApi}>
    <div className="phone-wrap">
      <section className="phone" aria-label={ui('phone.label')}>
        <h1 className="sr-only">{ui('phone.heading')}</h1>
        <div className="phone-status">
          <span>{new Date().toLocaleTimeString('de-DE', { hour: '2-digit', minute: '2-digit' })}</span>
          <span>📶 🔋</span>
        </div>
        <div role="status" className="sr-only">
          {notifyConv && lastMsg ? ui('phone.newMessage', { name: PROFILES[notifyConv].name }) : ''}
        </div>
        {notifyConv && lastMsg && (
          <button
            ref={notifRef}
            className="notification attn"
            aria-label={`${ui('phone.openMessage', { name: PROFILES[notifyConv].name })}, ${ui('common.new')}`}
            onClick={openNotification}
          >
            <strong>{PROFILES[notifyConv].name}</strong>
            <span className="notification-text">{t(lastMsg.textId)}</span>
          </button>
        )}
        <div className="phone-screen" ref={screenRef} tabIndex={-1}>
          {view.app === 'home' && (
            <div className="phone-home">
              {PHONE_APPS.filter((a) => state.apps.includes(a.id)).map((a) => (
                <button
                  key={a.id}
                  aria-label={[a.label, state.newApps.includes(a.id) && ui('common.new'), unreadLabel('message', phoneCount(a.id))].filter(Boolean).join(', ')}
                  // Solange eine Benachrichtigung zu sehen ist, ist sie das einzige auffällige Ziel; „neu“ bleibt im Namen.
                  className={`phone-icon ${a.id === glow ? 'attn' : ''}`}
                  onClick={() => open(a.id)}
                >
                  <span className="icon" aria-hidden="true">
                    <AppIcon app={a.id} size="tile" />
                    {state.newApps.includes(a.id) && <span className="badge">{ui('common.new')}</span>}
                    <Count n={phoneCount(a.id)} />
                  </span>
                  {a.label}
                </button>
              ))}
            </div>
          )}
          {view.app === 'messages' && <ConvView conv="ayla" onLink={openPage} />}
          {view.app === 'phoneBrowser' && <Browser allowed={['neon-home', 'neon-team']} initial={view.page} />}
          {view.app === 'neon' &&
            (view.conv ? (
              <ConvView key={view.conv} conv={view.conv} onLink={openPage} />
            ) : (
              <ConvList
                convs={(['nyx', 'fake'] as ConvId[]).filter((c) => state.messages.some((m) => m.conv === c))}
                onOpen={(c) => setView({ app: 'neon', conv: c })}
              />
            ))}
        </div>
        <nav className="phone-nav" aria-label={ui('phone.nav')}>
          {view.app === 'neon' && view.conv && (
            <button className="btn small" onClick={() => setView({ app: 'neon' })}>
              {ui('phone.chats')}
            </button>
          )}
          <button className="btn small" onClick={() => setView({ app: 'home' })} aria-label={ui('phone.homeAria')}>
            {ui('phone.home')}
          </button>
        </nav>
      </section>
      {/* Leiste außerhalb des Smartphone-Bildschirms (task-display „Aufgabe im Prolog“): Aufgabe und Platz für die Hilfe. */}
      <div className="phone-bar" role="group" aria-label={ui('task.bar')}>
        <TaskButton />
        <span className="taskbar-help phone-bar-help" />
      </div>
      {lex && (
        <Modal title={ui('desktop.app.lexikon')} onClose={() => setLex(null)} className="lexikon-modal" returnFocus={lex.opener}>
          <LexikonView nav={lex} />
          <div className="row">
            <button type="button" className="btn" onClick={() => setLex(null)}>
              {ui('common.close')}
            </button>
          </div>
        </Modal>
      )}
    </div>
    </LexikonContext.Provider>
  );
}

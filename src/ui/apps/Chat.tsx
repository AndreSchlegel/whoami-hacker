import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { unreadCount } from '../../engine/selectors';
import type { ConvId, PageId } from '../../engine/types';
import { useT } from '../useT';
import { PROFILES, SPEAKERS } from '../../content/de/world';
import { ui } from '../../logic/text';
import { useSeen } from '../useSeen';
import { openBrowserPage } from '../bridge';
import { Count, unreadLabel } from '../Count';
import { tipTarget } from '../../content/de/tips';

const TYPING_MS = { on: 900, off: 250 };

export function ConvView({ conv, onLink }: { conv: ConvId; onLink?: (page: PageId) => void }) {
  const { state, act } = useGame();
  const t = useT();
  const messages = state.messages.filter((m) => m.conv === conv);
  const [shown, setShown] = useState(messages.length);
  const [profileOpen, setProfileOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const blocked = state.blocked.includes(conv);
  const profile = PROFILES[conv];
  // Neue Nachrichten (seit dem letzten Verlassen) tragen den Hervorhebungsrahmen, bis die Unterhaltung verlassen wird.
  const firstUnseen = useSeen(conv, shown);

  // Neue Nachrichten nacheinander mit Tipp-Animation einblenden.
  useEffect(() => {
    if (shown >= messages.length) return;
    const id = setTimeout(() => setShown((n) => n + 1), state.settings.effects ? TYPING_MS.on : TYPING_MS.off);
    return () => clearTimeout(id);
  }, [shown, messages.length, state.settings.effects]);

  useEffect(() => {
    act({ type: 'readConv', conv, n: shown });
  }, [conv, shown, act]);
  // Ein Tipp zum NEON-Chat endet, sobald die Unterhaltung mit Nyx bis zur letzten (wartenden) Nachricht zu sehen ist
  // (design.md D7), auch wenn der Chat schon offen war.
  const chatTip = conv === 'nyx' && tipTarget(state.tip) === 'chat';
  const allShown = shown >= messages.length;
  useEffect(() => {
    if (chatTip && allShown) act({ type: 'dismissTip' });
  }, [chatTip, allShown, act]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [shown, state.chosen]);

  const typing = shown < messages.length;
  // Gemeinsamer NEON-Chat mit mehreren Mitgliedern (Mission 2): Name der Absender:in als Text über jeder Nachricht.
  const group = messages.some((m) => m.from && m.from !== 'nyx');
  const members = [...new Set(messages.flatMap((m) => (m.from ? [m.from] : [])))].filter((f) => f !== 'nyx' && SPEAKERS[f].code);
  const senderName = (from: string | undefined) => (from ? SPEAKERS[from as keyof typeof SPEAKERS].name : profile.name);

  return (
    <div className="conv">
      <header className="conv-header">
        <button className="link-btn" aria-expanded={profileOpen} onClick={() => setProfileOpen((o) => !o)}>
          {profile.name} <span className="muted">· {ui('chat.profile')} {profileOpen ? '▲' : '▼'}</span>
        </button>
        {profileOpen && (
          <div className="profile-card">
            <div>{profile.info}</div>
            {profile.code && (
              <div>
                {ui('chat.code')} <strong className="mono">{profile.code}</strong>
              </div>
            )}
            {members.map((f) => (
              <div key={f}>
                {SPEAKERS[f].name} · {ui('chat.code')} <strong className="mono">{SPEAKERS[f].code}</strong>
              </div>
            ))}
          </div>
        )}
      </header>
      <div className="conv-body" aria-live="polite">
        {messages.slice(0, shown).map((m, i) => {
          const chosen = state.chosen[m.id];
          const fresh = i >= firstUnseen;
          return (
            <div key={m.id} className="msg-group">
              {group && <p className={`msg-from from-${m.from ?? 'nyx'}`}>{senderName(m.from)}</p>}
              <p className={`bubble them ${fresh ? 'attn' : ''}`}>
                {fresh && <span className="sr-only">{ui('common.newBig')}: </span>}
                {t(m.textId)}
              </p>
              {m.link && (
                <button className="btn small link-bubble" onClick={() => onLink?.(m.link!)}>
                  🔗 {t('link.open')}
                </button>
              )}
              {m.choices && !chosen && !blocked && (
                <div className="choices">
                  {m.choices.map((c) => (
                    <button key={c} className="btn small" onClick={() => act({ type: 'choose', messageId: m.id, choiceId: c })}>
                      {t(`choice.${c}`)}
                    </button>
                  ))}
                </div>
              )}
              {chosen && <p className="bubble me">{t(`choice.${chosen}`)}</p>}
            </div>
          );
        })}
        {typing && (
          <p className="bubble them typing" role="status">
            <span className="sr-only">{ui('chat.typing', { name: senderName(messages[shown]?.from) })}</span>
            <span aria-hidden="true">●</span>
            <span aria-hidden="true">●</span>
            <span aria-hidden="true">●</span>
          </p>
        )}
        {blocked && <p className="system-note">{ui('chat.blockedNote')}</p>}
        <div ref={endRef} />
      </div>
    </div>
  );
}

/** Liste von Unterhaltungen (NEON-App auf dem Handy). */
export function ConvList({ convs, onOpen }: { convs: ConvId[]; onOpen: (c: ConvId) => void }) {
  const { state } = useGame();
  return (
    <ul className="conv-list">
      {convs.map((c) => (
        <li key={c}>
          <button
            className="conv-item"
            aria-label={[PROFILES[c].name, unreadLabel('message', unreadCount(state, c)), state.blocked.includes(c) && ui('chat.blockedTag').replace(/^ · /, '')].filter(Boolean).join(', ')}
            onClick={() => onOpen(c)}
          >
            <strong>{PROFILES[c].name}</strong>
            <Count n={unreadCount(state, c)} />
            {state.blocked.includes(c) && <span className="muted">{ui('chat.blockedTag')}</span>}
          </button>
        </li>
      ))}
    </ul>
  );
}

/** Chat-App auf dem Laptop: nur Nyx. */
export function ChatApp() {
  return <ConvView conv="nyx" onLink={openBrowserPage} />;
}

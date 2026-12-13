import { useEffect, useId, useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { unreadCount } from '../../engine/selectors';
import type { ConvId, PageId } from '../../engine/types';
import { useT } from '../useT';
import { PROFILES, SPEAKERS } from '../../content/de/world';
import { ui } from '../../logic/text';
import { useWindowActive } from '../windowActive';
import { useReducedMotion } from '../backgroundStatus';
import { openBrowserPage } from '../bridge';
import { Count, unreadLabel } from '../Count';
import { tipTarget } from '../../content/de/tips';
import { answerFor, askText, type AskPart } from '../../logic/ask';

const TYPING_MS = { on: 900, off: 250 };
/** Höchstlänge einer Frage an Nyx und Zahl der sichtbaren Fragen (ältere fallen weg). */
const ASK_MAX = 200;
const ASK_KEEP = 10;
/** Dauer der drei Pulse von `.attn` (3 × 1,4 s). */
const FLASH_MS = 4200;

export function ConvView({ conv, onLink }: { conv: ConvId; onLink?: (page: PageId) => void }) {
  const { state, act } = useGame();
  const t = useT();
  const messages = state.messages.filter((m) => m.conv === conv);
  const [shown, setShown] = useState(messages.length);
  const [profileOpen, setProfileOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const blocked = state.blocked.includes(conv);
  const profile = PROFILES[conv];
  const active = useWindowActive();
  const reduced = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement>(null);
  const readUpTo = Object.hasOwn(state.readUpTo, conv) ? (state.readUpTo[conv] ?? 0) : 0;
  // Höchster Index + 1 der fertig getippten Blasen, die mindestens zur Hälfte sichtbar sind (design.md D13).
  const [visibleUpTo, setVisibleUpTo] = useState(() => (typeof IntersectionObserver === 'undefined' ? Infinity : 0));
  // Blasen, die bei diesem Lesen von ungelesen auf gelesen wechselten: Sie leuchten (drei Pulse bzw. statisch).
  const [flash, setFlash] = useState<{ from: number; to: number } | null>(null);
  // Fragen an Nyx: nur Antwortschlüssel und Aufgabe, nie der eingetippte Text; nur lokal, verworfen beim Verlassen.
  const [asked, setAsked] = useState<Array<{ id: number; parts: AskPart[]; ready: boolean }>>([]);
  const askId = useRef(0);
  const askTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => askTimers.current.forEach(clearTimeout), []);
  const ask = (input: string) => {
    const id = ++askId.current;
    setAsked((list) => [...list.slice(-(ASK_KEEP - 1)), { id, parts: answerFor(input, state), ready: false }]);
    askTimers.current.push(
      setTimeout(() => setAsked((list) => list.map((q) => (q.id === id ? { ...q, ready: true } : q))), state.settings.effects ? TYPING_MS.on : TYPING_MS.off),
    );
  };

  // Neue Nachrichten nacheinander mit Tipp-Animation einblenden.
  useEffect(() => {
    if (shown >= messages.length) return;
    const id = setTimeout(() => setShown((n) => n + 1), state.settings.effects ? TYPING_MS.on : TYPING_MS.off);
    return () => clearTimeout(id);
  }, [shown, messages.length, state.settings.effects]);

  // Sichtbarkeit der Blasen: IntersectionObserver mit Schwelle 0.5; ohne Observer gilt „fertig getippt“ als sichtbar.
  useEffect(() => {
    const body = bodyRef.current;
    if (!body || typeof IntersectionObserver === 'undefined') return;
    const seen = new Set<number>();
    const io = new IntersectionObserver(
      (entries) => {
        for (const e of entries) {
          const i = Number((e.target as HTMLElement).dataset.index);
          if (e.isIntersecting && e.intersectionRatio >= 0.5) seen.add(i);
          else seen.delete(i);
        }
        setVisibleUpTo(seen.size ? Math.max(...seen) + 1 : 0);
      },
      { root: body, threshold: 0.5 },
    );
    body.querySelectorAll('.bubble[data-index]').forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [shown]);

  // Gelesen = fertig getippt, sichtbar und im vorderen Fenster (bzw. offene Unterhaltung am Smartphone).
  const seenNow = active ? Math.min(shown, visibleUpTo) : 0;
  useEffect(() => {
    if (seenNow <= readUpTo) return;
    setFlash({ from: readUpTo, to: seenNow });
    act({ type: 'readConv', conv, n: seenNow });
  }, [conv, seenNow, readUpTo, act]);

  // Mit Effekten endet das Leuchten nach den drei Pulsen; ohne Effekte bzw. mit „Bewegung reduzieren“ bleibt ein
  // statischer Rahmen bis zum Verlassen oder bis zur nächsten gelesenen Nachricht.
  const pulsing = state.settings.effects && !reduced;
  useEffect(() => {
    if (!flash || !pulsing) return;
    const id = setTimeout(() => setFlash(null), FLASH_MS);
    return () => clearTimeout(id);
  }, [flash, pulsing]);
  // Ein Tipp zum NEON-Chat endet, sobald die Unterhaltung mit Nyx bis zur letzten (wartenden) Nachricht zu sehen ist
  // (design.md D7), auch wenn der Chat schon offen war.
  const chatTip = conv === 'nyx' && tipTarget(state.tip) === 'chat';
  const allShown = shown >= messages.length;
  useEffect(() => {
    if (chatTip && allShown) act({ type: 'dismissTip' });
  }, [chatTip, allShown, act]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [shown, state.chosen, asked]);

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
      <div className="conv-body" aria-live="polite" ref={bodyRef}>
        {messages.slice(0, shown).map((m, i) => {
          const chosen = state.chosen[m.id];
          const fresh = !!flash && i >= flash.from && i < flash.to;
          return (
            <div key={m.id} className="msg-group">
              {group && <p className={`msg-from from-${m.from ?? 'nyx'}`}>{senderName(m.from)}</p>}
              <p className={`bubble them ${fresh ? 'attn' : ''}`} data-index={i}>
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
        {conv === 'nyx' &&
          asked.map((q) => (
            <div key={q.id} className="msg-group asked">
              <p className="bubble me placeholder">{ui('ask.placeholder')}</p>
              {q.ready ? (
                q.parts.map((p, i) => (
                  <p key={i} className="bubble them">
                    {askText(p, state.settings.style)}
                  </p>
                ))
              ) : (
                <p className="bubble them typing" role="status">
                  <span className="sr-only">{ui('chat.typing', { name: profile.name })}</span>
                  <span aria-hidden="true">●</span>
                  <span aria-hidden="true">●</span>
                  <span aria-hidden="true">●</span>
                </p>
              )}
            </div>
          ))}
        {blocked && <p className="system-note">{ui('chat.blockedNote')}</p>}
        <div ref={endRef} />
      </div>
      {conv === 'nyx' && <AskForm onAsk={ask} />}
    </div>
  );
}

/**
 * Eingabefeld „Frag Nyx“ (chat-free-text). Der Text lebt nur in diesem Feld, bis er gesendet wird; danach wird er
 * geleert und nirgends aufbewahrt. Der Hinweis zu persönlichen Daten steht dauerhaft am Feld.
 */
function AskForm({ onAsk }: { onAsk: (text: string) => void }) {
  const [text, setText] = useState('');
  const inputId = useId();
  const hintId = useId();
  return (
    <form
      className="ask-form"
      onSubmit={(e) => {
        e.preventDefault();
        if (text.trim()) onAsk(text);
        setText('');
      }}
    >
      <label htmlFor={inputId}>{ui('ask.label')}</label>
      <div className="row">
        <input
          id={inputId}
          type="text"
          value={text}
          maxLength={ASK_MAX}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={hintId}
          onChange={(e) => setText(e.target.value.slice(0, ASK_MAX))}
        />
        <button type="submit" className="btn small">
          {ui('ask.send')}
        </button>
      </div>
      <p id={hintId} className="ask-hint">
        {ui('ask.hint')}
      </p>
    </form>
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

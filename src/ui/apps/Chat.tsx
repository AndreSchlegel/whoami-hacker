import { useEffect, useId, useRef, useState, type RefObject } from 'react';
import { useGame } from '../../engine/GameContext';
import { unreadCount } from '../../engine/selectors';
import type { ConvId, MissionDef, PageId, Speaker } from '../../engine/types';
import type { UiKey } from '../../content/de/ui';
import { PEOPLE, personOf } from '../../content/de/people';
import { Avatar } from '../Avatar';
import { MissionGroup } from '../MissionGroup';
import { answeringPerson, choiceOpen, messageMeta, timeLabel } from '../../logic/chatTimeline';
import { shownMission } from '../../logic/orientation';
import { useT } from '../useT';
import { PROFILES, SPEAKERS } from '../../content/de/world';
import { ui } from '../../logic/text';
import { useWindowActive } from '../windowActive';
import { useVisibleUpTo } from '../useVisibleUpTo';
import { useReducedMotion } from '../backgroundStatus';
import { openBrowserPage } from '../bridge';
import { Count, unreadLabel } from '../Count';
import { HELP_NOBODY } from '../../content/de/help';
import { tipTarget } from '../../content/de/tips';
import { answerFor, askText, type AskPart } from '../../logic/ask';
import { GameText } from '../lexikon';
import { IntroCard } from '../IntroCard';
import { introByText } from '../../content/de/intros';

const TYPING_MS = { on: 900, off: 250 };
/** Höchstlänge einer Frage im Chat und Zahl der sichtbaren Fragen (ältere fallen weg). */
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
  // Klick auf einen Namen im Verlauf: Profil auf, Fokus und Rahmen auf dieser Person.
  const [picked, setPicked] = useState<{ who: string } | null>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (picked) cardRef.current?.querySelector<HTMLElement>(`[data-who="${picked.who}"]`)?.focus();
  }, [picked]);
  const [careOpen, setCareOpen] = useState(false);
  const endRef = useRef<HTMLDivElement>(null);
  const blocked = state.blocked.includes(conv);
  const profile = PROFILES[conv];
  const active = useWindowActive();
  const reduced = useReducedMotion();
  const bodyRef = useRef<HTMLDivElement>(null);
  const readUpTo = Object.hasOwn(state.readUpTo, conv) ? (state.readUpTo[conv] ?? 0) : 0;
  // Höchster Index + 1 der fertig getippten Blasen, die mindestens zur Hälfte sichtbar sind (design.md D13).
  // Blasen, die bei diesem Lesen von ungelesen auf gelesen wechselten: Sie leuchten (drei Pulse bzw. statisch).
  const [flash, setFlash] = useState<{ from: number; to: number } | null>(null);
  // Wer antwortet auf Fragen: Nyx, sobald Nyx hier geschrieben hat, vorher wer da ist (Mission 9 direkt: Raptor).
  const answering = answeringPerson(messages);
  // Fragen: nur Antwortschlüssel und Aufgabe, nie der eingetippte Text; nur lokal, verworfen beim Verlassen.
  const [asked, setAsked] = useState<Array<{ id: number; after: number; who: Speaker; parts: AskPart[]; ready: boolean }>>([]);
  const askId = useRef(0);
  // Eigene Wahl nach einer Frage: letzte Frage davor, damit die Wahl darunter steht.
  const [choseAfter, setChoseAfter] = useState<Record<string, number>>({});
  const askTimers = useRef<ReturnType<typeof setTimeout>[]>([]);
  useEffect(() => () => askTimers.current.forEach(clearTimeout), []);
  const ask = (input: string) => {
    const id = ++askId.current;
    setAsked((list) => [...list.slice(-(ASK_KEEP - 1)), { id, after: shown, who: answering, parts: answerFor(input, state), ready: false }]);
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

  // Sichtbarkeit der Blasen: Schwelle 0.5; ohne Observer gilt „fertig getippt“ als sichtbar (useVisibleUpTo).
  const visibleUpTo = useVisibleUpTo(bodyRef, '.bubble[data-index]', [shown]);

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
  // Gesehen heißt: fertig getippt, Fenster vorn und gelesen (Review M1) – ein Chat hinter dem Terminal beendet nichts.
  const allRead = shown >= messages.length && active && readUpTo >= messages.length;
  useEffect(() => {
    if (chatTip && allRead) act({ type: 'dismissTip' });
  }, [chatTip, allRead, act]);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [shown, messages.length, state.chosen, asked]);
  // Aufgeklappte Hilfe: Verlauf bleibt unten, der Bereich rückt ins Bild (Handy, große Schrift).
  const careRef = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!careOpen) return;
    if (bodyRef.current) bodyRef.current.scrollTop = bodyRef.current.scrollHeight;
    careRef.current?.scrollIntoView?.({ block: 'nearest' });
  }, [careOpen]);

  const typing = shown < messages.length;
  // Wer schreibt: Absender:in im gemeinsamen Chat, sonst die Person der Unterhaltung (Fake trägt Nyx' Aussehen).
  const nameOf = (from: Speaker | undefined) => (from ? SPEAKERS[from].name : profile.name);
  const senderName = (from: string | undefined) => nameOf(from as Speaker | undefined);
  const me = state.name ?? ui('chat.me');
  const people = [...new Set(messages.map((m) => (m.from ? m.from : conv)))];

  // Verlauf in Missionsabschnitte, Zeit-Trennzeilen und Gruppen je Person zerlegen (design.md D19).
  type Item = { kind: 'time'; label: string } | { kind: 'head'; who: 'them' | 'me'; from?: Speaker } | { kind: 'msg'; i: number } | { kind: 'ask'; id: number } | { kind: 'mine'; i: number };
  const current = shownMission(state);
  const sections: Array<{ mission: MissionDef; items: Item[]; count: number; lastAsk: number; openChoice: boolean }> = [];
  let lastTime = '';
  let lastWho = '';
  messages.slice(0, shown).forEach((m, i) => {
    const meta = messageMeta(m.textId, state);
    let sec = sections.at(-1);
    if (!sec || sec.mission.id !== meta.mission.id) {
      sec = { mission: meta.mission, items: [], count: 0, lastAsk: 0, openChoice: false };
      sections.push(sec);
      lastWho = '';
      lastTime = '';
    }
    if (meta.time && timeLabel(meta.time) !== lastTime) {
      lastTime = timeLabel(meta.time);
      sec.items.push({ kind: 'time', label: lastTime });
      lastWho = '';
    }
    const who = `them:${m.from ?? conv}`;
    if (who !== lastWho) sec.items.push({ kind: 'head', who: 'them', from: m.from });
    sec.items.push({ kind: 'msg', i });
    sec.count++;
    if (choiceOpen(m, state) && !state.chosen[m.id] && !blocked) sec.openChoice = true;
    lastWho = state.chosen[m.id] ? 'me' : who;
    // Fragen stehen dort, wo sie gestellt wurden; spätere Nachrichten kommen immer darunter.
    const here = asked.filter((q) => q.after === i + 1).map((q) => q.id);
    const before = here.filter((id) => id <= (choseAfter[m.id] ?? 0));
    sec.items.push(...before.map((id): Item => ({ kind: 'ask', id })));
    if (state.chosen[m.id]) sec.items.push({ kind: 'mine', i });
    sec.items.push(...here.slice(before.length).map((id): Item => ({ kind: 'ask', id })));
    if (here.length) {
      sec.lastAsk = here.at(-1)!;
      lastWho = '';
    }
  });
  const sectionTitle = (m: MissionDef) => (m.id === 'prolog' ? ui('task.short.prolog') : ui(`mission.${m.id}.title` as UiKey).replace(': ', ' · '));

  const head = (from: Speaker | undefined) => {
    const person = personOf(conv, from);
    return (
      <button
        type="button"
        className="msg-head"
        aria-live="off"
        aria-label={ui('chat.who', { name: nameOf(from) })}
        onClick={() => {
          setProfileOpen(true);
          setPicked({ who: from ?? conv });
        }}
      >
        <Avatar avatar={PEOPLE[person].avatar} colorVar={`--c-p-${person}`} />
        <span className={`msg-from from-${from ?? (conv === 'fake' ? 'fake' : person)}`} style={{ color: `var(--c-p-${person})` }}>
          {nameOf(from)}
        </span>
      </button>
    );
  };
  const meHead = (
    <div className="msg-head me" aria-hidden="true">
      <Avatar avatar={state.settings.avatar} initial={me} colorVar={`--c-me-${state.settings.color}`} />
      <span className="msg-from from-me" style={{ color: `var(--c-me-${state.settings.color})` }}>
        {me}
      </span>
    </div>
  );

  const renderMsg = (i: number) => {
    const m = messages[i];
    const chosen = state.chosen[m.id];
    const fresh = !!flash && i >= flash.from && i < flash.to;
    // Einführungskarte „Kurz erklärt“ (topic-intros, design.md D3) statt der Blase; leuchtet beim Lesen wie jede Nachricht.
    const intro = introByText(m.textId);
    if (intro) {
      return (
        <div key={m.id} className="msg-group">
          <IntroCard intro={intro} index={i} sender={nameOf(m.from)} fresh={fresh} />
        </div>
      );
    }
    return (
      <div key={m.id} className="msg-group">
        <p className={`bubble them ${fresh ? 'attn' : ''}`} data-index={i}>
          <span className="sr-only">
            {fresh && `${ui('common.newBig')}: `}
            {nameOf(m.from)}:{' '}
          </span>
          <GameText text={t.rich(m.textId)} />
        </p>
        {m.link && (
          <button className="btn small link-bubble" onClick={() => onLink?.(m.link!)}>
            🔗 {t('link.open')}
          </button>
        )}
        {m.choices && choiceOpen(m, state) && !chosen && !blocked && (
          <div className="choices">
            {m.choices.map((c) => (
              <button key={c} className="btn small" onClick={() => {
                  setChoseAfter((all) => ({ ...all, [m.id]: askId.current }));
                  act({ type: 'choose', messageId: m.id, choiceId: c });
                }}>
                {t(`choice.${c}`)}
              </button>
            ))}
          </div>
        )}
      </div>
    );
  };

  const renderMine = (i: number) => {
    const m = messages[i];
    return (
      <div key={`${m.id}-me`} className="msg-group">
        {meHead}
        <p className="bubble me" style={{ borderColor: `var(--c-me-${state.settings.color})` }}>
          <span className="sr-only">{me}: </span>
          {t(`choice.${state.chosen[m.id]}`)}
        </p>
      </div>
    );
  };

  const renderAsk = (id: number) => {
    const q = asked.find((x) => x.id === id)!;
    const name = SPEAKERS[q.who].name;
    return (
      <div key={`q${id}`} className="msg-group asked">
        {meHead}
        <p className="bubble me placeholder">{ui('ask.placeholder', { name })}</p>
        <div>{head(q.who)}</div>
        {q.ready ? (
          q.parts.map((p, i) => (
            <p key={i} className="bubble them">
              <span className="sr-only">{name}: </span>
              <GameText text={askText(p, state.settings.style, name)} />
            </p>
          ))
        ) : (
          <p className="bubble them typing" role="status">
            <span className="sr-only">{ui('chat.typing', { name })}</span>
            <span aria-hidden="true">●</span>
            <span aria-hidden="true">●</span>
            <span aria-hidden="true">●</span>
          </p>
        )}
      </div>
    );
  };

  // Profil: nur wer hier geschrieben oder geantwortet hat. In der Unterhaltung mit Nyx steht Nyx nicht, wenn nur andere schreiben.
  const cardPeople = [...new Set<string>([...people, ...asked.map((q) => q.who)])];
  const showOwner = conv !== 'nyx' || cardPeople.includes('nyx') || cardPeople.length === 0;
  const pickedClass = (who: string) => (picked?.who === who ? ' picked' : '');

  return (
    <div className="conv">
      <header className="conv-header">
        <button className="link-btn people-row" aria-expanded={profileOpen} onClick={() => { setPicked(null); setProfileOpen((o) => !o); }}>
          {people.map((p) => {
            const person = personOf(conv, p === conv ? undefined : (p as Speaker));
            return (
              <span key={p} className="person">
                <Avatar avatar={PEOPLE[person].avatar} colorVar={`--c-p-${person}`} />
                {p === conv ? profile.name : nameOf(p as Speaker)}
              </span>
            );
          })}
          {people.length === 0 && profile.name}
          <span className="muted">
            {' · '}
            {ui('chat.profile')} <span aria-hidden="true">{profileOpen ? '▲' : '▼'}</span>
          </span>
        </button>
        {profileOpen && (
          <div className="profile-card" ref={cardRef}>
            {showOwner && (
              <div className={`profile-person${pickedClass(conv)}`} data-who={conv} tabIndex={-1}>
                <div>
                  {profile.name}: {profile.info}
                </div>
                {profile.code && (
                  <div className="row">
                    <span>
                      {ui('chat.code')} <strong className="mono">{profile.code}</strong>
                    </span>
                    <button className="btn small" onClick={() => (onLink ?? openBrowserPage)('neon-team')} aria-label={ui('chat.verifyAria', { name: profile.name })}>
                      {ui('chat.verify')}
                    </button>
                  </div>
                )}
              </div>
            )}
            {(cardPeople.filter((p) => p !== conv) as Speaker[]).map((f) =>
              SPEAKERS[f].code ? (
                <div key={f} className={`row profile-person${pickedClass(f)}`} data-who={f} tabIndex={-1}>
                  <span>
                    {SPEAKERS[f].name} · {ui('chat.code')} <strong className="mono">{SPEAKERS[f].code}</strong>
                  </span>
                  <button className="btn small" onClick={() => (onLink ?? openBrowserPage)('neon-team')} aria-label={ui('chat.verifyAria', { name: SPEAKERS[f].name })}>
                    {ui('chat.verify')}
                  </button>
                </div>
              ) : (
                <div key={f} className={`profile-person${pickedClass(f)}`} data-who={f} tabIndex={-1}>
                  {ui('chat.noCode', { name: SPEAKERS[f].name })}
                </div>
              ),
            )}
          </div>
        )}
      </header>
      <div className="conv-body" aria-live="polite" ref={bodyRef}>
        {asked.filter((q) => q.after === 0).map((q) => renderAsk(q.id))}
        {sections.map((sec) => (
          <MissionGroup
            key={sec.mission.id}
            title={sectionTitle(sec.mission)}
            count={sec.count}
            defaultOpen={sec.mission.id === current.id || sec.openChoice || sec === sections.at(-1)}
            openSignal={sec.lastAsk}
            className="chat-section"
          >
            {sec.items.map((it, k) =>
              it.kind === 'time' ? (
                <p key={`t${k}`} className="time-sep">
                  {it.label}
                </p>
              ) : it.kind === 'head' ? (
                <div key={`h${k}`}>{head(it.from)}</div>
              ) : it.kind === 'mine' ? (
                renderMine(it.i)
              ) : it.kind === 'ask' ? (
                renderAsk(it.id)
              ) : (
                renderMsg(it.i)
              ),
            )}
          </MissionGroup>
        ))}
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
      {conv === 'nyx' && <AskForm name={SPEAKERS[answering].name} onAsk={ask} careOpen={careOpen} careRef={careRef} onCare={() => setCareOpen((o) => !o)} />}
    </div>
  );
}

/**
 * Eingabefeld „Frag Nyx“ bzw. „Frag Raptor“ (chat-free-text). Der Text lebt nur in diesem Feld, bis er gesendet wird; danach wird er
 * geleert und nirgends aufbewahrt. Der Hinweis zu persönlichen Daten steht dauerhaft am Feld.
 */
function AskForm({ name, onAsk, careOpen, careRef, onCare }: { name: string; onAsk: (text: string) => void; careOpen: boolean; careRef: RefObject<HTMLDivElement | null>; onCare: () => void }) {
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
      <label htmlFor={inputId}>{ui('ask.label', { name })}</label>
      <div className="row">
        <input
          id={inputId}
          type="text"
          value={text}
          maxLength={ASK_MAX}
          autoComplete="off"
          spellCheck={false}
          aria-describedby={`${hintId} ${hintId}-care`}
          onChange={(e) => setText(e.target.value.slice(0, ASK_MAX))}
        />
        <button type="submit" className="btn small">
          {ui('ask.send')}
        </button>
      </div>
      <p id={hintId} className="ask-hint">
        {ui('ask.hint')}
      </p>
      <p id={`${hintId}-care`} className="ask-hint">
        {ui('ask.care')}
      </p>
      <button type="button" className="link-btn ask-care-btn" aria-expanded={careOpen} aria-controls={`${hintId}-more`} onClick={onCare}>
        {ui('ask.careMore')} <span aria-hidden="true">{careOpen ? '▲' : '▼'}</span>
      </button>
      <div id={`${hintId}-more`} ref={careRef} className="ask-care" role="region" aria-label={ui('ask.careMore')} tabIndex={0} hidden={!careOpen}>
        <p>{HELP_NOBODY.lead}</p>
        <dl>
          {HELP_NOBODY.ways.map((w) => (
            <div key={w.id}>
              <dt>{w.title}</dt>
              <dd>{w.text}</dd>
            </div>
          ))}
        </dl>
      </div>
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

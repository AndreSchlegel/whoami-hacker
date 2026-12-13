import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useGame } from '../../engine/GameContext';
import { MAILS } from '../../content/de/mails';
import { KISTE_INBOX } from '../../content/de/postfach';
import { visibleInbox } from '../../logic/crypto';
import { useT } from '../useT';
import { ui } from '../../logic/text';
import { Tabs } from '../Tabs';
import { onMailBox } from '../bridge';

type Box = 'own' | 'kiste';
const BOXES: Box[] = ['own', 'kiste'];

function OwnInbox() {
  const { state, act, emit } = useGame();
  const t = useT();
  const [openId, setOpenId] = useState<string | null>(state.mails[state.mails.length - 1] ?? null);
  const mail = openId ? MAILS[openId] : null;
  const done = mail ? state.flags.includes(`mail.action:${mail.id}`) : false;
  // Angezeigt heißt gelesen, auch die beim Öffnen vorgewählte neueste Mail (design.md D6).
  useEffect(() => {
    if (openId && !state.readMails.includes(openId)) act({ type: 'readMail', id: openId });
  }, [openId, state.readMails, act]);

  return (
    <div className="mail">
      <ul className="mail-list" aria-label={ui('mail.inbox')}>
        {state.mails.map((id) => (
          <li key={id}>
            <button className={`mail-item ${id === openId ? 'active' : ''}`} onClick={() => setOpenId(id)}>
              <strong>{MAILS[id].subject}</strong>
              <span className="muted">{MAILS[id].from}</span>
            </button>
          </li>
        ))}
      </ul>
      {mail && (
        <article className="mail-view">
          <h3>{mail.subject}</h3>
          <p className="muted">{ui('mail.from', { from: mail.from })}</p>
          <p className="pre">{t.def(mail.body)}</p>
          {mail.permission && <pre className="permission">{mail.permission}</pre>}
          {mail.action && (
            <button
              className={`btn primary ${done ? 'done' : ''}`}
              aria-disabled={done}
              onClick={() => !done && emit(`mail.action:${mail.id}`)}
            >
              {done ? mail.action.doneLabel : mail.action.label}
            </button>
          )}
        </article>
      )}
    </div>
  );
}

/**
 * Postfach der Kiste (design.md A7): prüfen, nicht öffnen. Links zeigen nur ihr Ziel als Text, Anhänge sind gesperrt.
 * „Als Phishing markieren“ löst `mailMark` aus. Escape in der Detailansicht gibt den Fokus an den Listeneintrag zurück.
 */
function KisteInbox() {
  const { state, act, emit } = useGame();
  const mails = visibleInbox(state.settings.style);
  const [openId, setOpenId] = useState<string | null>(null);
  const [linkShown, setLinkShown] = useState<string | null>(null);
  const [live, setLive] = useState('');
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const marked = state.crypto?.marked ?? [];
  const mail = mails.find((m) => m.id === openId) ?? null;
  const isMarked = mail ? marked.includes(mail.id) : false;
  const total = mails.filter((m) => m.phishing).length;

  const open = (id: string) => {
    setOpenId(id);
    setLinkShown(null);
    setLive('');
    // Fokus in die Detailansicht, damit niemand durch die ganze Liste tabben muss (Review Kann 7).
    requestAnimationFrame(() => headingRef.current?.focus());
  };
  const back = () => {
    const id = openId;
    setOpenId(null);
    if (id) requestAnimationFrame(() => itemRefs.current.get(id)?.focus());
  };
  const onKey = (e: KeyboardEvent) => {
    if (e.key !== 'Escape') return;
    e.preventDefault();
    e.stopPropagation();
    back();
  };
  const mark = () => {
    if (!mail || isMarked) return;
    act({ type: 'mailMark', id: mail.id });
    // Erst leeren, dann setzen: Derselbe Satz wird bei einem zweiten Versuch wieder angesagt (Review Kann 1).
    const text = mail.phishing ? ui('mail.kiste.liveMarked') : (mail.reason ?? '');
    setLive('');
    requestAnimationFrame(() => setLive(text));
  };
  const blocked = () => {
    emit('mail.blocked');
    setLive(ui('mail.kiste.blocked'));
  };

  return (
    <div className="mail">
      <div className="mail-list-wrap">
        <p className="muted small">{KISTE_INBOX.address}</p>
        {state.settings.style === 'user' && <p className="small">{ui('mail.kiste.progress', { n: String(mails.filter((m) => m.phishing && marked.includes(m.id)).length), total: String(total) })}</p>}
        <ul className="mail-list" aria-label={ui('mail.kiste.list')}>
          {mails.map((m) => (
            <li key={m.id}>
              <button
                ref={(el) => {
                  if (el) itemRefs.current.set(m.id, el);
                  else itemRefs.current.delete(m.id);
                }}
                className={`mail-item ${m.id === openId ? 'active' : ''}`}
                onClick={() => open(m.id)}
              >
                <strong>{m.subject}</strong>
                <span className="muted">{m.fromName}</span>
                {marked.includes(m.id) && <span className="badge">{ui('mail.kiste.marked')}</span>}
              </button>
            </li>
          ))}
        </ul>
      </div>
      {mail && (
        <article className="mail-view" onKeyDown={onKey} aria-label={mail.subject}>
          <h3 ref={headingRef} tabIndex={-1}>{mail.subject}</h3>
          <p className="muted mail-address">{ui('mail.kiste.from', { name: mail.fromName, address: mail.fromAddress })}</p>
          <p className="pre">{mail.body}</p>
          {mail.link && (
            <div className="mail-link">
              <p>
                {ui('mail.kiste.linkText')}{' '}
                <button type="button" className="term-link" title={mail.link.target} onClick={blocked}>
                  {mail.link.text}
                </button>
              </p>
              <button type="button" className="btn small" aria-expanded={linkShown === mail.id} onClick={() => setLinkShown(mail.id)}>
                {ui('mail.kiste.showLink')}
              </button>
              <p aria-live="polite" className="mono mail-target">
                {linkShown === mail.id ? ui('mail.kiste.linkTarget', { target: mail.link.target }) : ''}
              </p>
            </div>
          )}
          {mail.attachment && (
            <p className="mail-attachment">
              📎 {ui('mail.kiste.attachment', { name: mail.attachment })}{' '}
              <button type="button" className="btn small" aria-disabled="true" onClick={blocked}>
                🔒 {ui('mail.kiste.open')}
              </button>
            </p>
          )}
          <div className="krypto-actions">
            <button type="button" className={`btn primary ${isMarked ? 'done' : ''}`} aria-pressed={isMarked} onClick={mark}>
              {isMarked ? ui('mail.kiste.isMarked') : ui('mail.kiste.mark')}
            </button>
            <button type="button" className="btn" onClick={back}>
              {ui('mail.kiste.back')}
            </button>
          </div>
        </article>
      )}
      <p className="sr-only" role="status" aria-live="polite" aria-label={ui('mail.kiste.live')}>
        {live}
      </p>
    </div>
  );
}

/** Mail-App; mit `m4.postfach` zusätzlich das Postfach der Kiste als zweiter Reiter. */
export function MailApp() {
  const { state } = useGame();
  const [box, setBox] = useState<Box>('own');
  // „Mail zeigen“ im Hilfe-Panel öffnet das Postfach der Kiste (Review Kann 8).
  useEffect(() => onMailBox((b) => setBox(b === 'kiste' ? 'kiste' : 'own')), []);
  if (!state.flags.includes(KISTE_INBOX.flag)) return <OwnInbox />;
  return (
    <Tabs tabs={BOXES} active={box} onSelect={setBox} label={ui('mail.boxes')} tabLabel={(b) => ui(b === 'own' ? 'mail.box.own' : 'mail.box.kiste')} className="mail-boxes">
      {box === 'own' ? <OwnInbox /> : <KisteInbox />}
    </Tabs>
  );
}

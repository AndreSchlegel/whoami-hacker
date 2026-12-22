import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useGame } from '../../engine/GameContext';
import { MAILS } from '../../content/de/mails';
import { KISTE_INBOX } from '../../content/de/postfach';
import { visibleInbox } from '../../logic/crypto';
import { useT } from '../useT';
import { GameText } from '../lexikon';
import { ui } from '../../logic/text';
import { Tabs } from '../Tabs';
import { onMailBox } from '../bridge';
import { revealWithin } from '../scrollWithin';
import { UiIcon } from '../AppIcon';
import { REPORTS } from '../../content/de/reports';
import { reportFormActive, sentReportMail } from '../../logic/report';
import { ReportCompose } from './mail/ReportCompose';

type Box = 'own' | 'kiste' | 'sent' | 'compose';
const BOX_LABEL = { own: 'mail.box.own', kiste: 'mail.box.kiste', sent: 'mail.box.sent', compose: 'mail.box.compose' } as const;

function OwnInbox() {
  const { state, act, emit } = useGame();
  const t = useT();
  // Vorgewählt: die neueste ungelesene Mail, sonst die neueste (Review S2: nach der Migration steht die gelesene
  // Antwort-Mail hinter dem neuen Auftrag).
  const [openId, setOpenId] = useState<string | null>(
    () => [...state.mails].reverse().find((id) => !state.readMails.includes(id)) ?? state.mails[state.mails.length - 1] ?? null,
  );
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
          <p className="pre">
            <GameText text={t.richDef(mail.body)} />
          </p>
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
  const liveRef = useRef<HTMLParagraphElement>(null);
  const liveFrame = useRef(0);
  const marked = state.crypto?.marked ?? [];
  const mail = mails.find((m) => m.id === openId) ?? null;
  const isMarked = mail ? marked.includes(mail.id) : false;
  const total = mails.filter((m) => m.phishing).length;

  // Die Antwort steht sichtbar direkt über den Knöpfen (Spieletest F2) und wird bei Bedarf in Sicht geholt.
  useLayoutEffect(() => {
    if (live && liveRef.current) revealWithin(liveRef.current);
  }, [live]);
  useEffect(() => () => cancelAnimationFrame(liveFrame.current), []);
  /** Derselbe Satz noch einmal: erst leeren, dann setzen, sonst wird er nicht wieder angesagt (Review Kann 1). */
  const say = (text: string) => {
    cancelAnimationFrame(liveFrame.current);
    const again = !!text && text === live;
    setLive(again ? '' : text);
    if (again) liveFrame.current = requestAnimationFrame(() => setLive(text));
  };

  const open = (id: string) => {
    setOpenId(id);
    setLinkShown(null);
    say('');
    // Fokus in die Detailansicht, damit niemand durch die ganze Liste tabben muss (Review Kann 7).
    requestAnimationFrame(() => headingRef.current?.focus());
  };
  const back = () => {
    const id = openId;
    setOpenId(null);
    say('');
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
    say(mail.phishing ? ui('mail.kiste.liveMarked') : (mail.reason ?? ''));
  };
  const blocked = () => {
    emit('mail.blocked');
    say(ui('mail.kiste.blocked'));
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
          {/* Einzige Meldung für Markieren, Link und Anhang: sichtbar und zugleich Live-Region, beim Wechsel der Mail leer. */}
          <p ref={liveRef} className="mail-feedback" role="status" aria-live="polite" aria-label={ui('mail.kiste.live')}>
            {live}
          </p>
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
    </div>
  );
}

/**
 * Gesendete Berichte (report-mail): schreibgeschützt, neueste zuerst, ohne Zahl, „Neu“ und Leuchten. Der Inhalt wird
 * aus Bericht- und Options-IDs zusammengesetzt (`sentReportMail`); es gibt keinen Freitext.
 */
function SentBox() {
  const { state } = useGame();
  const list = [...state.sentReports].reverse().filter((r) => Object.hasOwn(REPORTS, r.id));
  const [openId, setOpenId] = useState<string | null>(list[0]?.id ?? null);
  if (list.length === 0) return <p className="muted">{ui('mail.sent.empty')}</p>;
  const open = list.find((r) => r.id === openId) ?? list[0];
  const mail = sentReportMail(REPORTS[open.id], open.options, state.name ?? '', state.settings.style);
  return (
    <div className="mail">
      <ul className="mail-list" aria-label={ui('mail.sent.list')}>
        {list.map((r) => {
          const m = sentReportMail(REPORTS[r.id], r.options, state.name ?? '', state.settings.style);
          return (
            <li key={r.id}>
              <button className={`mail-item ${r.id === open.id ? 'active' : ''}`} onClick={() => setOpenId(r.id)}>
                <strong>{m.subject}</strong>
                <span className="muted">{m.to}</span>
              </button>
            </li>
          );
        })}
      </ul>
      <article className="mail-view">
        <h3>{mail.subject}</h3>
        <p className="muted">{ui('mail.sent.to', { to: mail.to })}</p>
        <p>{mail.greeting}</p>
        {mail.sections.map((s) => (
          <section key={s.legend}>
            <h4>{s.legend}</h4>
            <ul>
              {s.items.map((i) => (
                <li key={i}>{i}</li>
              ))}
            </ul>
          </section>
        ))}
        <p className="pre">{mail.closing}</p>
      </article>
    </div>
  );
}

/**
 * Mail-App (report-mail, design.md D17): eigenes Postfach, das Postfach der Kiste (ab `m4.postfach`), „Gesendet“ und
 * „Bericht verfassen“ (nur bei aktivem Formular). Ein neues Formular öffnet beim ersten Öffnen direkt seinen Reiter.
 */
export function MailApp() {
  const { state, emit } = useGame();
  const form = reportFormActive(state);
  const opened = form ? `report.opened:${form.id}` : null;
  const unopened = !!opened && !state.flags.includes(opened);
  const [box, setBox] = useState<Box>(unopened ? 'compose' : 'own');
  // Neues Formular, während die Mail schon offen ist (Review S3): direkt auf „Bericht verfassen“ wechseln.
  const formId = form?.id ?? null;
  useEffect(() => {
    if (formId && unopened) setBox('compose');
  }, [formId, unopened]);
  // „Mail zeigen“ im Hilfe-Panel öffnet das Postfach der Kiste (Review Kann 8).
  useEffect(() => onMailBox((b) => setBox(b === 'kiste' ? 'kiste' : 'own')), []);
  // Angezeigt heißt geöffnet: Das Flag beendet „Neu“ am Reiter und schaltet ab Mission 2 die Bericht-Hinweise frei.
  useEffect(() => {
    if (box === 'compose' && unopened && opened) emit(opened);
  }, [box, unopened, opened, emit]);
  const boxes: Box[] = ['own', ...(state.flags.includes(KISTE_INBOX.flag) ? (['kiste'] as const) : []), 'sent', ...(form ? (['compose'] as const) : [])];
  const current = boxes.includes(box) ? box : 'own';
  return (
    <Tabs
      tabs={boxes}
      active={current}
      onSelect={setBox}
      label={ui('mail.boxes')}
      tabLabel={(b) => ui(BOX_LABEL[b])}
      tabIcon={(b) => (b === 'compose' ? <UiIcon name="report" /> : null)}
      tabBadge={(b) => (b === 'compose' && unopened ? <> <span className="badge">{ui('common.newBig')}</span></> : null)}
      className="mail-boxes"
    >
      {current === 'own' ? <OwnInbox /> : current === 'kiste' ? <KisteInbox /> : current === 'sent' ? <SentBox /> : form && <ReportCompose def={form} />}
    </Tabs>
  );
}

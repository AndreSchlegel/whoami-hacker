import { useEffect, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { MAILS } from '../../content/de/mails';
import { useT } from '../useT';
import { GameText } from '../lexikon';
import { ui } from '../../logic/text';
import { Tabs } from '../Tabs';
import { UiIcon } from '../AppIcon';
import { PermissionCard } from '../PermissionCard';
import { TrayArt } from '../art/EmptyArt';
import { REPORTS } from '../../content/de/reports';
import { reportFormActive, sentReportMail } from '../../logic/report';
import { ReportCompose } from './mail/ReportCompose';

type Box = 'own' | 'sent' | 'compose';
const BOX_LABEL = { own: 'mail.box.own', sent: 'mail.box.sent', compose: 'mail.box.compose' } as const;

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
          {mail.permission && <PermissionCard text={mail.permission} plain={mail.id === 'm7-anfrage'} />}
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
 * Gesendete Berichte (report-mail): schreibgeschützt, neueste zuerst, ohne Zahl, „Neu“ und Leuchten. Der Inhalt wird
 * aus Bericht- und Options-IDs zusammengesetzt (`sentReportMail`); es gibt keinen Freitext.
 */
function SentBox() {
  const { state } = useGame();
  const list = [...state.sentReports].reverse().filter((r) => Object.hasOwn(REPORTS, r.id));
  const [openId, setOpenId] = useState<string | null>(list[0]?.id ?? null);
  if (list.length === 0)
    return (
      <div className="empty-state">
        <TrayArt />
        <p className="muted">{ui('mail.sent.empty')}</p>
      </div>
    );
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
 * Mail-App (report-mail, design.md D17): eigenes Postfach, „Gesendet“ und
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
  // Angezeigt heißt geöffnet: Das Flag beendet „Neu“ am Reiter und schaltet ab Mission 2 die Bericht-Hinweise frei.
  useEffect(() => {
    if (box === 'compose' && unopened && opened) emit(opened);
  }, [box, unopened, opened, emit]);
  const boxes: Box[] = ['own', 'sent', ...(form ? (['compose'] as const) : [])];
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
      {current === 'own' ? <OwnInbox /> : current === 'sent' ? <SentBox /> : form && <ReportCompose def={form} />}
    </Tabs>
  );
}

import { useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { MAILS } from '../../content/de/mails';
import { useT } from '../useT';
import { ui } from '../../logic/text';

export function MailApp() {
  const { state, emit } = useGame();
  const t = useT();
  const [openId, setOpenId] = useState<string | null>(state.mails[state.mails.length - 1] ?? null);
  const mail = openId ? MAILS[openId] : null;
  const done = mail ? state.flags.includes(`mail.action:${mail.id}`) : false;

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

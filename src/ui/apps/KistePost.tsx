import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent } from 'react';
import { useGame } from '../../engine/GameContext';
import { KISTE_INBOX } from '../../content/de/postfach';
import { judgeSigns, MAIL_SIGNS, spotParts, visibleInbox, type MailPart } from '../../logic/crypto';
import type { InboxMailDef, MailSign } from '../../engine/types';
import { ui } from '../../logic/text';
import { revealWithin } from '../scrollWithin';
import { SignIcon } from '../art/SignIcon';

/** Text einer Mail; nach dem Markieren mit Rahmen und Nummer an jeder Fundstelle (nie nur Farbe). */
function SpotText({ mail, part, text, on }: { mail: InboxMailDef; part: MailPart; text: string; on: boolean }) {
  if (!on) return <>{text}</>;
  return (
    <>
      {spotParts(mail, part, text).map((p, i) =>
        p.nr === undefined ? (
          p.text
        ) : (
          <mark key={i} className="sign-spot">
            {p.text.slice(0, p.text.lastIndexOf(' ') + 1)}
            {/* Die Nummer bleibt beim letzten Wort, sonst stünde sie allein in der nächsten Zeile. */}
            <span className="sign-end">
              {p.text.slice(p.text.lastIndexOf(' ') + 1)}
              <span className="sign-nr" aria-hidden="true">
                {p.nr}
              </span>
            </span>
            <span className="sr-only"> {ui('mail.sign.spot', { n: String(p.nr) })}</span>
          </mark>
        ),
      )}
    </>
  );
}

/**
 * Postfach der Kiste (design.md A7), eine App auf dem kiste-pc im Fenster „Fernwartung“: prüfen, nicht öffnen. Links zeigen nur ihr Ziel als Text, Anhänge sind gesperrt.
 * „Als Phishing markieren“ fragt erst nach dem Grund und löst dann `mailMark` aus; die Gründe werden nicht gespeichert.
 * Markierte Mails zeigen alle Fundstellen, auch nach dem Laden eines alten Spielstands. Escape in der Detailansicht gibt den Fokus an den Listeneintrag zurück.
 */
export function KistePostApp() {
  const { state, act, emit } = useGame();
  const mails = visibleInbox(state.settings.style);
  const [openId, setOpenId] = useState<string | null>(null);
  const [linkShown, setLinkShown] = useState<string | null>(null);
  const [live, setLive] = useState('');
  const [asking, setAsking] = useState(false);
  const [chosen, setChosen] = useState<MailSign[]>([]);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const headingRef = useRef<HTMLHeadingElement>(null);
  const liveRef = useRef<HTMLParagraphElement>(null);
  const liveFrame = useRef(0);
  const actionsRef = useRef<HTMLDivElement>(null);
  const signsRef = useRef<HTMLDivElement>(null);
  const marked = state.crypto?.marked ?? [];
  const mail = mails.find((m) => m.id === openId) ?? null;
  const isMarked = mail ? marked.includes(mail.id) : false;
  const total = mails.filter((m) => m.phishing).length;

  // Die Antwort steht sichtbar direkt über den Knöpfen (Spieletest F2) und wird bei Bedarf in Sicht geholt.
  useLayoutEffect(() => {
    if (live && liveRef.current) revealWithin(liveRef.current);
  }, [live]);
  // Die Frage nach dem Grund steht über dem Knopf: beides in Sicht holen, der Fokus geht zum ersten Umschalter.
  useLayoutEffect(() => {
    if (!asking) return;
    if (actionsRef.current) revealWithin(actionsRef.current);
    // Passt nicht beides, geht die Frage vor: Der Fokus darf nicht außer Sicht landen.
    if (signsRef.current) revealWithin(signsRef.current);
    signsRef.current?.querySelector('button')?.focus({ preventScroll: true });
  }, [asking]);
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
    setAsking(false);
    setChosen([]);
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
    if (!asking) {
      say('');
      setAsking(true);
      return;
    }
    if (!chosen.length) return say(ui('mail.sign.pick'));
    // Nur ein richtiges, starkes Zeichen markiert. Ein fehlender Grund ist kein Fehlversuch: Der Verdacht stimmt ja.
    if (mail.phishing) {
      const verdict = judgeSigns(mail, chosen);
      if (verdict !== 'found') return say(ui(verdict === 'pressure' ? 'mail.sign.pressureOnly' : 'mail.sign.wrong'));
    }
    setAsking(false);
    setChosen([]);
    act({ type: 'mailMark', id: mail.id });
    say(mail.phishing ? ui('mail.kiste.liveMarked') : (mail.reason ?? ''));
  };
  const blocked = () => {
    emit('mail.blocked');
    say(ui('mail.kiste.blocked'));
  };

  return (
    <div className={`mail kiste-post ${mail ? 'reading' : ''}`}>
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
          <h3 ref={headingRef} tabIndex={-1}>
            <SpotText mail={mail} part="text" text={mail.subject} on={isMarked} />
          </h3>
          <p className="muted mail-address">
            <SpotText mail={mail} part="address" text={ui('mail.kiste.from', { name: mail.fromName, address: mail.fromAddress })} on={isMarked} />
          </p>
          <p className="pre">
            <SpotText mail={mail} part="text" text={mail.body} on={isMarked} />
          </p>
          {mail.link && (
            <div className="mail-link">
              <p>
                {ui('mail.kiste.linkText')}{' '}
                <button type="button" className="term-link" title={mail.link.target} onClick={blocked}>
                  <SpotText mail={mail} part="link" text={mail.link.text} on={isMarked} />
                </button>
              </p>
              {!isMarked && (
                <button type="button" className="btn small" aria-expanded={linkShown === mail.id} onClick={() => setLinkShown(mail.id)}>
                  {ui('mail.kiste.showLink')}
                </button>
              )}
              {/* Nach dem Markieren steht das Ziel immer da; angesagt wird dann nur „Als Phishing markiert.“. */}
              <p aria-live={isMarked ? 'off' : 'polite'} className="mono mail-target">
                {isMarked || linkShown === mail.id ? <SpotText mail={mail} part="link" text={ui('mail.kiste.linkTarget', { target: mail.link.target })} on={isMarked} /> : ''}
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
          {isMarked && mail.spots && (
            <ol className="sign-list" aria-label={ui('mail.sign.list')}>
              {mail.spots.map((s, i) => (
                <li key={s.sign}>
                  <span className="sign-nr" aria-hidden="true">
                    {i + 1}
                  </span>
                  <SignIcon sign={s.sign} />
                  <span>
                    <strong>{ui(`mail.sign.found.${s.sign}`)}</strong>
                    {s.note && `: ${s.note}`}
                  </span>
                </li>
              ))}
            </ol>
          )}
          {asking && !isMarked && (
            <div ref={signsRef} className="sign-ask" role="group" aria-labelledby="mail-sign-ask">
              <p id="mail-sign-ask">{ui('mail.sign.ask')}</p>
              {MAIL_SIGNS.map((s) => {
                const on = chosen.includes(s);
                return (
                  <button key={s} type="button" className={`btn sign-btn ${on ? 'on' : ''}`} aria-pressed={on} onClick={() => setChosen(on ? chosen.filter((x) => x !== s) : [...chosen, s])}>
                    <SignIcon sign={s} />
                    <span>{ui(`mail.sign.${s}`)}</span>
                    <span className="sign-check" aria-hidden="true">
                      {on ? '✓' : ''}
                    </span>
                  </button>
                );
              })}
            </div>
          )}
          {/* Einzige Meldung für Markieren, Link und Anhang: sichtbar und zugleich Live-Region, beim Wechsel der Mail leer. */}
          <p ref={liveRef} className="mail-feedback" role="status" aria-live="polite" aria-label={ui('mail.kiste.live')}>
            {live}
          </p>
          <div className="krypto-actions" ref={actionsRef}>
            <button type="button" className={`btn primary ${isMarked ? 'done' : ''}`} aria-pressed={isMarked} aria-expanded={isMarked ? undefined : asking} onClick={mark}>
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

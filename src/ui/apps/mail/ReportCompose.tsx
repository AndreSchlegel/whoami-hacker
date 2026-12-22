import { useLayoutEffect, useRef, useState } from 'react';
import { revealWithin } from '../../scrollWithin';
import { useGame } from '../../../engine/GameContext';
import { useT } from '../../useT';
import { ui } from '../../../logic/text';
import { SENT_MAIL } from '../../../content/de/mails';
import { SPEAKERS } from '../../../content/de/world';
import type { ReportDef, ReportOption } from '../../../engine/types';
import type { TextKey } from '../../../content/de/texts';

type Feedback = { text: string; from?: string } | null;

/**
 * Reiter „Bericht verfassen“ in der Mail-App (report-mail, design.md D17; früher die App „Bericht“). Liest die aktive
 * `ReportDef`. Einträge mit `flag` erscheinen nur, wenn die Spieler:in das erlebt hat, und sind vorbelegt.
 * Prüfreihenfolge: Haltungsfragen (kein Fehlversuch) vor Ablenkern vor fehlenden Pflichtangaben. Beim Erfolg wird der
 * Bericht mit seinen Options-IDs gespeichert (`reportSent`), danach folgen Bestätigung und „Check für dich“.
 */
export function ReportCompose({ def }: { def: ReportDef }) {
  // Neuer Schlüssel je Bericht: Auswahl und Rückmeldung beginnen bei einem neuen Bericht leer.
  return <ReportForm key={def.id} def={def} />;
}

function ReportForm({ def }: { def: ReportDef }) {
  const { state, act, emit } = useGame();
  const t = useT();
  const sent = state.flags.includes(def.sentEvent);
  const visible = (o: ReportOption) => !o.flag || state.flags.includes(o.flag);
  const [checked, setChecked] = useState<string[]>(() => def.sections.flatMap((s) => s.options.filter((o) => o.flag && visible(o)).map((o) => o.id)));
  const [feedback, setFeedback] = useState<Feedback>(null);
  const feedbackRef = useRef<HTMLParagraphElement>(null);
  // Jede Antwort ist ein neues Objekt: Auch dieselbe Meldung wird wieder in Sicht geholt (Spieletest F3).
  useLayoutEffect(() => {
    if (feedback && feedbackRef.current) revealWithin(feedbackRef.current);
  }, [feedback]);

  const options = def.sections.flatMap((s) => s.options.filter(visible));
  const selected = options.filter((o) => checked.includes(o.id));
  const ready =
    def.sections.every((s) => s.multiple || s.options.some((o) => checked.includes(o.id))) &&
    def.sections.some((s) => s.multiple && s.options.some((o) => checked.includes(o.id) && !o.flag));

  const send = () => {
    const stance = selected.find((o) => o.kind === 'stance');
    if (stance) {
      // Haltungsfrage: Nyx erklärt im Chat-Ton, es ist kein Fehler und kein Fehlversuch.
      setFeedback({ text: t(stance.feedback!), from: stance.feedbackFrom ? SPEAKERS[stance.feedbackFrom].name : ui('bericht.sender') });
      if (stance.event && !state.flags.includes(stance.event)) emit(stance.event);
      setChecked((c) => c.filter((x) => x !== stance.id));
      return;
    }
    const distractor = selected.find((o) => o.kind === 'distractor');
    if (distractor) {
      act({ type: 'fail' });
      setFeedback({ text: t(distractor.feedback!) });
      return;
    }
    if (!options.filter((o) => o.kind === 'required').every((o) => checked.includes(o.id))) {
      act({ type: 'fail' });
      setFeedback({ text: t(def.missing) });
      return;
    }
    setFeedback(null);
    act({ type: 'reportSent', id: def.id, options: selected.map((o) => o.id) });
    emit(def.sentEvent);
  };

  if (sent) {
    return (
      <div className="bericht">
        <p className="success" role="status">
          {t(def.done)}
        </p>
        {def.checkEvent && !state.flags.includes(def.checkEvent) && <ReportCheck texts={def.checkTexts ?? CHECK_TEXTS} done={def.checkDone ?? 'check.ag.seen'} onDone={() => emit(def.checkEvent!)} />}
      </div>
    );
  }

  const toggle = (sectionMultiple: boolean, sectionIds: string[], id: string, on: boolean) =>
    setChecked((c) => {
      const base = sectionMultiple ? c : c.filter((x) => !sectionIds.includes(x));
      return on ? [...base, id] : base.filter((x) => x !== id);
    });

  return (
    <form
      className="bericht"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <dl className="mail-head">
        {/* Mission 1: Die Empfänger:in wählt man im Formular selbst (Haltungsfrage), der Kopf nimmt sie nicht vorweg. */}
        {def.recipient && (
          <>
            <dt>{ui('mail.compose.to')}</dt>
            <dd>{t(def.recipient).replace(/^An:\s*/, '')}</dd>
          </>
        )}
        <dt>{ui('mail.compose.subject')}</dt>
        <dd>{SENT_MAIL.subject[def.id as keyof typeof SENT_MAIL.subject]}</dd>
      </dl>
      {def.sections.map((s) => {
        const ids = s.options.map((o) => o.id);
        return (
          <fieldset key={s.id}>
            <legend>{t(s.legend)}</legend>
            {s.options.filter(visible).map((o) => (
              <label key={o.id} className="inline block">
                <input
                  type={s.multiple ? 'checkbox' : 'radio'}
                  name={`${def.id}-${s.id}`}
                  checked={checked.includes(o.id)}
                  onChange={(e) => toggle(s.multiple, ids, o.id, s.multiple ? e.target.checked : true)}
                />
                {t(o.label)}
              </label>
            ))}
          </fieldset>
        );
      })}
      {/* Antwort über dem Knopf: genau dort, wohin gerade geklickt wurde. */}
      {feedback &&
        (feedback.from ? (
          // Ethik-/Haltungsfrage: Nyx erklärt im Chat-Ton, es ist kein Fehler (kein ✖).
          <p ref={feedbackRef} className="tip-box" role="status">
            💬 <strong>{feedback.from}: </strong>
            {feedback.text}
          </p>
        ) : (
          <p ref={feedbackRef} className="error" role="alert">
            ✖ {feedback.text}
          </p>
        ))}
      <button className="btn primary" type="submit" disabled={!ready}>
        {t('bericht.send')}
      </button>
    </form>
  );
}

const CHECK_TEXTS: TextKey[] = ['check.ag.bridge', 'check.ag.taskmanager', 'check.ag.look', 'check.ag.normal', 'check.ag.gratis'];

/** „Check für dich“ nach dem Bericht (Mission 2 und 3): nur Lesen und Nachsehen, nichts wird gespeichert. */
function ReportCheck({ texts, done, onDone }: { texts: readonly TextKey[]; done: TextKey; onDone: () => void }) {
  const t = useT();
  return (
    <section className="bericht-check" aria-labelledby="bericht-check-title">
      <h3 id="bericht-check-title">{ui('check.title')}</h3>
      <p>
        <strong>{ui('check.introStrong')}</strong>
      </p>
      {texts.map((k) => (
        <p key={k}>{t(k)}</p>
      ))}
      <div className="row">
        <button type="button" className="btn primary" onClick={onDone}>
          {t(done)}
        </button>
        <button type="button" className="btn" onClick={onDone}>
          {ui('check.skip')}
        </button>
      </div>
    </section>
  );
}

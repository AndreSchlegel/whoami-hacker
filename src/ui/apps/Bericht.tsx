import { useEffect, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { useT } from '../useT';
import { ui } from '../../logic/text';
import { activeReport } from '../../content/de/reports';
import { SPEAKERS } from '../../content/de/world';
import type { ReportDef, ReportOption } from '../../engine/types';
import type { TextKey } from '../../content/de/texts';

type Feedback = { text: string; from?: string } | null;

/**
 * Bericht-App (design.md A7): liest die aktive `ReportDef` statt fester Werte. Einträge mit `flag` erscheinen nur,
 * wenn die Spieler:in das erlebt hat, und sind vorbelegt. Prüfreihenfolge: Haltungsfragen (kein Fehlversuch) vor
 * Ablenkern vor fehlenden Pflichtangaben. Nach dem Senden folgen Antwort und „Check für dich“ im selben Fenster.
 */
export function BerichtApp() {
  const { state, emit } = useGame();
  const def = activeReport(state.flags);
  // Wer den Bericht öffnet, bekommt dessen Hinweisstufen (Mission 2: statt der freiwilligen Autostart-Challenge).
  const opened = `report.opened:${def.id}`;
  const needsOpen = def.id !== 'mika' && !state.flags.includes(opened);
  useEffect(() => {
    if (needsOpen) emit(opened);
  }, [needsOpen, opened, emit]);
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
    emit(def.sentEvent);
  };

  if (sent) {
    return (
      <div className="bericht">
        <p className="success" role="status">
          {t(def.done)}
        </p>
        {def.reply && (
          <div className="msg-group">
            <p className="msg-from">{def.replyFrom ? t(def.replyFrom) : SPEAKERS.demir.name}</p>
            <p className="bubble them">{t(def.reply)}</p>
          </div>
        )}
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
      {def.recipient && <p className="bericht-to">{t(def.recipient)}</p>}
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
      <button className="btn primary" type="submit" disabled={!ready}>
        {t('bericht.send')}
      </button>
      {feedback &&
        (feedback.from ? (
          // Ethik-/Haltungsfrage: Nyx erklärt im Chat-Ton, es ist kein Fehler (kein ✖).
          <p className="tip-box" role="status">
            💬 <strong>{feedback.from}: </strong>
            {feedback.text}
          </p>
        ) : (
          <p className="error" role="alert">
            ✖ {feedback.text}
          </p>
        ))}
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

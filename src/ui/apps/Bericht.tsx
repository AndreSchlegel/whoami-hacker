import { useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { useT } from '../useT';
import { ui } from '../../logic/text';

const FINDINGS = [
  { id: 'weak', relevant: true },
  { id: 'public', relevant: true },
  { id: 'pizza', relevant: false },
] as const;

const RECIPIENTS = ['nyx', 'group'] as const;

export function BerichtApp() {
  const { state, act, emit } = useGame();
  const t = useT();
  const sent = state.flags.includes('report.sent');
  const [checked, setChecked] = useState<string[]>([]);
  const [recipient, setRecipient] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<{ text: string; from?: string } | null>(null);

  const send = () => {
    if (recipient === 'group') {
      // Nyx' Einwand steht hier und zusätzlich im Chat.
      setFeedback({ text: t('nyx.bericht.group'), from: ui('bericht.sender') });
      // Nyx antwortet nur beim ersten Mal im Chat; die Wahl bleibt als Flag gespeichert.
      if (!state.flags.includes('report.group')) emit('report.group');
      setRecipient(null);
      return;
    }
    if (checked.includes('pizza')) {
      act({ type: 'fail' });
      setFeedback({ text: t('bericht.fail.pizza') });
      return;
    }
    const relevant = FINDINGS.filter((f) => f.relevant).map((f) => f.id);
    if (!relevant.every((r) => checked.includes(r))) {
      act({ type: 'fail' });
      setFeedback({ text: t('bericht.fail.missing') });
      return;
    }
    setFeedback(null);
    emit('report.sent');
  };

  if (sent) {
    return (
      <div className="bericht">
        <p className="success">{t('bericht.done')}</p>
      </div>
    );
  }

  return (
    <form
      className="bericht"
      onSubmit={(e) => {
        e.preventDefault();
        send();
      }}
    >
      <fieldset>
        <legend>{t('bericht.legend.findings')}</legend>
        {FINDINGS.map((f) => (
          <label key={f.id} className="inline block">
            <input
              type="checkbox"
              checked={checked.includes(f.id)}
              onChange={(e) => setChecked((c) => (e.target.checked ? [...c, f.id] : c.filter((x) => x !== f.id)))}
            />
            {t(`bericht.finding.${f.id}`)}
          </label>
        ))}
      </fieldset>
      <fieldset>
        <legend>{t('bericht.legend.to')}</legend>
        {RECIPIENTS.map((r) => (
          <label key={r} className="inline block">
            <input type="radio" name="recipient" checked={recipient === r} onChange={() => setRecipient(r)} />
            {t(`bericht.to.${r}`)}
          </label>
        ))}
      </fieldset>
      <button className="btn primary" type="submit" disabled={!recipient || checked.length === 0}>
        {t('bericht.send')}
      </button>
      {feedback &&
        (feedback.from ? (
          // Ethik-Wahl: Nyx erklärt im Chat-Ton, es ist kein Fehler.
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

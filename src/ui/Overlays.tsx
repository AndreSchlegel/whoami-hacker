import { useState } from 'react';
import { useGame } from '../engine/GameContext';
import { RANKS } from '../engine/reducer';
import { RANK_UNLOCKS } from '../content/de/story';
import { NAME_PARTS } from '../content/de/texts';
import { Modal } from './Modal';
import { ExportCodeBox } from './Settings';
import { useT } from './useT';

export function Overlays() {
  const { state } = useGame();
  const o = state.overlay;
  if (!o) return null;
  if (o === 'name') return <NameOverlay />;
  if (o === 'reallife') return <RealLifeOverlay />;
  if (o.startsWith('rank-')) return <RankOverlay rank={Number(o.slice(5))} />;
  if (o === 'hack') return <HackOverlay />;
  if (o === 'reallife-hack') return <RealLifeHackOverlay />;
  if (o === 'check') return <CheckOverlay />;
  if (o === 'export') return <ExportOverlay />;
  if (o === 'end') return <EndOverlay />;
  return null;
}

function useClose() {
  const { act } = useGame();
  return () => act({ type: 'closeOverlay' });
}

export const NAME_PATTERN = /^[A-Za-z0-9ÄÖÜäöüß_-]{3,16}$/;

function randomName(): string {
  const pick = (l: string[]) => l[Math.floor(Math.random() * l.length)];
  return `${pick(NAME_PARTS.first)}-${pick(NAME_PARTS.second)}`.slice(0, 16);
}

export function NameOverlay() {
  const { act } = useGame();
  const [name, setName] = useState('');
  const [touched, setTouched] = useState(false);
  const valid = NAME_PATTERN.test(name);

  return (
    <Modal title="Gelöst! Wie sollen wir dich nennen?">
      <p>
        Du kannst jetzt Kontakt mit NEON aufnehmen. Wähl dafür einen <strong>Hackernamen</strong>.
      </p>
      <p className="warning">⚠ Benutze nicht deinen echten Namen! Im Netz schützt ein Spitzname deine Privatsphäre.</p>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          setTouched(true);
          if (valid) act({ type: 'setName', name });
        }}
      >
        <label htmlFor="hacker-name">Hackername (3–16 Zeichen, Buchstaben, Zahlen, - und _)</label>
        <div className="row">
          <input
            id="hacker-name"
            value={name}
            maxLength={16}
            onChange={(e) => setName(e.target.value)}
            autoComplete="off"
            aria-invalid={touched && !valid}
          />
          <button type="button" className="btn" onClick={() => setName(randomName())}>
            🎲 Vorschlag
          </button>
        </div>
        {touched && !valid && (
          <p className="error" role="alert">
            ✖ Der Name braucht 3–16 Zeichen: Buchstaben, Zahlen, - oder _.
          </p>
        )}
        <button className="btn primary" type="submit">
          Kontakt aufnehmen
        </button>
      </form>
    </Modal>
  );
}

function RealLifeOverlay() {
  const close = useClose();
  const t = useT();
  return (
    <Modal title="🌍 Im echten Leben" className="real-life-modal">
      <p>{t('reallife.intro')}</p>
      <ul>
        {[1, 2, 3, 4, 5].map((n) => (
          <li key={n}>{t(`reallife.${n}`)}</li>
        ))}
      </ul>
      <p>
        <strong>{t('reallife.fiction')}</strong>
      </p>
      <button className="btn primary" onClick={close}>
        Verstanden
      </button>
    </Modal>
  );
}

function RealLifeHackOverlay() {
  const close = useClose();
  const t = useT();
  return (
    <Modal title={t('reallife.hack.title')} className="real-life-modal">
      <p>{t('reallife.hack.1')}</p>
      <p>
        <strong>{t('reallife.hack.2')}</strong>
      </p>
      <p>{t('reallife.hack.3')}</p>
      <button className="btn primary" onClick={close}>
        Verstanden
      </button>
    </Modal>
  );
}

function RankOverlay({ rank }: { rank: number }) {
  const close = useClose();
  const { state } = useGame();
  return (
    <Modal title="Neuer Rang!" className="rank-modal">
      <p className={`rank-name ${state.settings.effects ? 'glow' : ''}`}>{RANKS[rank]}</p>
      <p>
        {rank === 0
          ? 'Du bist jetzt Mitglied bei NEON. Jedes Signal fängt klein an.'
          : 'Aufnahmetest bestanden! Aus dem Signal ist ein Spark (Funke) geworden.'}
      </p>
      <h3>Neu für dich</h3>
      <ul>
        {(RANK_UNLOCKS[rank] ?? []).map((u) => (
          <li key={u}>✦ {u}</li>
        ))}
      </ul>
      <button className="btn primary" onClick={close}>
        Weiter
      </button>
    </Modal>
  );
}

function HackOverlay() {
  const close = useClose();
  const { state } = useGame();
  const t = useT();
  return (
    <Modal title="Zugang erhalten" className="hack-modal">
      <p className={`hack-banner ${state.settings.effects ? 'glitch' : ''}`} data-text="ZUGANG ERHALTEN">
        ZUGANG ERHALTEN
      </p>
      <p>
        <strong>Nyx:</strong> {t('nyx.hack')}
      </p>
      <p className="muted">Neu im Handbuch: „Passwörter“ und „OSINT“.</p>
      <button className="btn primary" onClick={close}>
        Weiter
      </button>
    </Modal>
  );
}

const CHECK_QUESTIONS = [
  'Steckt in einem deiner Passwörter ein Name, ein Haustier oder ein Geburtsjahr?',
  'Benutzt du dasselbe Passwort für mehrere Konten?',
  'Könnte jemand aus deinen öffentlichen Profilen erraten, was du magst?',
];

export function CheckOverlay() {
  const close = useClose();
  // Antworten bleiben bewusst nur in diesem Fenster und werden nirgends gespeichert.
  const [answers, setAnswers] = useState<Record<number, boolean>>({});
  const answered = Object.keys(answers).length === CHECK_QUESTIONS.length;
  const anyYes = Object.values(answers).some(Boolean);

  return (
    <Modal title="Check für dich (freiwillig)">
      <p>
        Beantworte die Fragen nur für dich. <strong>Nichts davon wird gespeichert oder verschickt.</strong>
      </p>
      {CHECK_QUESTIONS.map((q, i) => (
        <fieldset key={q} className="check-q">
          <legend>{q}</legend>
          <label className="inline">
            <input type="radio" name={`q${i}`} checked={answers[i] === true} onChange={() => setAnswers((a) => ({ ...a, [i]: true }))} />
            Ja
          </label>
          <label className="inline">
            <input type="radio" name={`q${i}`} checked={answers[i] === false} onChange={() => setAnswers((a) => ({ ...a, [i]: false }))} />
            Nein
          </label>
        </fieldset>
      ))}
      {answered && (
        <p className="tip-box">
          {anyYes
            ? '💡 Tipp: Ersetze das betroffene Passwort durch eine Passphrase aus vier zufälligen Wörtern – und frag deine Eltern oder eine andere erwachsene Person, der du vertraust, nach einem Passwort-Manager.'
            : '💡 Stark! Schau trotzdem ab und zu mal mit fremden Augen auf deine Profile.'}
        </p>
      )}
      <div className="row">
        <button className="btn primary" onClick={close} disabled={!answered}>
          Fertig
        </button>
        <button className="btn" onClick={close}>
          Überspringen
        </button>
      </div>
    </Modal>
  );
}

function ExportOverlay() {
  const close = useClose();
  return (
    <Modal title="Spielstand sichern">
      <p>Dein Fortschritt wird automatisch in diesem Browser gespeichert. Damit er nicht verloren geht, heb dir diesen Code auf:</p>
      <ExportCodeBox />
      <button className="btn primary" onClick={close}>
        Weiter
      </button>
    </Modal>
  );
}

function EndOverlay() {
  const close = useClose();
  return (
    <Modal title="Mission 1 geschafft 🎉">
      <p>Du hast den Aufnahmetest von NEON bestanden. Es gibt keinen Countdown und nichts verfällt.</p>
      <p className="muted">Das ist das Ende des Prototyps. Mission 2 kommt bald.</p>
      <button className="btn primary" onClick={close}>
        Zum Laptop zurück
      </button>
    </Modal>
  );
}

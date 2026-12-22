import { useState } from 'react';
import type { TextKey } from '../content/de/texts';
import type { SensitiveMission } from '../logic/sensitive';
import { ui } from '../logic/text';
import { Modal } from './Modal';
import { useT } from './useT';

/** Text aus den Inhalten, ein Absatz je Zeile. */
export function Paragraphs({ text }: { text: TextKey }) {
  const t = useT();
  return (
    <>
      {t(text)
        .split(/\n+/)
        .map((p) => (
          <p key={p}>{p}</p>
        ))}
    </>
  );
}

/** Schutzkarte beim Überspringen, aus der Vorwarnung und aus dem Rückkehrfenster. „Weiter“ löst den Schritt aus. */
export function SkipCard({ mission, onNext, onClose }: { mission: SensitiveMission; onNext: () => void; onClose: () => void }) {
  return (
    <Modal title={ui('gate.cardTitle')} onClose={onClose} focusTitle className="mission-gate">
      <Paragraphs text={mission.sensitive.card} />
      <button className="btn" onClick={onNext}>
        {ui('common.next')}
      </button>
    </Modal>
  );
}

/**
 * Vorwarnung vor einer heiklen Mission (sensitive-missions): Thema, Fiktion, Ausstieg, Hilfe und drei gleichrangige
 * Wege. Keiner ist hervorgehoben, der Fokus liegt auf der Überschrift. Wer schließt, steht wieder am Tor.
 */
export function MissionGate({
  mission,
  onPlay,
  onDone,
  onBack,
}: {
  mission: SensitiveMission;
  onPlay: () => void;
  /** Gelesen oder übersprungen: Beides führt zum selben Ergebnis. */
  onDone: () => void;
  onBack: () => void;
}) {
  const t = useT();
  const [step, setStep] = useState<'gate' | 'read' | 'card'>('gate');
  const def = mission.sensitive;

  if (step === 'card') return <SkipCard mission={mission} onNext={onDone} onClose={onBack} />;
  if (step === 'read') {
    return (
      <Modal key="read" title={ui('gate.readTitle')} onClose={onBack} focusTitle className="mission-gate">
        <Paragraphs text={def.essentials} />
        <button className="btn" onClick={onDone}>
          {ui('common.done')}
        </button>
      </Modal>
    );
  }
  const text = t('gate.text', { thema: t(def.topic), zusatz: def.note ? t(def.note) : '' }).replace(/ {2,}/g, ' ');
  return (
    <Modal key="gate" title={ui('gate.title')} onClose={onBack} focusTitle className="mission-gate">
      <p>{text}</p>
      <div className="gate-ways">
        <button className="btn gate-way" onClick={onPlay}>
          {ui('gate.play')}
        </button>
        <button className="btn gate-way" onClick={() => setStep('read')}>
          {ui('gate.read')}
        </button>
        <button className="btn gate-way" onClick={() => setStep('card')}>
          {ui('gate.skip')}
        </button>
      </div>
      <button className="btn link" onClick={onBack}>
        {ui('common.back')}
      </button>
    </Modal>
  );
}

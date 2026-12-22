import { useState } from 'react';
import type { SensitiveMission } from '../logic/sensitive';
import { ui } from '../logic/text';
import { SkipCard } from './MissionGate';
import { Modal } from './Modal';

/** Rückkehr in eine pausierte heikle Mission: nennt weder Mission noch Thema. */
export function ReturnDialog({ mission, onResume, onSkip, onBack }: { mission: SensitiveMission; onResume: () => void; onSkip: () => void; onBack: () => void }) {
  const [card, setCard] = useState(false);
  if (card) return <SkipCard mission={mission} onNext={onSkip} onClose={onBack} />;
  return (
    <Modal title={ui('return.title')} onClose={onBack} focusTitle>
      <div className="gate-ways">
        <button className="btn gate-way" onClick={onResume}>
          {ui('start.continue')}
        </button>
        <button className="btn gate-way" onClick={() => setCard(true)}>
          {ui('return.skip')}
        </button>
        <button className="btn gate-way" onClick={onBack}>
          {ui('select.back')}
        </button>
      </div>
    </Modal>
  );
}

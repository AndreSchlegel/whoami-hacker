import { useEffect, useRef, useState } from 'react';
import type { MissionDef } from '../engine/types';
import { RANKS } from '../engine/reducer';
import { KODEX } from '../content/de/kodex';
import { ui } from '../logic/text';
import { NameForm } from './NameForm';
import type { PlayerLook } from './PlayerLookFields';

/**
 * Kurzer Einstieg vor einer direkt gewählten Mission (design.md D8): Fiktionshinweis, Kodex mit fünf Punkten zur
 * aktiven Annahme, Grundsatz zum Vertrauen mit Prüfweg (Teamseite, ohne Code), danach der Hackername.
 */
export function DirectIntro({ mission, onDone, onBack }: { mission: MissionDef; onDone: (name: string, look: PlayerLook) => void; onBack: () => void }) {
  const [step, setStep] = useState<'kodex' | 'name'>('kodex');
  const rank = mission.start ? RANKS[mission.start.rank] : null;
  // Zurück aus dem Namensschritt: Fokus an den Anfang des Einstiegs statt auf body.
  const back = useRef(false);
  const kodexRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (step === 'kodex' && back.current) kodexRef.current?.focus();
  }, [step]);

  if (step === 'name') {
    return (
      <section className="setup direct-intro">
        <h1>{ui('intro.name.title')}</h1>
        <p>{ui('intro.name.intro')}</p>
        <NameForm autoFocus submitLabel={ui('intro.name.submit')} onSubmit={onDone} />
        <div className="row">
          <button
            className="btn"
            onClick={() => {
              back.current = true;
              setStep('kodex');
            }}
          >
            {ui('common.back')}
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="setup direct-intro" ref={kodexRef} tabIndex={-1}>
      <h1>{ui('intro.title')}</h1>
      <p className="muted">{ui(mission.title)}</p>
      <p className="fiction">{ui('intro.fiction')}</p>
      <h2>{ui('intro.kodex')}</h2>
      <ol>
        {KODEX.map((k) => (
          <li key={k}>{k}</li>
        ))}
      </ol>
      <h2>{ui('intro.trust.title')}</h2>
      <p>{ui('intro.trust.text')}</p>
      <p className="tip-box">{ui('intro.reallife')}</p>
      {rank && <p>{ui('intro.rank', { rank })}</p>}
      <div className="row">
        <button className="btn primary" onClick={() => setStep('name')}>
          {ui('intro.accept')}
        </button>
        <button className="btn" onClick={onBack}>
          {ui('common.back')}
        </button>
      </div>
    </section>
  );
}

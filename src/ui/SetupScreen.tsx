import { useState } from 'react';
import { defaultSettings, useGame } from '../engine/GameContext';
import type { Settings } from '../engine/types';
import { StyleFields, DisplayFields } from './Settings';

export function SetupScreen({ onDone, onBack }: { onDone: () => void; onBack: () => void }) {
  const { act } = useGame();
  const [settings, setSettings] = useState<Settings>(() => ({ ...defaultSettings(), style: 'admin' }));
  const update = (s: Partial<Settings>) => setSettings((prev) => ({ ...prev, ...s }));

  return (
    <section className="setup">
      <h1>Wie möchtest du spielen?</h1>
      <p className="muted">Du kannst das jederzeit in den Einstellungen (⚙) ändern. Dein Fortschritt bleibt dabei erhalten.</p>
      <StyleFields value={settings.style} onChange={(style) => update({ style })} />
      <DisplayFields settings={settings} onChange={update} />
      <div className="row">
        <button
          className="btn primary"
          onClick={() => {
            act({ type: 'newGame', settings });
            onDone();
          }}
        >
          Los geht’s
        </button>
        <button className="btn" onClick={onBack}>
          Zurück
        </button>
      </div>
    </section>
  );
}

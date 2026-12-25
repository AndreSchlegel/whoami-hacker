import { useState } from 'react';
import { defaultSettings, useGame } from '../engine/GameContext';
import type { Settings } from '../engine/types';
import { StyleFields, DisplayFields } from './Settings';
import { ui } from '../logic/text';

/**
 * Stil und Darstellung wählen. Ohne `onStart` beginnt danach das neue Spiel (Prolog); mit `onStart` (Direkteinstieg)
 * gehen die Einstellungen an den nächsten Schritt, und der Spielstand bleibt bis zum Missionsstart unverändert.
 */
export function SetupScreen({
  onDone,
  onBack,
  onStart,
  initial,
  keep = false,
}: {
  onDone: () => void;
  onBack: () => void;
  onStart?: (settings: Settings) => void;
  /** Bereits gewählte Einstellungen (Zurück aus dem Einstieg); sonst Standard mit Stil admin. */
  initial?: Settings;
  /** Neues Spiel aus „Mission wählen“ oder dem Schnellstart: Das Ergebnis aus Mission 9 kommt mit. */
  keep?: boolean;
}) {
  const { act } = useGame();
  const [settings, setSettings] = useState<Settings>(() => initial ?? { ...defaultSettings(), style: 'admin' });
  const update = (s: Partial<Settings>) => setSettings((prev) => ({ ...prev, ...s }));

  return (
    <section className="setup">
      <h1>{ui('setup.title')}</h1>
      <p className="muted">{ui('setup.hint')}</p>
      <StyleFields value={settings.style} onChange={(style) => update({ style })} />
      <DisplayFields settings={settings} onChange={update} />
      <div className="row">
        <button
          className="btn primary"
          onClick={() => {
            if (onStart) return onStart(settings);
            act({ type: 'newGame', settings, keep });
            onDone();
          }}
        >
          {onStart ? ui('common.next') : ui('setup.go')}
        </button>
        <button className="btn" onClick={onBack}>
          {ui('common.back')}
        </button>
      </div>
    </section>
  );
}

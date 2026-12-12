import { useEffect, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { StartScreen } from './StartScreen';
import { SetupScreen } from './SetupScreen';
import { Phone } from './Phone';
import { Desktop } from './Desktop';
import { Overlays } from './Overlays';
import { HintPanel } from './HintPanel';
import { SettingsButton } from './Settings';
import { SmallScreenNotice } from './SmallScreenNotice';
import { Feedback } from './Feedback';

type Screen = 'start' | 'setup' | 'game';

export function App() {
  const { state } = useGame();
  const [screen, setScreen] = useState<Screen>('start');
  const { fontSize, effects } = state.settings;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fontSize = fontSize;
    root.classList.toggle('no-effects', !effects);
  }, [fontSize, effects]);

  // Nach „Spielstand löschen“ zurück zum Start.
  useEffect(() => {
    if (state.beat < 0 && screen === 'game') setScreen('start');
  }, [state.beat, screen]);

  return (
    <div className="app">
      <SmallScreenNotice />
      {screen === 'start' && <StartScreen onNew={() => setScreen('setup')} onContinue={() => setScreen('game')} />}
      {screen === 'setup' && <SetupScreen onDone={() => setScreen('game')} onBack={() => setScreen('start')} />}
      {screen === 'game' && state.beat >= 0 && (
        <main className={`game scene-${state.scene}`}>
          {state.scene === 'phone' ? <Phone /> : <Desktop />}
          <SettingsButton />
          <HintPanel />
          <Feedback />
          <Overlays />
        </main>
      )}
    </div>
  );
}

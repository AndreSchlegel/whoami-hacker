import { useEffect, useRef, useState } from 'react';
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
import { ui } from '../logic/text';
import { SeenProvider, createSeenStore } from './useSeen';

type Screen = 'start' | 'setup' | 'game';

/** Erstes Tab-Ziel im Spiel: springt zum aktiven Fenster, sonst zum Spielbereich (Handy bzw. Desktop). */
function SkipLink() {
  const go = (e: React.MouseEvent) => {
    e.preventDefault();
    const target =
      document.querySelector<HTMLElement>('.window.active') ??
      document.querySelector<HTMLElement>('.phone-screen') ??
      document.getElementById('spiel');
    if (!target) return;
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1');
    target.focus();
  };
  return (
    <a className="skip-link" href="#spiel" onClick={go}>
      {ui('app.skip')}
    </a>
  );
}

export function App() {
  const { state } = useGame();
  const [screen, setScreen] = useState<Screen>('start');
  // „Gesehen“-Marke für Chat-Nachrichten: Geladenes gilt als gesehen, ein neues Spiel beginnt bei null.
  const [seen] = useState(() => createSeenStore(state.messages));
  const { fontSize, effects } = state.settings;

  useEffect(() => {
    const root = document.documentElement;
    root.dataset.fontSize = fontSize;
    root.classList.toggle('no-effects', !effects);
  }, [fontSize, effects]);

  // Bei jedem Szenenwechsel (Start → Setup → Handy → Desktop) beginnt der Fokus am Anfang der neuen Szene,
  // damit Tab nicht an einer zufälligen Stelle weitermacht und Screenreader die neue Überschrift lesen.
  const prevKey = useRef(`${screen}|${state.scene}`);
  useEffect(() => {
    const key = `${screen}|${state.scene}`;
    if (prevKey.current === key) return;
    prevKey.current = key;
    const scene = document.querySelector<HTMLElement>('.app > .start, .app > .setup, .app > .game');
    if (scene) {
      scene.setAttribute('tabindex', '-1');
      // Am Handy ist die Benachrichtigung das erste Ziel: Der Fokus liegt direkt darauf statt davor.
      const first = scene.matches('.game') ? scene.querySelector<HTMLElement>('.notification') : null;
      (first ?? scene).focus({ preventScroll: true });
    }
  }, [screen, state.scene]);

  // Nach „Spielstand löschen“ zurück zum Start.
  useEffect(() => {
    if (state.beat < 0 && screen === 'game') setScreen('start');
  }, [state.beat, screen]);

  return (
    <div className="app">
      {screen === 'game' && state.beat >= 0 && <SkipLink />}
      <SmallScreenNotice />
      {screen === 'start' && <StartScreen onNew={() => setScreen('setup')} onContinue={() => setScreen('game')} />}
      {screen === 'setup' && (
        <SetupScreen
          onDone={() => {
            seen.reset();
            setScreen('game');
          }}
          onBack={() => setScreen('start')}
        />
      )}
      {screen === 'game' && state.beat >= 0 && (
        <SeenProvider store={seen}>
          <main id="spiel" className={`game scene-${state.scene}`}>
            {state.scene === 'phone' ? <Phone /> : <Desktop />}
            <SettingsButton />
            <HintPanel />
            <Feedback />
            <Overlays />
          </main>
        </SeenProvider>
      )}
    </div>
  );
}

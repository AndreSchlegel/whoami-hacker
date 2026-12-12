import { useEffect, useRef, useState } from 'react';
import type { MissionDef, Settings } from '../engine/types';
import { MissionSelect } from './MissionSelect';
import { DirectIntro } from './DirectIntro';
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
import { NotebookFrame } from './NotebookFrame';
import { ui } from '../logic/text';
import { SeenProvider, createSeenStore } from './useSeen';
import { focusWithPulse } from './focus';

/** Ablauf: start → setup → game; Direkteinstieg: start → select → setup → intro (Kodex, Name) → game. */
type Screen = 'start' | 'select' | 'setup' | 'intro' | 'game';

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
  const { state, act } = useGame();
  const [screen, setScreen] = useState<Screen>('start');
  // Direkteinstieg: gewählte Mission (null = Prolog bzw. „Neues Spiel“) und die im Setup gewählten Einstellungen.
  const [direct, setDirect] = useState<{ mission: MissionDef; settings: Settings | null } | null>(null);
  const [fromSelect, setFromSelect] = useState(false);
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
      if (first) focusWithPulse(first);
      else scene.focus({ preventScroll: true });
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
      {screen === 'start' && (
        <StartScreen
          onNew={() => {
            setDirect(null);
            setFromSelect(false);
            setScreen('setup');
          }}
          onContinue={() => setScreen('game')}
          onSelect={() => setScreen('select')}
          onLoaded={(loaded) => seen.restore(loaded.messages)}
        />
      )}
      {screen === 'select' && (
        <MissionSelect
          onBack={() => setScreen('start')}
          onPick={(mission) => {
            // Der Prolog vermittelt Fiktion, Kodex und Vertrauen selbst: Start wie „Neues Spiel“, ohne Einstieg.
            setDirect(mission.start ? { mission, settings: null } : null);
            setFromSelect(true);
            setScreen('setup');
          }}
        />
      )}
      {screen === 'setup' && (
        <SetupScreen
          initial={direct?.settings ?? undefined}
          onDone={() => {
            seen.reset();
            setScreen('game');
          }}
          onBack={() => setScreen(fromSelect ? 'select' : 'start')}
          onStart={
            direct
              ? (settings) => {
                  setDirect({ ...direct, settings });
                  setScreen('intro');
                }
              : undefined
          }
        />
      )}
      {screen === 'intro' && direct?.settings && (
        <DirectIntro
          mission={direct.mission}
          onBack={() => setScreen('setup')}
          onDone={(name) => {
            act({ type: 'startMission', mission: direct.mission.id, settings: direct.settings!, name });
            seen.reset();
            setDirect(null);
            setScreen('game');
          }}
        />
      )}
      {screen === 'game' && state.beat >= 0 && (
        <SeenProvider store={seen}>
          <main id="spiel" className={`game scene-${state.scene}`}>
            <NotebookFrame active={state.scene === 'desktop'}>
              {state.scene === 'phone' ? <Phone /> : <Desktop />}
              <SettingsButton />
              <HintPanel />
              <Feedback />
              <Overlays />
            </NotebookFrame>
          </main>
        </SeenProvider>
      )}
    </div>
  );
}

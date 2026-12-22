import { useEffect, useRef, useState } from 'react';
import type { MissionDef, Settings } from '../engine/types';
import { MissionSelect } from './MissionSelect';
import { MissionSelectContext } from './missionSelectContext';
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
    // Sichtbarer Rahmen am Spielbereich nur nach dem Sprung, nicht beim Programmfokus nach einem Szenenwechsel (Browser K-B1).
    target.classList.add('skip-target');
    target.addEventListener('blur', () => target.classList.remove('skip-target'), { once: true });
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
  // Auswahl aus dem laufenden Spiel geöffnet: „Zurück“ führt wieder dorthin (Spieletest F5).
  const [fromGame, setFromGame] = useState(false);
  const [openSelect] = useState(() => () => {
    setFromGame(true);
    setScreen('select');
  });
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
    // Ein offenes Fenster hat seinen eigenen Startfokus.
    if (scene && !document.querySelector('.modal-backdrop')) {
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
          onSelect={() => {
            setFromGame(false);
            setScreen('select');
          }}
        />
      )}
      {screen === 'select' && (
        <MissionSelect
          inGame={fromGame}
          onBack={() => setScreen(fromGame ? 'game' : 'start')}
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
          onDone={(name, look) => {
            act({ type: 'startMission', mission: direct.mission.id, settings: { ...direct.settings!, ...look }, name });
            setDirect(null);
            setScreen('game');
          }}
        />
      )}
      {screen === 'game' && state.beat >= 0 && (
        <MissionSelectContext.Provider value={openSelect}>
          <main id="spiel" className={`game scene-${state.scene}`}>
            <NotebookFrame active={state.scene === 'desktop'}>
              {state.scene === 'phone' ? <Phone /> : <Desktop />}
              <SettingsButton />
              <HintPanel />
              <Feedback />
              <Overlays />
            </NotebookFrame>
          </main>
        </MissionSelectContext.Provider>
      )}
    </div>
  );
}

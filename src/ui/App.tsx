import { Fragment, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { GameState, MissionDef, MissionId, Settings } from '../engine/types';
import { sensitiveMission } from '../logic/sensitive';
import { isAfterNeon } from '../logic/orientation';
import { GuardContext, type Guard } from './guardContext';
import { MissionGate } from './MissionGate';
import { ReturnDialog } from './ReturnDialog';
import { PersonalHelp } from './PersonalHelp';
import { MissionSelect } from './MissionSelect';
import { MissionSelectContext } from './missionSelectContext';
import { DirectIntro } from './DirectIntro';
import { defaultSettings, gameReducer, useGame } from '../engine/GameContext';
import { StartScreen } from './StartScreen';
import { QuickHack } from './QuickHack';
import { SpielwerkstattOhneStand } from './arcade/labor/Spielwerkstatt';
import { SetupScreen } from './SetupScreen';
import { Phone } from './Phone';
import { Desktop } from './Desktop';
import { MissionEndOverlay, Overlays } from './Overlays';
import { HintPanel } from './HintPanel';
import { SettingsButton } from './Settings';
import { SmallScreenNotice } from './SmallScreenNotice';
import { Feedback } from './Feedback';
import { NotebookFrame } from './NotebookFrame';
import { ui } from '../logic/text';
import { focusWithPulse } from './focus';

/**
 * Ablauf: start → setup → game; Direkteinstieg: start → select → setup → intro (Kodex, Name) → game. Der Schnellstart
 * `quick` und die Spielwerkstatt `workshop` kommen ohne Spielstand aus und führen zu denselben Einstiegen.
 */
type Screen = 'start' | 'quick' | 'workshop' | 'select' | 'setup' | 'intro' | 'gate' | 'game';

/**
 * Alt+Q, aber nicht AltGr+Q: Das ist auf deutschen Windows-Tastaturen das „@“ und kommt als Strg+Alt an. Firefox meldet auf
 * dem Mac auch die Wahltaste als `AltGraph`, dort zählt dieses Merkmal deshalb nicht.
 */
function isExitKey(e: KeyboardEvent): boolean {
  if (!e.altKey || e.code !== 'KeyQ' || e.ctrlKey || e.metaKey) return false;
  return /Mac/.test(navigator.userAgent) || !e.getModifierState('AltGraph');
}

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
  const { state, saved, act, session, tabStored, tabNotice, dismissTabNotice, ended, closeEnded, epoch, playSensitive, finishSensitive, resumeSensitive } = useGame();
  const [screen, setScreen] = useState<Screen>('start');
  // Direkteinstieg: gewählte Mission (null = Prolog bzw. „Neues Spiel“) und die im Setup gewählten Einstellungen.
  const [direct, setDirect] = useState<{ mission: MissionDef; settings: Settings | null } | null>(null);
  // Wohin „Zurück“ aus Setup und Spielwerkstatt führt.
  const [from, setFrom] = useState<'start' | 'select' | 'quick'>('start');
  // Schnellstart schon geschafft: Nach „Zurück“ stehen die Einstiege gleich wieder da.
  const [quickSolved, setQuickSolved] = useState(false);
  // Auswahl aus dem laufenden Spiel geöffnet: „Zurück“ führt wieder dorthin (Spieletest F5).
  const [fromGame, setFromGame] = useState(false);
  const [openSelect] = useState(() => () => {
    setFromGame(true);
    setScreen('select');
  });
  const { fontSize, effects } = state.settings;

  // Schutzrahmen (sensitive-missions, personal-help): alles reiner Anzeigezustand.
  /** Offene Vorwarnung. `state`: Torstand eines Direkteinstiegs, noch nirgends gespeichert. */
  const [gate, setGate] = useState<{ id: MissionId; state?: GameState } | null>(null);
  const [returning, setReturning] = useState(false);
  const [paused, setPaused] = useState(false);
  const [help, setHelp] = useState<{ opener: HTMLElement } | null>(null);
  // Zählt die Ausstiege: Der Startbildschirm beginnt danach neu, ohne offene Fenster.
  const [exits, setExits] = useState(0);

  const leave = useCallback(() => {
    setPaused(session !== null);
    setGate(null);
    setReturning(false);
    setHelp(null);
    setDirect(null);
    closeEnded();
    setExits((n) => n + 1);
    setScreen('start');
  }, [session, closeEnded]);

  // Notausstieg: Tastenposition statt Zeichen, am Fenster vor allen anderen Empfängern (Mac: Alt+Q ergibt „œ“).
  const guarded = session !== null || gate !== null || ended !== null;
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (!isExitKey(e)) return;
      // Auch „Noch einmal lesen“ in der Auftragsmappe zeigt Text einer heiklen Mission.
      if (!guarded && !document.querySelector('.read-again')) return;
      e.preventDefault();
      e.stopImmediatePropagation();
      leave();
    };
    window.addEventListener('keydown', onKey, true);
    return () => window.removeEventListener('keydown', onKey, true);
  }, [guarded, leave]);

  const showHelp = guarded || (screen === 'game' && isAfterNeon(state));
  const guard = useMemo<Guard>(
    () => ({
      openHelp: showHelp ? (opener) => setHelp({ opener }) : null,
      pause: session && (screen === 'game' || screen === 'select') ? leave : null,
      openGate: (id) => setGate({ id }),
    }),
    [showHelp, session, screen, leave],
  );
  const gateMission = gate && sensitiveMission(gate.id);
  const sessionMission = session && sensitiveMission(session.id);
  /** Weiter nach dem Lesen, Überspringen oder Fortsetzen; ohne Spielstand führt der Effekt unten zum Start. */
  const toGame = () => {
    setPaused(false);
    setReturning(false);
    setGate(null);
    setScreen('game');
  };

  const pickMission = (mission: MissionDef, origin: 'select' | 'quick') => {
    // Der Prolog vermittelt Fiktion, Kodex und Vertrauen selbst: Start wie „Neues Spiel“, ohne Einstieg.
    setDirect(mission.start ? { mission, settings: null } : null);
    setFrom(origin);
    setScreen('setup');
  };
  const openWorkshop = (origin: 'select' | 'quick') => {
    setFrom(origin);
    setScreen('workshop');
  };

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
    // Der Schnellstart setzt ihn schon ins Spielfeld.
    if (scene && !document.querySelector('.modal-backdrop') && !(scene.matches('.quick') && scene.contains(document.activeElement))) {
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
    <GuardContext.Provider value={guard}>
    <div className="app">
      {screen === 'game' && state.beat >= 0 && <SkipLink />}
      <SmallScreenNotice />
      {tabNotice && (
        <div className="tip tab-notice" role="status">
          <p>{ui(tabNotice === 'moved' ? 'tabs.moved' : 'tabs.deleted')}</p>
          <button type="button" className="btn small" onClick={dismissTabNotice}>
            {ui('common.understood')}
          </button>
        </div>
      )}
      {screen === 'start' && (
        <StartScreen
          key={exits}
          onHelp={(opener) => setHelp({ opener })}
          pauseNote={paused && session ? ui(tabStored ? 'pause.kept' : 'pause.lost') : undefined}
          onNew={() => {
            setDirect(null);
            setFrom('start');
            setScreen('setup');
          }}
          onQuick={() => {
            setQuickSolved(false);
            setScreen('quick');
          }}
          onLoaded={toGame}
          onContinue={() => (session ? setReturning(true) : setScreen('game'))}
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
          onPick={(mission) => pickMission(mission, 'select')}
          onWorkshop={() => openWorkshop('select')}
        />
      )}
      {screen === 'quick' && (
        <QuickHack
          solved={quickSolved}
          onSolved={() => setQuickSolved(true)}
          onMission={(mission) => pickMission(mission, 'quick')}
          onWorkshop={() => openWorkshop('quick')}
          onBack={() => setScreen('start')}
        />
      )}
      {screen === 'workshop' && (
        <section className="setup workshop">
          <div className="quick-top">
            <h1>{ui('paths.workshop')}</h1>
            <button type="button" className="btn" onClick={() => setScreen(from)}>
              {ui('common.back')}
            </button>
          </div>
          <SpielwerkstattOhneStand />
        </section>
      )}
      {screen === 'setup' && (
        <SetupScreen
          // Mission wählen mit vorhandenem Spiel: Stil und Schriftgröße bleiben, wie sie eingestellt sind.
          // Ohne Spielstand beginnt Mission 9 im Stil mit der meisten Hilfe: Hier steigen Kinder ohne Vorwissen ein.
          initial={direct?.settings ?? (from !== 'start' && state.name ? state.settings : direct?.mission.id === 'm9' ? { ...defaultSettings(), style: 'user' } : undefined)}
          keep={from !== 'start'}
          onDone={() => {
            setScreen('game');
          }}
          onBack={() => setScreen(from)}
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
            const start = { type: 'startMission' as const, mission: direct.mission.id, settings: { ...direct.settings!, ...look }, name };
            setDirect(null);
            if (direct.mission.sensitive) {
              // Heikle Mission: Der Stand entsteht nur im Arbeitsspeicher. Erst „Spielen“ ersetzt den alten. Aus dem
              // gespeicherten Stand kommt nur das Ergebnis von Mission 9 mit (`keepArcade`).
              setGate({ id: direct.mission.id, state: gameReducer(saved, { ...start, now: Date.now() }) });
              setScreen('gate');
              return;
            }
            act(start);
            setScreen('game');
          }}
        />
      )}
      {screen === 'game' && state.beat >= 0 && (
        <MissionSelectContext.Provider value={openSelect}>
          <main id="spiel" className={`game scene-${state.scene}`}>
            <NotebookFrame active={state.scene === 'desktop'}>
              {/* Beginn und Ende einer heiklen Mission setzen die Oberfläche zurück: Alle Fenster schließen. */}
              <Fragment key={epoch}>
                {state.scene === 'phone' ? <Phone /> : <Desktop />}
                <SettingsButton />
                <HintPanel />
                <Feedback />
                <Overlays />
              </Fragment>
            </NotebookFrame>
          </main>
        </MissionSelectContext.Provider>
      )}
      {/* Direkteinstieg: Hinter der Vorwarnung ist noch nichts zu sehen. */}
      {screen === 'gate' && <main className="setup" />}
      {gate && gateMission && (
        <MissionGate
          mission={gateMission}
          onPlay={() => {
            playSensitive(gate.id, gate.state);
            toGame();
          }}
          onDone={() => {
            // Direkteinstieg mit vorhandenem Spielstand: Er bleibt, wie er ist, und die Mission gilt als nie begonnen.
            if (gate.state && state.beat >= 0) return leave();
            finishSensitive(gate.id, gate.state);
            toGame();
          }}
          onBack={() => {
            setGate(null);
            if (screen === 'gate') setScreen('select');
          }}
        />
      )}
      {screen === 'start' && returning && sessionMission && (
        <ReturnDialog
          mission={sessionMission}
          onResume={() => {
            resumeSensitive();
            toGame();
          }}
          onSkip={() => {
            finishSensitive(sessionMission.id);
            toGame();
          }}
          onBack={() => setReturning(false)}
        />
      )}
      {screen === 'game' && ended && <MissionEndOverlay mission={ended} onClose={closeEnded} />}
      {help && <PersonalHelp returnFocus={help.opener} onClose={() => setHelp(null)} />}
    </div>
    </GuardContext.Provider>
  );
}

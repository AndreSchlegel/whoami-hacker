import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { useGame } from '../../engine/GameContext';
import type { ScenePicture, VideoDef } from '../../content/de/videos';
import { videoDuration } from '../../content/de/videos';
import { ui } from '../../logic/text';
import { useT } from '../useT';
import { useReducedMotion } from '../backgroundStatus';
import { useWindowActive } from '../windowActive';
import { createClock, formatTime, locate, sceneStarts } from './clock';
import { STAGE_H, STAGE_W, TerminalScene } from './TerminalScene';
import { BoardScene } from './BoardScene';

/** Bild einer Szene bei einem Fortschritt (reine Funktion, design.md D10). */
function Picture({ picture, progress }: { picture: ScenePicture; progress: number }) {
  switch (picture.kind) {
    case 'terminal':
      return <TerminalScene picture={picture} progress={progress} />;
    case 'board':
      return <BoardScene picture={picture} progress={progress} />;
    default: {
      const unknown: never = picture;
      return unknown;
    }
  }
}

/**
 * Player der Erklärvideos (explainer-videos, design.md D12):
 *
 * - Startet nie von selbst: Standbild der ersten Szene und „Abspielen“. Am Ende hält er auf dem letzten Bild an.
 * - Knöpfe in fester Reihenfolge: Zurück · Abspielen/Pause · Weiter · Wiederholen („Wiederholen“ immer am rechten Rand).
 *   Keine globalen Tastenkürzel.
 * - Pause automatisch bei verborgenem Tab, wenn das Browserfenster den Fokus verliert, wenn das Handbuch-Fenster nicht
 *   mehr vorn ist und beim Schließen (Unmount). Weiter geht es nur per Knopf.
 * - Untertitel unter der Bühne, die Bühne ist `aria-hidden`. Angesagt wird nur beim Blättern (eigener Live-Bereich).
 * - Bildfolge ohne Taktgeber bei „Effekte aus“ oder „Bewegung reduzieren“: je Szene das Endbild, Zurück/Weiter.
 * - Nichts wird gespeichert, auch nicht, ob ein Video gesehen wurde.
 */
export function Player({ video, focusPlay = false, active }: { video: VideoDef; focusPlay?: boolean; active?: boolean }) {
  const { state } = useGame();
  const t = useT();
  const windowActive = useWindowActive();
  const isActive = active ?? windowActive;
  const reduced = useReducedMotion();
  const slides = !state.settings.effects || reduced;

  const durations = video.scenes.map((s) => s.durationMs);
  const total = videoDuration(video);
  const starts = sceneStarts(durations);
  const n = video.scenes.length;

  const [clock] = useState(() => createClock(total));
  const elapsed = useSyncExternalStore(clock.subscribe, () => clock.elapsed);
  const playing = useSyncExternalStore(clock.subscribe, () => clock.playing);
  const [slide, setSlide] = useState(0);
  // Ansage beim Blättern; derselbe Text zweimal hintereinander wird mit wechselndem geschütztem Leerzeichen erneut angesagt.
  const [announced, setAnnounced] = useState({ text: '', n: 0 });
  const setAnnounce = (text: string) => setAnnounced((a) => ({ text, n: a.n + 1 }));
  const mainRef = useRef<HTMLDivElement>(null);
  /**
   * Bühne, Untertitel und Steuerung zusammen sichtbar machen (nicht bei reduzierter Bewegung). Ohne die Abschrift
   * darunter: Mit ihr ist der Player bei 1280 × 800 höher als das Handbuch-Fenster, und die Bühne bliebe oben verdeckt.
   */
  const reveal = () => {
    if (!reduced) mainRef.current?.scrollIntoView?.({ block: 'nearest' });
  };
  const playRef = useRef<HTMLButtonElement>(null);
  const nextRef = useRef<HTMLButtonElement>(null);

  // Schließen, anderer Eintrag, anderes Video: Uhr anhalten.
  useEffect(() => () => clock.dispose(), [clock]);

  // Tab verborgen oder Browserfenster gewechselt: pausieren, fortsetzen nur per Knopf.
  useEffect(() => {
    const onVisibility = () => document.hidden && clock.pause();
    const onBlur = () => clock.pause();
    document.addEventListener('visibilitychange', onVisibility);
    window.addEventListener('blur', onBlur);
    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('blur', onBlur);
    };
  }, [clock]);

  // Handbuch-Fenster nicht mehr vorn: pausieren.
  useEffect(() => {
    if (!isActive) clock.pause();
  }, [isActive, clock]);

  // Wechsel in die Bildfolge: anhalten und bei der aktuellen Szene weiterblättern (nur beim Umschalten).
  useEffect(() => {
    if (!slides) return;
    clock.pause();
    setSlide(locate(durations, clock.elapsed).index);
  }, [slides, clock]);

  // Sprung aus der Einführungskarte: Fokus auf „Abspielen“ (in der Bildfolge auf „Weiter“), gestartet wird nichts.
  // Nur beim Öffnen, darum ohne `slides` in den Abhängigkeiten.
  useEffect(() => {
    if (!focusPlay) return;
    (slides ? nextRef : playRef).current?.focus({ preventScroll: true });
    reveal();
  }, [focusPlay]);

  const { index, progress } = slides ? { index: slide, progress: 1 } : locate(durations, elapsed);
  const scene = video.scenes[index];
  const caption = (i: number) => t.def(video.scenes[i].caption);

  // Szene zum Zeitpunkt des Klicks: aus der Uhr bzw. dem Bildfolge-Stand gelesen, nicht aus dem letzten Rendern
  // (mehrere Klicks vor dem nächsten Rendern zählen so jeder einzeln).
  const slideRef = useRef(0);
  slideRef.current = slide;
  const currentIndex = () => (slides ? slideRef.current : locate(durations, clock.elapsed).index);
  const step = (delta: number) => {
    const to = Math.max(0, Math.min(n - 1, currentIndex() + delta));
    if (to === currentIndex()) return;
    goTo(to);
  };
  const goTo = (to: number) => {
    if (slides) {
      slideRef.current = to;
      setSlide(to);
    } else clock.seek(starts[to]);
    setAnnounce(caption(to));
  };
  const togglePlay = () => {
    if (playing) clock.pause();
    else {
      setAnnounce('');
      clock.play();
      reveal();
    }
  };
  const replay = () => {
    if (slides) {
      goTo(0);
      return;
    }
    setAnnounce('');
    clock.seek(0);
    clock.play();
    reveal();
  };

  const status = slides
    ? ui('video.slideStatus', { n: String(index + 1), m: String(n) })
    : ui('video.status', { n: String(index + 1), m: String(n), t: formatTime(elapsed), total: formatTime(total) });

  return (
    <div className={`video-player ${playing ? 'is-playing' : ''}`}>
      <div ref={mainRef} className="video-main" role="group" aria-label={ui('video.label', { title: video.title })}>
        <svg className="video-stage" viewBox={`0 0 ${STAGE_W} ${STAGE_H}`} aria-hidden="true" focusable="false">
          <Picture picture={scene.picture} progress={progress} />
        </svg>
        <p className="video-caption">{caption(index)}</p>
        {slides && <p className="video-mode muted">{ui(reduced ? 'video.slides.motion' : 'video.slides.effects')}</p>}
        <div className="video-controls">
          <button type="button" className="btn small" aria-disabled={index === 0} onClick={() => step(-1)}>
            {ui('common.back')}
          </button>
          {!slides && (
            <button ref={playRef} type="button" className="btn small video-play" onClick={togglePlay}>
              {ui(playing ? 'video.pause' : 'video.play')}
            </button>
          )}
          <button ref={nextRef} type="button" className="btn small" aria-disabled={index === n - 1} onClick={() => step(1)}>
            {ui('common.next')}
          </button>
          <button type="button" className="btn small video-replay" onClick={replay}>
            {ui('video.replay')}
          </button>
        </div>
        <p className="video-status muted">{status}</p>
        <p className="sr-only video-announce" aria-live="polite" aria-atomic="true">
          {announced.text && `${announced.text}${announced.n % 2 ? '\u00a0' : ''}`}
        </p>
      </div>
      <details className="video-transcript">
        <summary>{ui('video.transcript')}</summary>
        <ol>
          {video.scenes.map((s, i) => (
            <li key={s.id}>{caption(i)}</li>
          ))}
        </ol>
      </details>
    </div>
  );
}

import { useEffect, useId, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { currentMission, missionShort, storyFinished, taskText } from '../logic/orientation';
import { waitingGate } from '../logic/sensitive';
import { MissionMark } from './art/MissionMark';
import { useMissionSelect } from './missionSelectContext';
import { ui } from '../logic/text';

/**
 * Aufgabe in der Taskleiste bzw. in der Leiste unter dem Smartphone (task-display, design.md D3): Kurzform der
 * Mission und gekürzter Aufgabentext; Klick oder Enter klappt ein Feld mit Missionstitel und vollständigem Text auf.
 * Nach dem letzten Beat steht dort auch der Knopf „Mission wählen“, auf den der Text verweist (Spieletest F5).
 * Escape und ein Klick außerhalb schließen es, der Fokus kehrt auf den Knopf zurück. Ohne Animation, ohne Zähler.
 */
export function TaskButton({ onOpenFolder }: { /** Öffnet die Auftragsmappe (Desktop). */ onOpenFolder?: () => void } = {}) {
  const { state } = useGame();
  const selectMission = useMissionSelect();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const popId = useId();
  const descId = useId();
  const mission = currentMission(state);
  // Am Tor eines Auftrags mit Vorwarnung: weder Nummer noch Titel (task-display).
  const waiting = waitingGate(state) !== null;
  const short = waiting ? ui('gate.short') : missionShort(mission);
  const text = taskText(state);
  const title = waiting ? ui('gate.short') : ui(mission.title);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent | MouseEvent) => {
      if (wrap.current && !wrap.current.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [open]);

  return (
    <div
      className="task-wrap"
      ref={wrap}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) {
          e.stopPropagation();
          setOpen(false);
          btn.current?.focus();
        }
      }}
    >
      <button
        ref={btn}
        type="button"
        className="taskbar-item taskbar-tool task-btn"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        // Sichtbarer Text („M2 · …“) steht im Namen (WCAG 2.5.3, Review Kann 4); der volle Missionstitel als Beschreibung.
        aria-label={ui('task.label', { mission: short, task: text })}
        aria-describedby={descId}
        onClick={() => setOpen((o) => !o)}
      >
        <span id={descId} className="sr-only">
          {title}
        </span>
        <span className="task-icon" aria-hidden="true">
          ◎
        </span>
        <span className="task-short">{short}</span>
        <span className="task-text" aria-hidden="true">
          · {text}
        </span>
        <span className="task-caret" aria-hidden="true">
          {open ? '▾' : '▴'}
        </span>
      </button>
      {open && (
        <div id={popId} className="task-pop" role="region" aria-label={ui('task.bar')}>
          <div className="task-pop-title">
            {!waiting && <MissionMark mission={mission.id} size={32} />}
            <strong>{title}</strong>
          </div>
          <p>{text}</p>
          {waiting && onOpenFolder && (
            <button
              type="button"
              className="btn small primary"
              onClick={() => {
                setOpen(false);
                btn.current?.focus();
                onOpenFolder();
              }}
            >
              {ui('folder.show')}
            </button>
          )}
          {selectMission && storyFinished(state) && (
            <button type="button" className="btn small primary" onClick={selectMission}>
              {ui('select.title')}
            </button>
          )}
        </div>
      )}
    </div>
  );
}

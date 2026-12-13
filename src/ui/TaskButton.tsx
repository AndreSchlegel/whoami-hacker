import { useEffect, useId, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { currentMission, missionShort, taskText } from '../logic/orientation';
import { ui } from '../logic/text';

/**
 * Aufgabe in der Taskleiste bzw. in der Leiste unter dem Smartphone (task-display, design.md D3): Kurzform der
 * Mission und gekürzter Aufgabentext; Klick oder Enter klappt ein Feld mit Missionstitel und vollständigem Text auf.
 * Escape und ein Klick außerhalb schließen es, der Fokus kehrt auf den Knopf zurück. Ohne Animation, ohne Zähler.
 */
export function TaskButton() {
  const { state } = useGame();
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  const btn = useRef<HTMLButtonElement>(null);
  const popId = useId();
  const mission = currentMission(state);
  const short = missionShort(mission);
  const text = taskText(state);
  const title = ui(mission.title);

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
        className="taskbar-item taskbar-status task-btn"
        aria-expanded={open}
        aria-controls={open ? popId : undefined}
        aria-label={ui('task.label', { mission: title, task: text })}
        onClick={() => setOpen((o) => !o)}
      >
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
          <strong>{title}</strong>
          <p>{text}</p>
        </div>
      )}
    </div>
  );
}

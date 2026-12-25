import { useEffect, useId, useState, type ReactNode } from 'react';
import { ui } from '../logic/text';

/**
 * Aufklappbare Gruppe je Mission (clue-board D18, chat-presentation D19) nach dem Accordion-Muster der WAI-ARIA APG:
 * echte Überschrift `<h3>`/`<h4>` mit einem Knopf darin (`aria-expanded`, `aria-controls`), Inhalt mit `hidden`.
 * Review S5: Eine Überschrift im `<summary>` lesen VoiceOver und Teile von JAWS nicht als Überschrift (Kinder des
 * Disclosure-Knopfs sind präsentational); so bleibt die Überschriften-Navigation verlässlich, Enter/Leertaste kommen
 * vom nativen Knopf. Überschrift „Mission 2 (4)“, mit Neuem „Mission 2 (4) · Neu“. Der Zuklapp-Zustand lebt nur
 * hier, er wird nicht gespeichert: Beim Öffnen der App gilt wieder `defaultOpen`.
 */
export function MissionGroup({
  title,
  count,
  isNew = false,
  defaultOpen,
  onToggle,
  className = '',
  level = 3,
  openSignal = 0,
  children,
}: {
  title: string;
  count?: number;
  isNew?: boolean;
  defaultOpen: boolean;
  onToggle?: (open: boolean) => void;
  className?: string;
  /** Überschriftenebene: 3 im Chat (D19), 4 auf der Pinnwand unter „Hinweise“. */
  level?: 3 | 4;
  /** Steigt der Wert, klappt die Gruppe auf (neue Antwort in einem zugeklappten Abschnitt). */
  openSignal?: number;
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  useEffect(() => {
    if (openSignal > 0) setOpen(true);
  }, [openSignal]);
  const id = useId();
  const H = level === 3 ? 'h3' : 'h4';
  return (
    <section className={`mission-group ${className}`} data-open={open || undefined}>
      <H className="mission-group-title">
        <button
          type="button"
          className="mission-group-toggle"
          aria-expanded={open}
          aria-controls={id}
          onClick={() => {
            setOpen(!open);
            onToggle?.(!open);
          }}
        >
          {title}
          {count !== undefined && ` (${count})`}
          {isNew && (
            <>
              {' · '}
              <span className="badge">{ui('common.newBig')}</span>
            </>
          )}
        </button>
      </H>
      <div id={id} className="mission-group-body" hidden={!open}>
        {children}
      </div>
    </section>
  );
}

/** Kurztitel einer Mission ohne Untertitel: „Mission 2“ aus „Mission 2: Unter der Oberfläche“. */
export function missionGroupTitle(missionTitle: string): string {
  return missionTitle.split(':')[0].trim();
}

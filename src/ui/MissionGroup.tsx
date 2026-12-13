import { useState, type ReactNode } from 'react';
import { ui } from '../logic/text';

/**
 * Aufklappbare Gruppe je Mission (clue-board D18, chat-presentation D19): natives `<details>`/`<summary>`, damit
 * Tastatur (Enter/Leertaste) und der Zustand für Screenreader ohne eigene Logik funktionieren. Überschrift
 * „Mission 2 (4)“, mit Neuem „Mission 2 (4) · Neu“. Der Zuklapp-Zustand lebt nur hier, er wird nicht gespeichert:
 * Beim Öffnen der App gilt wieder `defaultOpen`.
 */
export function MissionGroup({
  title,
  count,
  isNew = false,
  defaultOpen,
  onToggle,
  className = '',
  level = 3,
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
  children: ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const H = level === 3 ? 'h3' : 'h4';
  return (
    <details
      className={`mission-group ${className}`}
      open={open}
      onToggle={(e) => {
        const now = e.currentTarget.open;
        setOpen(now);
        onToggle?.(now);
      }}
    >
      <summary>
        <H className="mission-group-title">
          {title}
          {count !== undefined && ` (${count})`}
          {isNew && (
            <>
              {' · '}
              <span className="badge">{ui('common.newBig')}</span>
            </>
          )}
        </H>
      </summary>
      {children}
    </details>
  );
}

/** Kurztitel einer Mission ohne Untertitel: „Mission 2“ aus „Mission 2: Unter der Oberfläche“. */
export function missionGroupTitle(missionTitle: string): string {
  return missionTitle.split(':')[0].trim();
}

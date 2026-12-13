import { useId, useRef, type ReactNode } from 'react';

/**
 * Reiterleiste mit Roving-Tabindex (Muster aus `Handbook.tsx`): Nur der aktive Reiter ist per Tab erreichbar,
 * Pfeiltasten, Pos1 und Ende wechseln und setzen den Fokus. Das Panel bekommt `aria-labelledby`.
 */
export function Tabs<T extends string>({
  tabs,
  active,
  onSelect,
  label,
  tabLabel,
  tabBadge,
  tabIcon,
  children,
  className = '',
}: {
  tabs: readonly T[];
  active: T;
  onSelect: (t: T) => void;
  label: string;
  tabLabel: (t: T) => string;
  /** Zusatz am Reiter, z. B. „Neu“ (Teil des zugänglichen Namens). */
  tabBadge?: (t: T) => ReactNode;
  /** Dekoratives Symbol vor dem Namen (`aria-hidden`, add-neon-optik D2). */
  tabIcon?: (t: T) => ReactNode;
  children: ReactNode;
  className?: string;
}) {
  const baseId = useId();
  const refs = useRef(new Map<T, HTMLButtonElement>());
  const select = (t: T, focus: boolean) => {
    onSelect(t);
    if (focus) refs.current.get(t)?.focus();
  };
  const current = tabs.includes(active) ? active : tabs[0];
  return (
    <div className={className}>
      <div
        role="tablist"
        aria-label={label}
        className="tabs"
        onKeyDown={(e) => {
          const i = tabs.indexOf(current);
          const next =
            e.key === 'ArrowRight' ? tabs[(i + 1) % tabs.length]
            : e.key === 'ArrowLeft' ? tabs[(i + tabs.length - 1) % tabs.length]
            : e.key === 'Home' ? tabs[0]
            : e.key === 'End' ? tabs[tabs.length - 1]
            : undefined;
          if (next !== undefined) {
            e.preventDefault();
            select(next, true);
          }
        }}
      >
        {tabs.map((t) => (
          <button
            key={t}
            ref={(el) => {
              if (el) refs.current.set(t, el);
              else refs.current.delete(t);
            }}
            type="button"
            role="tab"
            id={`${baseId}-${t}`}
            aria-selected={current === t}
            aria-controls={`${baseId}-${t}-panel`}
            tabIndex={current === t ? 0 : -1}
            className={`tab ${current === t ? 'active' : ''}`}
            onClick={() => select(t, false)}
          >
            {tabIcon?.(t)}
            {tabLabel(t)}
            {tabBadge?.(t)}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${baseId}-${current}-panel`} aria-labelledby={`${baseId}-${current}`} className="tab-panel">
        {children}
      </div>
    </div>
  );
}

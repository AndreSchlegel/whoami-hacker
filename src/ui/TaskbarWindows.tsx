import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import type { AppId } from '../engine/types';
import { ui } from '../logic/text';
import { AppIcon } from './AppIcon';
import { fitTaskbar, type TaskbarFit } from './taskbarFit';

const px = (v: string | undefined) => {
  const n = parseFloat(v ?? '');
  return Number.isFinite(n) ? n : 0;
};

/**
 * Fensterknöpfe der Taskleiste (Review S4, Browser-Befund B1). Eine Zeile ohne Scrollbalken: Bei Platzmangel nur das
 * Symbol (Name als `aria-label`/`title`), reicht das nicht, ein Knopf „+N“ mit einer Liste der übrigen Fenster.
 * Gemessen wird an unsichtbaren Kopien der Knöpfe, damit die Entscheidung nicht vom eigenen Ergebnis abhängt.
 */
export function TaskbarWindows({
  apps,
  topApp,
  label,
  onActivate,
}: {
  apps: readonly AppId[];
  topApp: AppId | undefined;
  label: (app: AppId) => string;
  onActivate: (app: AppId) => void;
}) {
  const navRef = useRef<HTMLElement>(null);
  const measureRef = useRef<HTMLSpanElement>(null);
  const moreRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLUListElement>(null);
  const menuId = useId();
  const [fit, setFit] = useState<TaskbarFit>({ compact: false, visible: apps.map((_, i) => i), overflow: [] });
  const [menuOpen, setMenuOpen] = useState(false);
  const [width, setWidth] = useState(0);
  const key = apps.join(',');
  const activeIndex = topApp ? apps.indexOf(topApp) : -1;

  // Breite der Taskleiste beobachten (Fenstergröße, Schriftgröße).
  useEffect(() => {
    const footer = navRef.current?.parentElement;
    if (!footer || typeof ResizeObserver === 'undefined') return;
    const ro = new ResizeObserver(() => setWidth(footer.clientWidth));
    ro.observe(footer);
    return () => ro.disconnect();
  }, []);

  useLayoutEffect(() => {
    const nav = navRef.current;
    const footer = nav?.parentElement;
    const measure = measureRef.current;
    if (!nav || !footer || !measure) return;
    const fs = getComputedStyle(footer);
    const ns = getComputedStyle(nav);
    let others = 0;
    for (const zone of Array.from(footer.children) as HTMLElement[]) {
      if (zone === nav || !zone.classList.contains('taskbar-zone')) continue;
      // Die Aufgabe ist zuerst kürzbar (Ellipse, Regel 6.5): Sie zählt nur mit ihrer Mindestbreite.
      others += zone.classList.contains('taskbar-task') ? px(getComputedStyle(zone).minWidth) : zone.offsetWidth;
    }
    const available = footer.clientWidth - px(fs.paddingLeft) - px(fs.paddingRight) - others - px(ns.paddingLeft) - px(ns.paddingRight);
    const items = Array.from(measure.children) as HTMLElement[];
    const full = items.slice(0, apps.length).map((el) => el.offsetWidth);
    const next = fitTaskbar({
      available: footer.clientWidth > 0 ? available : 0,
      fullWidths: full,
      iconWidth: items[apps.length]?.offsetWidth ?? 0,
      moreWidth: items[apps.length + 1]?.offsetWidth ?? 0,
      gap: px(ns.columnGap),
      activeIndex,
    });
    setFit((old) => (JSON.stringify(old) === JSON.stringify(next) ? old : next));
    // `key` statt `apps`: neue Fenster, gleiche Reihenfolge → gleiche Messung.
  }, [key, activeIndex, width]);

  const overflow = fit.overflow.filter((i) => i < apps.length).map((i) => apps[i]);
  const visible = fit.visible.filter((i) => i < apps.length).map((i) => apps[i]);
  // Ohne Überlauf gibt es keine Liste mehr.
  useEffect(() => {
    if (overflow.length === 0) setMenuOpen(false);
  }, [overflow.length]);

  // Liste: Klick daneben schließt; beim Öffnen Fokus auf den ersten Eintrag.
  useEffect(() => {
    if (!menuOpen) return;
    menuRef.current?.querySelector<HTMLButtonElement>('button')?.focus();
    const onDown = (e: MouseEvent) => {
      const t = e.target as Node;
      if (!menuRef.current?.contains(t) && !moreRef.current?.contains(t)) setMenuOpen(false);
    };
    document.addEventListener('mousedown', onDown);
    return () => document.removeEventListener('mousedown', onDown);
  }, [menuOpen]);

  const closeMenu = () => {
    setMenuOpen(false);
    moreRef.current?.focus();
  };

  const winButton = (app: AppId) => (
    <button
      key={app}
      type="button"
      className="taskbar-item taskbar-win"
      aria-current={app === topApp ? 'true' : undefined}
      aria-label={label(app)}
      title={label(app)}
      onClick={() => onActivate(app)}
    >
      <AppIcon app={app} />
      <span className="taskbar-win-label">{label(app)}</span>
    </button>
  );

  return (
    <nav ref={navRef} className={`taskbar-zone taskbar-windows ${fit.compact ? 'compact' : ''}`} aria-label={ui('desktop.windows')}>
      {visible.map(winButton)}
      {overflow.length > 0 && (
        <button
          ref={moreRef}
          type="button"
          className="taskbar-item taskbar-win taskbar-more"
          aria-haspopup="true"
          aria-expanded={menuOpen}
          aria-controls={menuOpen ? menuId : undefined}
          aria-label={ui('desktop.moreWindows', { n: String(overflow.length) })}
          title={ui('desktop.moreWindows', { n: String(overflow.length) })}
          onClick={() => setMenuOpen((o) => !o)}
        >
          +{overflow.length}
        </button>
      )}
      {menuOpen && overflow.length > 0 && (
        <ul
          ref={menuRef}
          id={menuId}
          className="taskbar-menu"
          aria-label={ui('desktop.moreWindowsList')}
          onKeyDown={(e) => {
            if (e.key === 'Escape') {
              e.preventDefault();
              e.stopPropagation();
              closeMenu();
            } else if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
              e.preventDefault();
              const items = Array.from(menuRef.current?.querySelectorAll<HTMLButtonElement>('button') ?? []);
              const i = items.indexOf(document.activeElement as HTMLButtonElement);
              items[(i + (e.key === 'ArrowDown' ? 1 : items.length - 1)) % items.length]?.focus();
            }
          }}
        >
          {overflow.map((app) => (
            <li key={app}>
              <button
                type="button"
                className="taskbar-menu-item"
                aria-label={label(app)}
                onClick={() => {
                  setMenuOpen(false);
                  onActivate(app);
                }}
              >
                <AppIcon app={app} /> {label(app)}
              </button>
            </li>
          ))}
        </ul>
      )}
      {/* Unsichtbare Kopien zum Messen: alle Knöpfe mit Namen, ein Symbol-Knopf, ein „+N“. Nicht bedienbar. */}
      <span ref={measureRef} className="taskbar-measure" aria-hidden="true">
        {apps.map((app) => (
          <span key={app} className="taskbar-item taskbar-win">
            <AppIcon app={app} />
            <span className="taskbar-win-label">{label(app)}</span>
          </span>
        ))}
        <span className="taskbar-item taskbar-win taskbar-icon-only">
          <AppIcon app={apps[0] ?? 'mail'} />
        </span>
        <span className="taskbar-item taskbar-win taskbar-more">+{apps.length}</span>
      </span>
    </nav>
  );
}

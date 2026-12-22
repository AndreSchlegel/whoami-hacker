import { useEffect, useId, useRef, useState, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { focusableIn } from './focus';
import { GuardButtons } from './GuardButtons';
import { useGuard } from './guardContext';
import { ui } from '../logic/text';

/** Offene Dialoge, unterster zuerst. Nur der oberste ist bedienbar, alle darunter und `#root` sind inert. */
const stack: HTMLElement[] = [];
function updateInert() {
  document.getElementById('root')?.toggleAttribute('inert', stack.length > 0);
  stack.forEach((el, i) => el.toggleAttribute('inert', i < stack.length - 1));
}

/**
 * Dialog mit Fokusfalle: Der Hintergrund (`#root`) ist `inert`, Tab bleibt im Dialog,
 * Escape schließt (wenn `onClose` gesetzt ist) und der Fokus kehrt beim Schließen zurück.
 * Startfokus: Element mit `data-autofocus`, sonst das erste Feld/der erste Knopf.
 */
export function Modal({
  title,
  children,
  onClose,
  className = '',
  returnFocus,
  focusTitle = false,
  inHelp = false,
}: {
  title: string;
  children: ReactNode;
  onClose?: () => void;
  className?: string;
  /** Auslöser, an den der Fokus beim Schließen zurückgeht; Vorrang vor dem beim Öffnen fokussierten Element (Safari fokussiert angeklickte Knöpfe nicht). */
  returnFocus?: HTMLElement | null;
  /** Startfokus auf der Überschrift: für Fenster zum Lesen und für Entscheidungen ohne bevorzugten Knopf. */
  focusTitle?: boolean;
  /** Das Hilfe-Panel selbst: ohne seinen eigenen Knopf. */
  inHelp?: boolean;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();
  const guard = useGuard();
  // Auslöser schon beim ersten Rendern merken: Inhalte können im eigenen Effekt den Fokus setzen (Sprung im Lexikon).
  const [opener] = useState(() => returnFocus ?? (document.activeElement instanceof HTMLElement && document.activeElement !== document.body ? document.activeElement : null));

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const previous = opener;
    const backdrop = el.parentElement as HTMLElement;
    stack.push(backdrop);
    updateInert();
    const start = el.querySelector<HTMLElement>('[data-autofocus]') ?? focusableIn(el)[0] ?? el;
    if (!el.contains(document.activeElement)) start.focus();
    return () => {
      stack.splice(stack.indexOf(backdrop), 1);
      updateInert();
      if (previous?.isConnected && !previous.closest('[inert]')) previous.focus();
      else if (stack.length === 0) {
        // Auslöser ist verschwunden: Fokus an den Anfang der aktuellen Szene (nicht auf body).
        const scene = document.querySelector<HTMLElement>('#root .start, #root .setup, #root .game');
        if (scene) {
          const had = scene.hasAttribute('tabindex');
          if (!had) scene.setAttribute('tabindex', '-1');
          scene.focus({ preventScroll: true });
          if (!had) scene.addEventListener('blur', () => scene.removeAttribute('tabindex'), { once: true });
        }
      }
    };
  }, []);

  return createPortal(
    <div className="modal-backdrop">
      <div
        ref={ref}
        className={`modal ${className}`}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        onKeyDown={(e) => {
          if (e.key === 'Escape' && onClose) {
            e.preventDefault();
            e.stopPropagation();
            onClose();
          } else if (e.key === 'Tab' && ref.current) {
            const items = focusableIn(ref.current);
            if (items.length === 0) {
              e.preventDefault();
              return;
            }
            const first = items[0];
            const last = items[items.length - 1];
            const active = document.activeElement;
            if (e.shiftKey && (active === first || !items.includes(active as HTMLElement))) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && active === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <h2 id={titleId} tabIndex={focusTitle ? -1 : undefined} data-autofocus={focusTitle ? '' : undefined}>
          {title}
        </h2>
        {children}
        {guard && (guard.pause || (guard.openHelp && !inHelp)) && (
          // Der Hintergrund ist inert, auch die Taskleiste: Die Schutzknöpfe stehen deshalb auch hier.
          <div className="modal-guard" role="group" aria-label={ui('guard.tools')}>
            <GuardButtons className="btn small" help={!inHelp} />
          </div>
        )}
      </div>
    </div>,
    document.body,
  );
}

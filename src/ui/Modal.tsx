import { useEffect, useId, useRef, type ReactNode } from 'react';
import { createPortal } from 'react-dom';
import { focusableIn } from './focus';

let openModals = 0;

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
}: {
  title: string;
  children: ReactNode;
  onClose?: () => void;
  className?: string;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const titleId = useId();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    const previous = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    const root = document.getElementById('root');
    openModals += 1;
    root?.setAttribute('inert', '');
    const start = el.querySelector<HTMLElement>('[data-autofocus]') ?? focusableIn(el)[0] ?? el;
    start.focus();
    return () => {
      openModals -= 1;
      if (openModals === 0) root?.removeAttribute('inert');
      if (previous?.isConnected) previous.focus();
      else if (openModals === 0) {
        // Auslöser ist verschwunden: Fokus auf die Hauptüberschrift der Szene legen (nicht auf body).
        const home = document.querySelector<HTMLElement>('#root main, #root section, #root');
        if (home) {
          if (!home.hasAttribute('tabindex')) home.setAttribute('tabindex', '-1');
          home.focus({ preventScroll: true });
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
            if (e.shiftKey && (active === first || active === ref.current)) {
              e.preventDefault();
              last.focus();
            } else if (!e.shiftKey && active === last) {
              e.preventDefault();
              first.focus();
            }
          }
        }}
      >
        <h2 id={titleId}>{title}</h2>
        {children}
      </div>
    </div>,
    document.body,
  );
}

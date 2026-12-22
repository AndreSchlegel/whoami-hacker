import { useEffect, type RefObject } from 'react';

export const FOCUSABLE =
  'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';

export function focusableIn(el: HTMLElement): HTMLElement[] {
  return Array.from(el.querySelectorAll<HTMLElement>(FOCUSABLE)).filter((n) => n.getAttribute('tabindex') !== '-1' && !n.closest('[inert],[hidden]'));
}

/**
 * Hält den Fokus in `ref`: Verschwindet das fokussierte Element (z. B. ein Knopf, der nach dem Klick
 * ersetzt wird), landet der Fokus auf dem Container statt auf `body`. Von dort geht Tab zum ersten Element.
 */
export function useFocusRescue(ref: RefObject<HTMLElement | null>) {
  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    let had = false;
    let last: HTMLElement | null = null;
    const onIn = (e: FocusEvent) => {
      had = true;
      last = e.target as HTMLElement;
    };
    const onOut = (e: FocusEvent) => {
      if (e.relatedTarget instanceof Node && !el.contains(e.relatedTarget)) had = false;
    };
    const onPointer = (e: Event) => {
      if (!el.contains(e.target as Node)) had = false;
    };
    el.addEventListener('focusin', onIn);
    el.addEventListener('focusout', onOut);
    document.addEventListener('pointerdown', onPointer);
    const mo = new MutationObserver(() => {
      const a = document.activeElement;
      // Nur eingreifen, wenn das zuletzt fokussierte Element wirklich entfernt oder deaktiviert wurde.
      const gone = !!last && (!last.isConnected || (last instanceof HTMLButtonElement && last.disabled));
      if (had && gone && (a === document.body || a === null || (a instanceof HTMLButtonElement && a.disabled))) {
        // Nach dem Browser-Update prüfen, ob der Fokus wirklich verloren ist.
        queueMicrotask(() => {
          const b = document.activeElement;
          if (el.isConnected && (b === document.body || (b instanceof HTMLButtonElement && b.disabled))) el.focus({ preventScroll: true });
        });
      }
    });
    mo.observe(el, { childList: true, subtree: true, attributes: true, attributeFilter: ['disabled'] });
    return () => {
      el.removeEventListener('focusin', onIn);
      el.removeEventListener('focusout', onOut);
      document.removeEventListener('pointerdown', onPointer);
      mo.disconnect();
    };
  }, [ref]);
}

/**
 * Fokus per Programm, ohne den Hervorhebungs-Puls zu beenden (attention-highlight): `focusVisible: false`, wo der
 * Browser es kennt; sonst hält die Klasse `attn-keep` den Puls auch unter `:focus-visible`. Die erste echte Eingabe
 * (Taste, Zeiger) oder das Verlassen des Elements entfernt sie wieder.
 */
export function focusWithPulse(el: HTMLElement): void {
  el.classList.add('attn-keep');
  const release = () => {
    el.classList.remove('attn-keep');
    document.removeEventListener('keydown', release, true);
    document.removeEventListener('pointerdown', release, true);
    el.removeEventListener('blur', release);
  };
  document.addEventListener('keydown', release, true);
  document.addEventListener('pointerdown', release, true);
  el.focus({ preventScroll: true, focusVisible: false } as FocusOptions);
  el.addEventListener('blur', release);
}

import { useEffect, useState, type CSSProperties } from 'react';
import { useGame } from '../engine/GameContext';
import { useT } from './useT';
import { ui } from '../logic/text';

/** Zu welchem Element ein Bedienungs-Tipp gehört (S-4/S-7): Es bekommt den Hervorhebungsrahmen (`attn`), der Tipp sitzt darunter. */
const TIP_TARGETS: Record<string, string> = {
  'tip.phone': '.notification',
  'tip.desktop': '[data-app-icon="mail"]',
};

/** Kurze Rückmeldungen (Toast) und Einblendungen (Tipps zur Bedienung). */
export function Feedback() {
  const { state, act } = useGame();
  const t = useT();
  const [anchor, setAnchor] = useState<CSSProperties | null>(null);
  const tip = state.tip && !state.overlay ? state.tip : null;

  useEffect(() => {
    if (!state.toast) return;
    const id = setTimeout(() => act({ type: 'toast', text: null }), 2800);
    return () => clearTimeout(id);
  }, [state.toast, act]);

  // Tipp am Ziel verankern: Ring am Zielelement, Tipp-Karte direkt darunter (ohne Ziel bleibt die Standardposition).
  useEffect(() => {
    const sel = tip ? TIP_TARGETS[tip] : undefined;
    if (!sel) {
      setAnchor(null);
      return;
    }
    // Das Ziel bekommt `tip-target` und `attn` (ein gemeinsamer Rahmen, nie zwei). Entfernt wird nur, was hier
    // ergänzt wurde: Ist das Element ohnehin neu (React setzt `attn`), bleibt sein Rahmen nach dem Tipp stehen.
    let ring: Element | null = null;
    let addedAttn = false;
    const release = () => {
      ring?.classList.remove('tip-target');
      if (addedAttn) ring?.classList.remove('attn');
      addedAttn = false;
    };
    const place = () => {
      const el = document.querySelector(sel);
      if (el !== ring) {
        release();
        ring = el;
      }
      // React schreibt `className` bei jeder Änderung neu; dann fehlen die Klassen wieder.
      if (el && !el.classList.contains('tip-target')) {
        el.classList.add('tip-target');
        if (!el.classList.contains('attn')) {
          el.classList.add('attn');
          addedAttn = true;
        }
      }
      if (!el) return setAnchor(null);
      const r = el.getBoundingClientRect();
      const left = Math.max(8, Math.min(r.left, window.innerWidth - 20 * 16));
      setAnchor((old) => (old && old.top === r.bottom + 10 && old.left === left ? old : { top: r.bottom + 10, left, transform: 'none' }));
    };
    place();
    const id = setInterval(place, 400);
    window.addEventListener('resize', place);
    return () => {
      clearInterval(id);
      window.removeEventListener('resize', place);
      release();
    };
  }, [tip]);

  return (
    <>
      <div role="status">
        {tip && (
          <div className={`tip ${anchor ? 'anchored' : ''}`} style={anchor ?? undefined}>
            <span>💡 {t(tip)}</span>
            <button className="btn small" onClick={() => act({ type: 'dismissTip' })}>
              {ui('common.ok')}
            </button>
          </div>
        )}
      </div>
      <div className="toast-area" aria-live="polite">
        {state.toast && <div className="toast">✔ {t(state.toast)}</div>}
      </div>
    </>
  );
}

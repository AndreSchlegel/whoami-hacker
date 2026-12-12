import { useEffect } from 'react';
import { useGame } from '../engine/GameContext';
import { useT } from './useT';

/** Kurze Rückmeldungen (Toast) und Einblendungen (Tipps zur Bedienung). */
export function Feedback() {
  const { state, act } = useGame();
  const t = useT();

  useEffect(() => {
    if (!state.toast) return;
    const id = setTimeout(() => act({ type: 'toast', text: null }), 2800);
    return () => clearTimeout(id);
  }, [state.toast, act]);

  return (
    <>
      <div role="status">
        {state.tip && !state.overlay && (
          <div className="tip">
            <span>💡 {t(state.tip)}</span>
            <button className="btn small" onClick={() => act({ type: 'dismissTip' })}>
              OK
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

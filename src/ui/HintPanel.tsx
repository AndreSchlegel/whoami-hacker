import { useEffect, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { HINTS } from '../content/de/texts';
import { MAX_HINT_LEVEL, shouldOfferHint, shouldSuggestStyle } from '../logic/hints';
import { useT } from './useT';

/** Hilfe-Knopf und gestaffelte Hinweise; Nyx bietet je nach Spielstil von sich aus Hilfe an. */
export function HintPanel() {
  const { state, act } = useGame();
  const t = useT();
  const [open, setOpen] = useState(false);
  const helpBtn = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [offer, setOffer] = useState<'hint' | 'style' | null>(null);
  const puzzle = state.puzzle;
  const style = state.settings.style;
  const speaker = state.name && state.flags.includes('name.chosen') ? 'Nyx' : t('hint.title');

  // Proaktive Angebote prüfen (jede Sekunde, solange ein Rätsel aktiv ist).
  useEffect(() => {
    if (!puzzle || state.overlay) return;
    const check = () => {
      if (shouldSuggestStyle(style, puzzle)) {
        act({ type: 'styleSuggested' });
        setOffer('style');
      } else if (shouldOfferHint(style, puzzle, Date.now())) {
        act({ type: 'hintOffered' });
        setOffer('hint');
      }
    };
    check();
    const id = setInterval(check, 1000);
    return () => clearInterval(id);
  }, [puzzle, style, act, state.overlay]);

  useEffect(() => {
    setOpen(false);
    setOffer(null);
  }, [puzzle?.id]);

  // Verschwindet der „Nächster Tipp“-Knopf, bleibt der Fokus im Panel.
  const level = puzzle?.level;
  useEffect(() => {
    if (panelRef.current && document.activeElement === document.body) panelRef.current.focus();
  }, [level]);

  if (!puzzle || state.overlay) return null;
  const hints = HINTS[puzzle.id] ?? [];
  const shown = hints.slice(0, puzzle.level);

  return (
    <aside
      className="hint-area"
      aria-label="Hilfe"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (open || offer)) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
          setOffer(null);
          helpBtn.current?.focus();
        }
      }}
    >
      <div role="status">
      {offer && !open && (
        <div className="hint-offer bubble them">
          <strong>{speaker}:</strong> {offer === 'hint' ? t('hint.offer') : t('hint.style.offer')}
          <div className="row">
            <button
              className="btn small primary"
              onClick={() => {
                if (offer === 'hint') {
                  act({ type: 'hintRequest' });
                  setOpen(true);
                } else act({ type: 'setSettings', settings: { style: 'admin' } });
                setOffer(null);
              }}
            >
              {offer === 'hint' ? t('hint.offer.yes') : t('hint.style.yes')}
            </button>
            <button className="btn small" onClick={() => setOffer(null)}>
              {offer === 'hint' ? t('hint.offer.no') : t('hint.style.no')}
            </button>
          </div>
        </div>
      )}
      </div>
      {open && (
        <div className="hint-panel" role="dialog" aria-label="Tipps" ref={panelRef} tabIndex={-1}>
          <header className="row spread">
            <strong>{speaker} hilft</strong>
            <button className="window-close" aria-label="Tipps schließen"
              onClick={() => {
                setOpen(false);
                helpBtn.current?.focus();
              }}
            >
              ✕
            </button>
          </header>
          {shown.length === 0 && <p className="muted">Noch keine Tipps angesehen.</p>}
          <ol>
            {shown.map((h, i) => (
              <li key={i} className={i === MAX_HINT_LEVEL - 1 ? 'solution' : ''}>
                {i === MAX_HINT_LEVEL - 1 && <strong>Lösung: </strong>}
                {t(h)}
              </li>
            ))}
          </ol>
          {puzzle.level < MAX_HINT_LEVEL && (
            <button className="btn small" onClick={() => act({ type: 'hintRequest' })}>
              {puzzle.level === MAX_HINT_LEVEL - 1 ? 'Lösung zeigen' : puzzle.level === 0 ? 'Tipp zeigen' : 'Nächster Tipp'}
            </button>
          )}
        </div>
      )}
      <button
        ref={helpBtn}
        className="btn hint-btn"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o);
          setOffer(null);
        }}
      >
        💡 Hilfe
      </button>
    </aside>
  );
}

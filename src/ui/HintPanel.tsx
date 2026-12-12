import { useEffect, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { HINTS } from '../content/de/texts';
import { MAX_HINT_LEVEL, shouldOfferHint, shouldSuggestStyle, STYLE_SUGGESTION_TARGET } from '../logic/hints';
import { useT } from './useT';
import { PROFILES } from '../content/de/world';
import { ui } from '../logic/text';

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
  const speaker = state.name && state.flags.includes('name.chosen') ? PROFILES.nyx.name : t('hint.title');

  // Zuerst zurücksetzen, dann prüfen: Ein Angebot beim Laden darf nicht gleich wieder gelöscht werden.
  useEffect(() => {
    setOpen(false);
    setOffer(null);
  }, [puzzle?.id]);

  // Proaktive Angebote prüfen (jede Sekunde, solange ein Rätsel aktiv ist).
  useEffect(() => {
    if (!puzzle || state.overlay) return;
    const check = () => {
      if (shouldSuggestStyle(style, puzzle, state.flags)) {
        act({ type: 'styleSuggested' });
        setOffer('style');
      } else if (shouldOfferHint(style, puzzle, Date.now())) {
        act({ type: 'hintOffered' });
        // Ein Stilwechsel-Angebot wird nicht von einem Hilfe-Angebot überschrieben.
        setOffer((o) => (o === 'style' ? o : 'hint'));
      }
    };
    check();
    const id = setInterval(check, 1000);
    return () => clearInterval(id);
  }, [puzzle, style, act, state.overlay, state.flags]);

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
      aria-label={ui('hint.area')}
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
          <strong>{speaker}:</strong> {offer === 'hint' ? t('hint.offer') : style === 'admin' ? t('hint.style.offer.admin') : t('hint.style.offer')}
          <div className="row">
            <button
              className="btn small primary"
              onClick={() => {
                if (offer === 'hint') {
                  act({ type: 'hintRequest' });
                  setOpen(true);
                } else act({ type: 'setSettings', settings: { style: STYLE_SUGGESTION_TARGET[style] ?? style } });
                setOffer(null);
              }}
            >
              {offer === 'hint' ? t('hint.offer.yes') : style === 'admin' ? t('hint.style.yes.admin') : t('hint.style.yes')}
            </button>
            <button className="btn small" onClick={() => setOffer(null)}>
              {offer === 'hint' ? t('hint.offer.no') : t('hint.style.no')}
            </button>
          </div>
        </div>
      )}
      </div>
      {open && (
        <div className="hint-panel" role="dialog" aria-label={ui('hint.dialog')} ref={panelRef} tabIndex={-1}>
          <header className="row spread">
            <strong>{ui('hint.helps', { speaker })}</strong>
            <button className="window-close" aria-label={ui('hint.closeAria')}
              onClick={() => {
                setOpen(false);
                helpBtn.current?.focus();
              }}
            >
              ✕
            </button>
          </header>
          {shown.length === 0 && <p className="muted">{ui('hint.none')}</p>}
          <ol>
            {shown.map((h, i) => (
              <li key={i} className={i === MAX_HINT_LEVEL - 1 ? 'solution' : ''}>
                {i === MAX_HINT_LEVEL - 1 && <strong>{ui('hint.solution')}</strong>}
                {t.def(h)}
              </li>
            ))}
          </ol>
          {puzzle.level < MAX_HINT_LEVEL && (
            <button className="btn small" onClick={() => act({ type: 'hintRequest' })}>
              {puzzle.level === MAX_HINT_LEVEL - 1 ? ui('hint.btn.solution') : puzzle.level === 0 ? ui('hint.btn.first') : ui('hint.btn.next')}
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
        {ui('hint.button')}
      </button>
    </aside>
  );
}

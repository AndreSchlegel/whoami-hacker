import { useEffect, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { HINTS, HINT_CHIPS, HINT_MAP_DEVICE, HINT_OPEN_MANAGER, HINT_SHOW_MAIL, NO_HINT_PUZZLES } from '../content/de/texts';
import { requestOpenApp, showKisteInbox, showOnMap, suggestTerminalIfOpened } from './bridge';
import { MAX_HINT_LEVEL, shouldOfferHint, shouldSuggestStyle, STYLE_SUGGESTION_TARGET } from '../logic/hints';
import { useT } from './useT';
import { PROFILES } from '../content/de/world';
import { UiIcon } from './AppIcon';
import { ui } from '../logic/text';
import { createPortal } from 'react-dom';
import { useSlot } from './useSlot';
import { taskText } from '../logic/orientation';

/** Hilfe-Knopf und gestaffelte Hinweise; Nyx bietet je nach Spielstil von sich aus Hilfe an. */
export function HintPanel() {
  const { state, act, session } = useGame();
  const t = useT();
  const [open, setOpen] = useState(false);
  const helpBtn = useRef<HTMLButtonElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const [offer, setOffer] = useState<'hint' | 'style' | null>(null);
  const offerRef = useRef(offer);
  offerRef.current = offer;
  const puzzle = state.puzzle;
  const style = state.settings.style;
  const slot = useSlot('.taskbar-help');
  const speaker = state.name && state.flags.includes('name.chosen') ? PROFILES.nyx.name : t('hint.title');

  // Zuerst zurücksetzen, dann prüfen: Ein Angebot beim Laden darf nicht gleich wieder gelöscht werden.
  useEffect(() => {
    setOpen(false);
    setOffer(null);
  }, [puzzle?.id]);

  // Proaktive Angebote prüfen (jede Sekunde, solange ein Rätsel aktiv ist).
  useEffect(() => {
    // Rätsel ohne Hinweisstufen (Ethik-Wahl): keine Angebote, keine Stilwechsel.
    // Heikle Mission: Nichts wird gemessen, Tipps gibt es nur auf Nachfrage.
    if (!puzzle || state.overlay || session || NO_HINT_PUZZLES[puzzle.id]) return;
    const check = () => {
      // Das Stilwechsel-Angebot gilt erst als gemacht, wenn es beantwortet wurde (siehe `answerStyle`).
      if (shouldSuggestStyle(style, puzzle, state.flags)) {
        setOffer('style');
      } else if (offerRef.current !== 'style' && shouldOfferHint(style, puzzle, Date.now())) {
        act({ type: 'hintOffered' });
        // Ein Stilwechsel-Angebot wird nicht von einem Hilfe-Angebot überschrieben.
        setOffer((o) => (o === 'style' ? o : 'hint'));
      }
    };
    check();
    const id = setInterval(check, 1000);
    return () => clearInterval(id);
  }, [puzzle, style, act, session, state.overlay, state.flags]);

  // Verschwindet der „Nächster Tipp“-Knopf, bleibt der Fokus im Panel.
  const level = puzzle?.level;
  useEffect(() => {
    if (panelRef.current && document.activeElement === document.body) panelRef.current.focus();
  }, [level]);

  // Geöffnet: Der Fokus geht ins Panel, damit die Hilfe mit Tastatur und Screenreader gleich da ist.
  useEffect(() => {
    if (open) panelRef.current?.focus({ preventScroll: true });
  }, [open]);

  if (!puzzle || state.overlay) return null;
  // Der Knopf sitzt per Portal in der Taskleiste bzw. der Leiste unter dem Smartphone (design.md D9); Panel und
  // Angebote bleiben in `.hint-area` über dem Knopf. Ohne Platz bleibt alles an der festen Stelle.
  const helpButton = (
    <button
      ref={helpBtn}
      className={`btn hint-btn ${slot ? 'taskbar-item taskbar-tool' : ''}`}
      aria-expanded={open}
      onClick={() => {
        setOpen((o) => !o);
        // Ein Hilfe-Angebot erledigt sich damit, ein Stilwechsel-Angebot bleibt bis zur Antwort stehen.
        setOffer((o) => (o === 'style' ? o : null));
      }}
    >
      <UiIcon name="help" />
      {ui('hint.button')}
    </button>
  );
  const hints = HINTS[puzzle.id] ?? [];
  const shown = hints.slice(0, puzzle.level);
  const noHint = NO_HINT_PUZZLES[puzzle.id];
  // Im Stil user stehen die vollständigen Eingaben von Terminal-Rätseln als Chips neben der Stufe.
  const chips = style === 'user' ? HINT_CHIPS[puzzle.id] : undefined;
  // Kartenrätsel (Mission 3): Im Stil user zeigt die letzte Stufe das Gerät in der Netzwerkkarte.
  // Der Knopf erscheint, sobald das Gerät in der Karte steht (entdeckt, z. B. über die Geräteliste des Routers).
  const mapDevice =
    style === 'user' && Object.hasOwn(HINT_MAP_DEVICE, puzzle.id) && state.net?.discovered.includes(HINT_MAP_DEVICE[puzzle.id]) ? HINT_MAP_DEVICE[puzzle.id] : undefined;

  return (
    <aside
      className="hint-area"
      aria-label={ui('hint.area')}
      onKeyDown={(e) => {
        if (e.key === 'Escape' && (open || offer)) {
          e.preventDefault();
          e.stopPropagation();
          setOpen(false);
          // Escape bei einem Stilwechsel-Angebot gilt als Absage.
          if (offer === 'style') act({ type: 'styleSuggested' });
          setOffer(null);
          helpBtn.current?.focus();
        }
      }}
    >
      <div role="status">
      {offer && (offer === 'style' || !open) && (
        <div className="hint-offer bubble them">
          <strong>{speaker}:</strong> {offer === 'hint' ? t('hint.offer') : style === 'admin' ? t('hint.style.offer.admin') : t('hint.style.offer')}
          <div className="row">
            <button
              className="btn small primary"
              onClick={() => {
                if (offer === 'hint') {
                  act({ type: 'hintRequest' });
                  setOpen(true);
                } else {
                  act({ type: 'styleSuggested' });
                  act({ type: 'setSettings', settings: { style: STYLE_SUGGESTION_TARGET[style] ?? style } });
                }
                setOffer(null);
              }}
            >
              {offer === 'hint' ? t('hint.offer.yes') : style === 'admin' ? t('hint.style.yes.admin') : t('hint.style.yes')}
            </button>
            <button
              className="btn small"
              onClick={() => {
                if (offer === 'style') act({ type: 'styleSuggested' });
                setOffer(null);
              }}
            >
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
          {/* Die aktuelle Aufgabe steht über den Hinweisen, auch an den Grenzen (design.md D9, Task 6.3). */}
          <p className="hint-task">{ui('hint.task', { task: taskText(state) })}</p>
          {noHint ? (
            // Grenze: nichts zu erraten; sagt, wo die Frage wartet, und verweist auf den Auftrag (hint-system, design.md D8).
            <>
              <p>{t(noHint)}</p>
              {state.apps.includes('chat') && (
                <button className="btn small" onClick={() => requestOpenApp('chat')}>
                  {ui('hint.openChat')}
                </button>
              )}{' '}
              <button className="btn small" onClick={() => requestOpenApp('mail')}>
                {ui('hint.openMission')}
              </button>
            </>
          ) : (
            <>
              {shown.length === 0 && <p className="muted">{ui('hint.none')}</p>}
              <ol aria-live="polite">
                {shown.map((h, i) => (
                  <li key={i} className={i === MAX_HINT_LEVEL - 1 ? 'solution' : ''}>
                    {i === MAX_HINT_LEVEL - 1 && <strong>{ui('hint.solution')}</strong>}
                    {t.def(h)}
                    {chips?.[(i + 1) as 1 | 2 | 3] && (
                      <span className="chips" role="group" aria-label={ui('term.chips')}>
                        {chips[(i + 1) as 1 | 2 | 3]!.map((c) => (
                          <button
                            key={c}
                            type="button"
                            className="btn small mono"
                            onClick={() => suggestTerminalIfOpened(c)}
                          >
                            {c}
                          </button>
                        ))}
                      </span>
                    )}
                    {style === 'user' && i === MAX_HINT_LEVEL - 1 && HINT_SHOW_MAIL.includes(puzzle.id) && (
                      <button type="button" className="btn small" onClick={() => showKisteInbox()}>
                        {t('hint.phishing.show')}
                      </button>
                    )}
                    {style === 'user' && i === MAX_HINT_LEVEL - 1 && HINT_OPEN_MANAGER.includes(puzzle.id) && state.apps.includes('pwmanager') && (
                      // Einrichten und Anmelden gehen ohne Tippen (remote-login): der Weg führt in den Passwort-Manager.
                      <button type="button" className="btn small" onClick={() => requestOpenApp('pwmanager')}>
                        {ui('term.login.openManager')}
                      </button>
                    )}
                    {mapDevice && i === MAX_HINT_LEVEL - 1 && state.apps.includes('netzkarte') && (
                      <button type="button" className="btn small" onClick={() => showOnMap(mapDevice)}>
                        {ui('map.show')}
                      </button>
                    )}
                  </li>
                ))}
              </ol>
            </>
          )}
          {!noHint && puzzle.level < MAX_HINT_LEVEL && (
            <button className="btn small" onClick={() => act({ type: 'hintRequest' })}>
              {puzzle.level === MAX_HINT_LEVEL - 1 ? ui('hint.btn.solution') : puzzle.level === 0 ? ui('hint.btn.first') : ui('hint.btn.next')}
            </button>
          )}
        </div>
      )}
      {slot ? createPortal(helpButton, slot) : helpButton}
    </aside>
  );
}

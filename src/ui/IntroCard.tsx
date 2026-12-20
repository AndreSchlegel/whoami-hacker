import { useEffect, useId, useState } from 'react';
import { useGame } from '../engine/GameContext';
import type { IntroDef } from '../content/de/intros';
import { ui } from '../logic/text';
import { useT } from './useT';
import { GameText } from './lexikon';
import { requestOpenApp, showHandbookVideo, suggestTerminalIfOpened } from './bridge';
import { HANDBOOK } from '../content/de/handbook';
import { VIDEOS, videoDuration } from '../content/de/videos';
import { formatTime } from './explainer/time';
import { StillPicture, loadExplainer } from './explainer/lazy';

/**
 * Einführungskarte „Kurz erklärt“ im NEON-Chat (topic-intros, design.md D1–D3). Hängt an einer gewöhnlichen Nachricht;
 * ihr Titel ist der Text der Nachricht. Der Titel ist zugleich der Knopf zum Auf- und Zuklappen (der Fokus bleibt so
 * beim Aufklappen auf demselben Knopf).
 *
 * - Stil user: aufgeklappt bei Schritt 1, Befehle als Chips (schreiben nur in die Eingabezeile des Terminals).
 * - Stil admin und root: zugeklappt, keine Chips. Root liest je Schritt einen Satz „Warum“ mehr (Fassung in intros.ts).
 * - Aufgeklappt oder nicht und der Schritt werden nicht gespeichert; ein Stilwechsel ändert nur die Fassung.
 * - Kein eigener Schein und kein eigener Hinweis-Rahmen, nur der Gelesen-Puls von `.attn` wie bei jeder neuen
 *   Nachricht (Zahl am Symbol = leuchtende Blasen).
 * - Eine Gruppe mit dem Titel als Namen, damit mehrere Paare Zurück/Weiter im Verlauf unterscheidbar sind.
 * - Kein Fokuswechsel beim Erscheinen; Zurück/Weiter bleiben fokussierbar (`aria-disabled` statt `disabled`), damit der
 *   Fokus am Anfang und am Ende nicht verloren geht. Der Schritt wird höflich angesagt.
 */
export function IntroCard({ intro, index, sender, fresh = false }: { intro: IntroDef; index: number; sender: string; fresh?: boolean }) {
  const { state } = useGame();
  const t = useT();
  const style = state.settings.style;
  const [open, setOpen] = useState(style === 'user');
  const [step, setStep] = useState(0);
  // Kartenbilder und Player schon laden, sobald eine Karte im Verlauf steht: Beim Aufklappen sind sie meist da.
  useEffect(() => {
    if (intro.steps.some((st) => st.picture) || intro.handbook) void loadExplainer();
  }, [intro]);
  const bodyId = useId();
  const titleId = useId();
  const total = intro.steps.length;
  const current = intro.steps[step];
  const chips = style === 'user' ? (current.chips ?? []) : [];
  const go = (to: number) => setStep(Math.max(0, Math.min(total - 1, to)));
  // Brücke zum Video (D9): im letzten Schritt, wenn der Eintrag ein Video hat und freigeschaltet ist.
  const videoId = HANDBOOK.find((h) => h.id === intro.handbook)?.video;
  const video = step === total - 1 && videoId && intro.handbook && state.handbook.includes(intro.handbook) ? VIDEOS[videoId] : null;
  const openVideo = () => {
    if (intro.handbook && requestOpenApp('handbook')) showHandbookVideo(intro.handbook);
  };

  return (
    <div className={`bubble them intro-card ${fresh ? 'attn' : ''}`} data-index={index} role="group" aria-labelledby={titleId}>
      <span className="sr-only">
        {fresh && `${ui('common.newBig')}: `}
        {sender}:{' '}
      </span>
      <button type="button" className="intro-toggle" aria-expanded={open} aria-controls={bodyId} onClick={() => setOpen((o) => !o)}>
        <span id={titleId}>{t(intro.textId)}</span>
        <span className="intro-chevron" aria-hidden="true">
          {open ? '▲' : '▼'}
        </span>
      </button>
      <div id={bodyId} hidden={!open}>
        {open && (
          <>
            <div className="intro-step" aria-live="polite" aria-atomic="true">
              <p className="intro-count muted">{ui('intro.step', { n: String(step + 1), m: String(total) })}</p>
              {current.picture && (
                // Endbild aus dem Szenen-Baukasten (Task 9.1): steht still, der Text sagt, was es zeigt.
                <StillPicture className="intro-picture" picture={current.picture} />
              )}
              <p className="intro-text">
                <GameText text={t.richDef(current.text)} />
              </p>
            </div>
            {chips.length > 0 && (
              <span className="chips" role="group" aria-label={ui('term.chips')}>
                {chips.map((c) => (
                  <button key={c} type="button" className="btn small mono" onClick={() => suggestTerminalIfOpened(c)}>
                    {c}
                  </button>
                ))}
              </span>
            )}
            {video && (
              <p className="intro-video">
                <button type="button" className="btn small" onClick={openVideo}>
                  {ui('intro.video', { dauer: formatTime(videoDuration(video)) })}
                </button>
              </p>
            )}
            <div className="intro-nav">
              <button type="button" className="btn small" aria-disabled={step === 0} onClick={() => go(step - 1)}>
                {ui('common.back')}
              </button>
              <button type="button" className="btn small" aria-disabled={step === total - 1} onClick={() => go(step + 1)}>
                {ui('common.next')}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

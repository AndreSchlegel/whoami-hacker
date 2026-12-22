import { createContext, useContext, useEffect, useRef, type ReactNode, type RefObject } from 'react';
import { useGame } from '../../../engine/GameContext';
import type { TextKey } from '../../../content/de/texts';
import type { UiKey } from '../../../content/de/ui';
import { ui } from '../../../logic/text';
import { useT } from '../../useT';
import { revealWithin } from '../../scrollWithin';

/** Meldet einen Satz an die eine höfliche Live-Region des Übungsraums. */
export const Announce = createContext<(sentence: string) => void>(() => {});
export const useAnnounce = () => useContext(Announce);
/** Erster Satz bzw. erste Zeile: mehr wird nicht angesagt, der ganze Text steht direkt daneben. Trennt nie in wörtlicher Rede. */
export function firstSentence(text: string): string {
  const line = text.split('\n')[0];
  for (const { index } of line.matchAll(/(?<=[.!?]“?)\s/g)) {
    const head = line.slice(0, index);
    if (head.split('„').length === head.split('“').length) return head;
  }
  return line;
}

/** Zeilen eines Textes als Absätze. */
export function Lines({ text }: { text: string }) {
  return (
    <>
      {text.split('\n').map((l) => (
        <p key={l}>{l}</p>
      ))}
    </>
  );
}

/** Holt `ref` nach einer Aktion ins Bild (nicht beim ersten Anzeigen). */
export function useReveal(change: unknown): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null);
  const last = useRef(change);
  useEffect(() => {
    if (last.current === change) return;
    last.current = change;
    if (ref.current) revealWithin(ref.current);
  }, [change]);
  return ref;
}

/**
 * Sichtbare Rückmeldung direkt bei der Aktion. Immer rendern und nur den Inhalt bedingt setzen: Sonst ist `change` beim
 * ersten Ergebnis schon der Startwert, und gerade dieses kommt nicht ins Bild.
 */
export function Answer({ change, children }: { change: unknown; children: ReactNode }) {
  const ref = useReveal(change);
  return (
    <div className="room-answer" ref={ref}>
      {children}
    </div>
  );
}

/** Abschluss eines Schritts: das einzige Ereignis, das der Übungsraum je Schritt meldet. */
export function NextButton({ event, label }: { event: string; label?: string }) {
  const { emit } = useGame();
  return (
    <div className="room-next">
      <button type="button" className="btn primary" onClick={() => emit(event)}>
        {label ?? ui('common.next')}
      </button>
    </div>
  );
}

const EMOJI: Record<string, UiKey> = { '😄': 'emoji.grinst', '😂': 'emoji.lacht', '🙄': 'emoji.augen', '🙈': 'emoji.affe', '🎂': 'emoji.torte' };
const EMOJI_RE = /(😄|😂|🙄|🙈|🎂)/u;
function WithEmoji({ text }: { text: string }) {
  return (
    <>
      {text.split(EMOJI_RE).map((p, i) =>
        Object.hasOwn(EMOJI, p) ? (
          <span key={i} role="img" aria-label={ui(EMOJI[p])}>
            {p}
          </span>
        ) : (
          p
        ),
      )}
    </>
  );
}

/** Nachgestellter Verlauf als Liste: Jede Zeile nennt die Person. Alle Initialen haben dieselbe neutrale Farbe. */
export function History({ text, label }: { text: string; label: string }) {
  return (
    <ul className="room-history" aria-label={label}>
      {text.split('\n').map((line, i) => {
        const said = /^(\p{L}+): (.+)$/u.exec(line);
        if (said)
          return (
            <li key={i}>
              <span className="room-initial" aria-hidden="true">
                {said[1][0]}
              </span>
              <span>
                <strong>{said[1]}:</strong> <WithEmoji text={said[2]} />
              </span>
            </li>
          );
        return (
          <li key={i} className={/^\d+\. Woche$/.test(line) ? 'room-week' : 'room-note'}>
            {line}
          </li>
        );
      })}
    </ul>
  );
}

/**
 * Der einzige Baustein im Spiel, der zum Sichern von Texten rät (add-mission-7-gruppenchat D10). Rat und Ausnahme für
 * intime Bilder stehen immer im selben Kasten; die Ausnahme lässt sich nicht abschalten oder einklappen.
 */
export function SafetyEvidence({ advice }: { advice: Extract<TextKey, 'room.beweise' | 'weg.3'> }) {
  const t = useT();
  return (
    <div className="room-evidence" data-testid="safety-evidence">
      <Lines text={t(advice)} />
      <div className="room-exception">
        <Lines text={t('room.ausnahme')} />
      </div>
    </div>
  );
}

import { createContext, useContext, useState, type MouseEvent } from 'react';
import { useGame } from '../engine/GameContext';
import { isTargetUnlocked, parseLexLinks, type LexPart } from '../logic/lexikon';
import { ui } from '../logic/text';
import { AppIcon } from './AppIcon';
import { Encyclopedia } from './encyclopedia/Encyclopedia';

/**
 * Lexikon im Spiel öffnen (add-lexikon-verweise, design.md D3/D4). Der Desktop öffnet ein Fenster, das Smartphone einen
 * Dialog. `opener` ist das auslösende Element: Beim Schließen kehrt der Fokus dorthin zurück, solange es angezeigt wird.
 * Nichts davon wird gespeichert.
 */
export interface LexikonApi {
  /** `focusContent`: Fokus auf den Inhalt (Überschrift bzw. Trefferzahl), nie ins Suchfeld; so beim Aufruf aus dem Terminal. */
  open: (target: string | null, opener?: HTMLElement | null, query?: string, opts?: { focusContent?: boolean }) => void;
}

export const LexikonContext = createContext<LexikonApi | null>(null);

/** `null` außerhalb von Desktop und Smartphone (z. B. in Einzeltests): Verweise erscheinen dann als reiner Text. */
export function useLexikon(): LexikonApi | null {
  return useContext(LexikonContext);
}

/** Wunsch zum Anzeigen: Ziel oder Übersicht mit Suchwort; `n` zählt hoch, damit derselbe Wunsch erneut springt. */
export interface LexikonNav {
  target: string | null;
  query: string;
  n: number;
  /** Fokus auf den Inhalt statt aufs Suchfeld (Terminal, Browser-Befund B2). Mit Ziel gilt das ohnehin. */
  focusContent?: boolean;
}

/**
 * Verweis im Spieltext (design.md D9): ein Knopf mit dem Linktext, gepunktet unterstrichen, das Lexikon-Symbol nur zur Zierde. Der
 * zugängliche Name lautet „{Linktext}, im Lexikon nachschlagen“. Enter und Leertaste öffnen wie bei jedem Knopf.
 */
export function LexLink({ target, label }: { target: string; label: string }) {
  const lex = useLexikon();
  if (!lex) return <>{label}</>;
  return (
    <button type="button" className="lex-link" aria-label={ui('lex.linkAria', { label })} onClick={(e: MouseEvent<HTMLButtonElement>) => lex.open(target, e.currentTarget)}>
      {label}
      <span className="lex-mark" aria-hidden="true">
        <AppIcon app="lexikon" plain />
      </span>
    </button>
  );
}

/**
 * Spieltext mit Verweisen: Aktiv ist ein Verweis nur bei freigeschaltetem Ziel (design.md D5); sonst steht dort nur der
 * Linktext, ohne Hinweis auf einen Verweis. Rendert ausschließlich Text und Knöpfe, nie HTML aus dem Inhalt.
 */
export function GameText({ text }: { text: string | readonly LexPart[] }) {
  const { state } = useGame();
  const lex = useLexikon();
  return (
    <>
      {(typeof text === 'string' ? parseLexLinks(text) : text).map((p, i) =>
        typeof p === 'string' ? p : lex && isTargetUnlocked(p.target, state) ? <LexLink key={i} target={p.target} label={p.label} /> : p.label,
      )}
    </>
  );
}

/**
 * Kleiner Knopf „{Werkzeug} im Lexikon nachschlagen“ in Kryptolabor und Netzwerkkarte (design.md D8): ohne sichtbaren
 * Text, nur bei freigeschaltetem Ziel.
 */
export function LexButton({ target, label }: { target: string; label: string }) {
  const { state } = useGame();
  const lex = useLexikon();
  if (!lex || !isTargetUnlocked(target, state)) return null;
  const name = ui('lex.buttonAria', { label });
  return (
    <button type="button" className="btn small lex-btn" aria-label={name} title={name} onClick={(e) => lex.open(target, e.currentTarget)}>
      <AppIcon app="lexikon" />
    </button>
  );
}

/**
 * Inhalt des Lexikon-Fensters bzw. -Dialogs: das Lexikon mit Spielstil und Handbuch-Verweisen. Ein neuer Wunsch (`nav`)
 * zeigt das Ziel, springt zum Begriff und setzt den Fokus dorthin.
 */
export function LexikonView({ nav, onOpenHandbook }: { nav: LexikonNav; onOpenHandbook?: (id: string) => void }) {
  const { state } = useGame();
  const split = (t: string | null) => {
    const [articleId, termId] = t ? t.split('#') : [null, null];
    return { articleId: articleId ?? null, termId: termId ?? null };
  };
  const [sel, setSel] = useState(() => split(nav.target));
  const [query, setQuery] = useState(nav.query);
  // Neuer Wunsch: Ziel und Suchwort schon in diesem Durchlauf übernehmen, damit der Sprung das richtige Ziel trifft.
  const [seen, setSeen] = useState(nav.n);
  if (seen !== nav.n) {
    setSeen(nav.n);
    setSel(split(nav.target));
    setQuery(nav.query);
  }
  return (
    <div className="lexikon-app">
      <Encyclopedia
        articleId={sel.articleId}
        termId={sel.termId}
        onSelect={(articleId, termId) => setSel({ articleId, termId: termId ?? null })}
        style={state.settings.style}
        unlockedHandbook={state.handbook}
        onOpenHandbook={onOpenHandbook}
        level={3}
        focusOnMount={nav.target !== null || !!nav.focusContent}
        focusSignal={nav.n}
        query={query}
        onQuery={setQuery}
      />
    </div>
  );
}

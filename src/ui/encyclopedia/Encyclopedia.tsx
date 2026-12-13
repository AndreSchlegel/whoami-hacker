import { useEffect, useRef, useState } from 'react';
import { findArticle } from '../../content/de/encyclopedia';
import type { Style } from '../../engine/types';
import { ui } from '../../logic/text';
import { ArticleList } from './ArticleList';
import { ArticleView } from './ArticleView';

export interface EncyclopediaProps {
  /** Geöffneter Artikel oder `null` für die Übersicht (vom Aufrufer gehalten, damit Verweise direkt springen können). */
  articleId: string | null;
  /** Sprungziel im Artikel (Begriff) oder `null`. */
  termId?: string | null;
  onSelect: (id: string | null, termId?: string | null) => void;
  style: Style | null;
  unlockedHandbook: readonly string[];
  onOpenHandbook?: (id: string) => void;
  level: 2 | 3;
  /**
   * Beim Anzeigen den Fokus auf den Inhalt setzen (Sprung von außen): Artikel- bzw. Begriffs-Überschrift, in der Übersicht
   * die Trefferzahl, nie das Suchfeld (Browser-Befund B2).
   */
  focusOnMount?: boolean;
  /** Suchbegriff, falls der Aufrufer ihn hält (z. B. `lexikon <wort>` im Terminal); sonst eigener Zustand. */
  query?: string;
  onQuery?: (q: string) => void;
  /** Zählt bei jedem Sprung von außen hoch (Verweis, Knopf, Terminal), damit der Fokus erneut springt. */
  focusSignal?: number;
}

/**
 * Lexikon (Capability `encyclopedia`): Übersicht mit Suche oder ein Artikel. Alle Artikel sind immer lesbar.
 * Nichts davon landet im Spielstand: Suchbegriff und geöffneter Artikel sind reiner Komponentenzustand.
 */
export function Encyclopedia({ articleId, termId = null, onSelect, style, unlockedHandbook, onOpenHandbook, level, focusOnMount, query, onQuery, focusSignal = 0 }: EncyclopediaProps) {
  const [ownQuery, setOwnQuery] = useState('');
  const [focus, setFocus] = useState<{ article: boolean; listId: string | null }>({
    article: !!focusOnMount,
    listId: null,
  });
  // Ein Sprung von außen fokussiert wieder den Inhalt (Artikel, Begriff oder Trefferzahl), falls `focusOnMount` gilt.
  const [signal, setSignal] = useState(focusSignal);
  if (signal !== focusSignal) {
    setSignal(focusSignal);
    setFocus({ article: !!focusOnMount, listId: null });
  }
  const article = articleId ? findArticle(articleId) : undefined;

  if (article) {
    return (
      <ArticleView
        article={article}
        style={style}
        unlockedHandbook={unlockedHandbook}
        onOpenHandbook={onOpenHandbook}
        level={level}
        autoFocus={focus.article}
        termId={termId}
        focusSignal={focusSignal}
        onBack={() => {
          setFocus({ article: false, listId: article.id });
          onSelect(null);
        }}
      />
    );
  }
  return (
    <ArticleList
      query={query ?? ownQuery}
      onQuery={onQuery ?? setOwnQuery}
      level={level}
      focusId={focus.listId}
      focusResults={focus.article}
      focusSignal={focusSignal}
      onOpen={(id, term) => {
        setFocus({ article: true, listId: null });
        onSelect(id, term ?? null);
      }}
    />
  );
}

/** Vollbild-Ansicht vom Startbildschirm: ohne Spielstand, Stil wie admin, keine Handbuch-Verweise. */
export function EncyclopediaScreen({ onBack }: { onBack: () => void }) {
  const [sel, setSel] = useState<{ articleId: string | null; termId: string | null }>({ articleId: null, termId: null });
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => heading.current?.focus(), []);
  return (
    <main className="enc-screen">
      <header className="enc-header">
        <h1 ref={heading} tabIndex={-1}>
          {ui('enc.title')}
        </h1>
        <button type="button" className="btn" onClick={onBack}>
          {ui('enc.back')}
        </button>
      </header>
      <p className="muted">{ui('enc.intro')}</p>
      <Encyclopedia
        articleId={sel.articleId}
        termId={sel.termId}
        onSelect={(articleId, termId) => setSel({ articleId, termId: termId ?? null })}
        style={null}
        unlockedHandbook={[]}
        level={2}
      />
    </main>
  );
}

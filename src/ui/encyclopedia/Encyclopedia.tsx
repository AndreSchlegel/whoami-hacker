import { useEffect, useRef, useState } from 'react';
import { findArticle } from '../../content/de/encyclopedia';
import type { Style } from '../../engine/types';
import { ui } from '../../logic/text';
import { ArticleList } from './ArticleList';
import { ArticleView } from './ArticleView';

export interface EncyclopediaProps {
  /** Geöffneter Artikel oder `null` für die Übersicht (vom Aufrufer gehalten, damit das Handbuch direkt springen kann). */
  articleId: string | null;
  onSelect: (id: string | null) => void;
  style: Style | null;
  unlockedHandbook: readonly string[];
  onOpenHandbook?: (id: string) => void;
  level: 2 | 3;
  /** Beim ersten Anzeigen den Fokus auf den geöffneten Artikel setzen (Sprung aus dem Handbuch). */
  focusOnMount?: boolean;
}

/**
 * Lexikon (Capability `encyclopedia`): Übersicht mit Suche oder ein Artikel. Alle Artikel sind immer lesbar.
 * Nichts davon landet im Spielstand: Suchbegriff und geöffneter Artikel sind reiner Komponentenzustand.
 */
export function Encyclopedia({ articleId, onSelect, style, unlockedHandbook, onOpenHandbook, level, focusOnMount }: EncyclopediaProps) {
  const [query, setQuery] = useState('');
  const [focus, setFocus] = useState<{ article: boolean; listId: string | null }>({
    article: !!focusOnMount,
    listId: null,
  });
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
        onBack={() => {
          setFocus({ article: false, listId: article.id });
          onSelect(null);
        }}
      />
    );
  }
  return (
    <ArticleList
      query={query}
      onQuery={setQuery}
      level={level}
      focusId={focus.listId}
      onOpen={(id) => {
        setFocus({ article: true, listId: null });
        onSelect(id);
      }}
    />
  );
}

/** Vollbild-Ansicht vom Startbildschirm: ohne Spielstand, Stil wie admin, keine Handbuch-Verweise. */
export function EncyclopediaScreen({ onBack }: { onBack: () => void }) {
  const [articleId, setArticleId] = useState<string | null>(null);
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
      <Encyclopedia articleId={articleId} onSelect={setArticleId} style={null} unlockedHandbook={[]} level={2} />
    </main>
  );
}

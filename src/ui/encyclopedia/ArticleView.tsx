import { useEffect, useRef } from 'react';
import type { EncyclopediaArticle } from '../../content/de/encyclopedia';
import { HANDBOOK } from '../../content/de/handbook';
import type { Style } from '../../engine/types';
import { ui } from '../../logic/text';
import { ExternalLink } from './ExternalLink';

export interface ArticleViewProps {
  article: EncyclopediaArticle;
  /** Spielstil; `null` ohne Spielstand (verhält sich wie admin). */
  style: Style | null;
  /** Freigeschaltete Handbuch-Einträge; leer ohne Spielstand. */
  unlockedHandbook: readonly string[];
  /** Öffnet einen Handbuch-Eintrag. Ohne diese Funktion (Startbildschirm) erscheinen keine Handbuch-Verweise. */
  onOpenHandbook?: (id: string) => void;
  onBack: () => void;
  /** Überschriftenebene des Artikeltitels (2 im Vollbild, 3 im Fenster). */
  level: 2 | 3;
  /** Fokus beim Anzeigen auf den Titel setzen. */
  autoFocus?: boolean;
}

/** Ein Lexikon-Artikel (design.md, D4): Kernsatz, Kurzfassung, Vertiefung (root offen), „Im echten Leben“, „Weiterlesen“. */
export function ArticleView({ article, style, unlockedHandbook, onOpenHandbook, onBack, level, autoFocus }: ArticleViewProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  useEffect(() => {
    if (autoFocus) heading.current?.focus();
  }, [autoFocus, article.id]);

  const root = style === 'root';
  const H = level === 2 ? 'h2' : 'h3';
  const Sub = level === 2 ? 'h3' : 'h4';
  const refs = onOpenHandbook
    ? (article.handbook ?? []).filter((id) => unlockedHandbook.includes(id)).flatMap((id) => HANDBOOK.filter((e) => e.id === id))
    : [];

  return (
    <article className="enc-article" key={`${article.id}-${root}`}>
      <button type="button" className="btn small" onClick={onBack}>
        {ui('enc.toOverview')}
      </button>
      <H ref={heading} tabIndex={-1}>
        {article.title}
      </H>
      <p className="core">{article.core}</p>
      <p>{article.short}</p>
      <details open={root}>
        <summary>{ui('enc.more')}</summary>
        <p className="pre">{article.deep}</p>
      </details>
      <section className="real-life">
        <Sub>{ui('enc.realLife')}</Sub>
        <ul>
          {article.realLife.map((r) => (
            <li key={r}>{r}</li>
          ))}
        </ul>
      </section>
      <section className="enc-links">
        <Sub>{ui('enc.readMore')}</Sub>
        <ul>
          {article.links.map((l) => (
            <li key={l.url}>
              <ExternalLink link={l} />
            </li>
          ))}
        </ul>
      </section>
      {refs.length > 0 && (
        <p className="enc-handbook-ref">
          {ui('enc.handbookRef')}{' '}
          {refs.map((e) => (
            <button key={e.id} type="button" className="link-btn" onClick={() => onOpenHandbook?.(e.id)}>
              {e.title}
            </button>
          ))}
        </p>
      )}
    </article>
  );
}

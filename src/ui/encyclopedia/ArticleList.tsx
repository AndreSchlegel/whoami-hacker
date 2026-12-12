import { useEffect, useId, useRef } from 'react';
import { ENCYCLOPEDIA, ENCYCLOPEDIA_BLOCKS, searchArticles } from '../../content/de/encyclopedia';
import { ui } from '../../logic/text';

export interface ArticleListProps {
  query: string;
  onQuery: (q: string) => void;
  onOpen: (id: string) => void;
  /** Überschriftenebene der Themenblöcke (2 im Vollbild, 3 im Fenster). */
  level: 2 | 3;
  /** Artikel, dessen Knopf beim Anzeigen den Fokus bekommt (Rückkehr aus dem Artikel). */
  focusId?: string | null;
}

/** Übersicht nach Themenblöcken mit Suche über Titel und Stichwörter (design.md, D3). Speichert nichts. */
export function ArticleList({ query, onQuery, onOpen, level, focusId }: ArticleListProps) {
  const inputId = useId();
  const list = useRef<HTMLElement>(null);
  const hits = searchArticles(query);
  const H = level === 2 ? 'h2' : 'h3';

  useEffect(() => {
    if (focusId) list.current?.querySelector<HTMLElement>(`[data-article="${focusId}"]`)?.focus();
  }, [focusId]);

  const clear = () => {
    onQuery('');
    document.getElementById(inputId)?.focus();
  };

  return (
    <nav className="enc-list" aria-label={ui('enc.nav')} ref={list}>
      <div className="enc-search" role="search">
        <label htmlFor={inputId}>{ui('enc.search.label')}</label>
        <div className="row">
          <input id={inputId} type="search" value={query} onChange={(e) => onQuery(e.target.value)} autoComplete="off" />
          {query && (
            <button type="button" className="btn small" onClick={clear}>
              {ui('enc.search.clear')}
            </button>
          )}
        </div>
        <p className="muted small" aria-live="polite">
          {hits.length === 0
            ? ui('enc.search.none')
            : ui('enc.search.count', { n: String(hits.length), total: String(ENCYCLOPEDIA.length) })}
        </p>
      </div>
      {ENCYCLOPEDIA_BLOCKS.map((b) => {
        const items = hits.filter((a) => a.block === b.id);
        if (items.length === 0) return null;
        return (
          <section key={b.id} className="enc-block">
            <H>{ui(b.title)}</H>
            <ul>
              {items.map((a) => (
                <li key={a.id}>
                  <button type="button" className="mail-item" data-article={a.id} onClick={() => onOpen(a.id)}>
                    {a.title}
                  </button>
                </li>
              ))}
            </ul>
          </section>
        );
      })}
    </nav>
  );
}

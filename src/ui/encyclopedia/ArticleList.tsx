import { useEffect, useId, useRef, type ReactNode } from 'react';
import { ENCYCLOPEDIA, ENCYCLOPEDIA_BLOCKS, searchArticles } from '../../content/de/encyclopedia';
import type { ArticleBlock } from '../../content/de/encyclopedia';
import { ui } from '../../logic/text';
import { AppIcon, UiIcon } from '../AppIcon';

/** Symbol vor jedem Themenblock (nur Schmuck, der Name steht daneben). */
const BLOCK_ICON: Record<ArticleBlock, ReactNode> = {
  system: <AppIcon app="dateien" plain />,
  netz: <AppIcon app="netzkarte" plain />,
  krypto: <AppIcon app="kryptolabor" plain />,
  gesellschaft: <AppIcon app="messages" plain />,
  sicher: <UiIcon name="heart" />,
};

export interface ArticleListProps {
  query: string;
  onQuery: (q: string) => void;
  /** Öffnet einen Artikel, bei einem Treffer über einen Begriff mit dessen ID (Sprung zum Begriff). */
  onOpen: (id: string, termId?: string) => void;
  /** Überschriftenebene der Themenblöcke (2 im Vollbild, 3 im Fenster). */
  level: 2 | 3;
  /** Artikel, dessen Knopf beim Anzeigen den Fokus bekommt (Rückkehr aus dem Artikel). */
  focusId?: string | null;
  /** Fokus auf die Trefferzahl statt aufs Suchfeld (Aufruf aus dem Terminal, Browser-Befund B2); `focusSignal` wiederholt das. */
  focusResults?: boolean;
  focusSignal?: number;
}

/** Übersicht nach Themenblöcken mit Suche über Titel und Stichwörter von Artikeln und Begriffen (design.md, D3/D6). Speichert nichts. */
export function ArticleList({ query, onQuery, onOpen, level, focusId, focusResults, focusSignal }: ArticleListProps) {
  const results = useRef<HTMLParagraphElement>(null);
  const inputId = useId();
  const list = useRef<HTMLElement>(null);
  const hits = searchArticles(query);
  const H = level === 2 ? 'h2' : 'h3';

  useEffect(() => {
    if (focusId) list.current?.querySelector<HTMLElement>(`[data-article="${focusId}"]`)?.focus();
  }, [focusId]);
  useEffect(() => {
    if (focusResults) results.current?.focus();
  }, [focusResults, focusSignal]);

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
        <p className="muted small enc-results" aria-live="polite" tabIndex={-1} ref={results}>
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
            <H>
              {BLOCK_ICON[b.id]}
              {ui(b.title)}
            </H>
            <ul>
              {items.map((a) => {
                const term = a.termId ? a.terms?.find((t) => t.id === a.termId) : undefined;
                return (
                  <li key={a.id}>
                    <button type="button" className="mail-item" data-article={a.id} onClick={() => onOpen(a.id, term?.id)}>
                      {a.title}
                      {term && <span className="muted enc-term-hit">
                          {' '}
                          {ui('enc.termHit', { title: term.title })}
                        </span>}
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        );
      })}
    </nav>
  );
}

import { useEffect, useId, useRef } from 'react';
import { scrollWithin } from '../scrollWithin';
import type { EncyclopediaArticle } from '../../content/de/encyclopedia';
import { HANDBOOK } from '../../content/de/handbook';
import type { Style } from '../../engine/types';
import { ui } from '../../logic/text';
import { useReducedMotion } from '../backgroundStatus';
import { HeadPicture } from '../art/HeadPicture';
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
  /** Fokus beim Anzeigen auf den Titel setzen, bzw. auf den Begriff, wenn `termId` gesetzt ist. */
  autoFocus?: boolean;
  /** Sprungziel im Abschnitt „Begriffe“ (add-lexikon-verweise, design.md D4); markiert bis zur nächsten Navigation. */
  termId?: string | null;
  /** Zählt bei jedem Sprung von außen hoch, damit derselbe Begriff erneut angesprungen wird. */
  focusSignal?: number;
}

type Heading = 'h2' | 'h3' | 'h4' | 'h5';

/**
 * Ein Lexikon-Artikel (design.md, D4): Kernsatz, Kurzfassung, Vertiefung (root offen), „Begriffe“ (immer offen),
 * „Im echten Leben“, „Weiterlesen“.
 */
export function ArticleView({ article, style, unlockedHandbook, onOpenHandbook, onBack, level, autoFocus, termId, focusSignal }: ArticleViewProps) {
  const heading = useRef<HTMLHeadingElement>(null);
  const termRefs = useRef(new Map<string, HTMLElement>());
  const reduced = useReducedMotion();
  const termsId = useId();
  useEffect(() => {
    if (!autoFocus) return;
    const section = termId ? termRefs.current.get(termId) : undefined;
    if (section) {
      // Sprung zum Begriff: sichtbar machen (ohne weiches Scrollen bei „Bewegung reduzieren“) und Überschrift fokussieren.
      scrollWithin(section, !reduced);
      section.querySelector<HTMLElement>('[data-term-heading]')?.focus({ preventScroll: true });
    } else {
      // Im Vollbild rollt die ganze Seite: Der Artikel beginnt oben, auch wenn man in der Liste weit unten war.
      if (level === 2) heading.current?.closest('article')?.scrollIntoView?.({ block: 'start' });
      heading.current?.focus({ preventScroll: true });
    }
    // Bewusst ohne `reduced`: Ein Wechsel der Systemeinstellung löst keinen neuen Sprung aus.
  }, [autoFocus, article.id, termId, focusSignal]);

  const root = style === 'root';
  const H: Heading = level === 2 ? 'h2' : 'h3';
  const Sub: Heading = level === 2 ? 'h3' : 'h4';
  const TermH: Heading = level === 2 ? 'h4' : 'h5';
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
      {article.picture && <HeadPicture id={article.picture} />}
      {article.short.split('\n\n').map((p) => (
        <p key={p}>{p}</p>
      ))}
      <details open={root}>
        <summary>{ui('enc.more')}</summary>
        <p className="pre">{article.deep}</p>
      </details>
      {article.terms && article.terms.length > 0 && (
        <section className="enc-terms" aria-labelledby={termsId}>
          <Sub id={termsId}>{ui('enc.terms')}</Sub>
          {article.terms.map((t) => (
            <section
              key={t.id}
              id={`enc-${article.id}-${t.id}`}
              ref={(el) => {
                if (el) termRefs.current.set(t.id, el);
                else termRefs.current.delete(t.id);
              }}
              className={`enc-term ${t.id === termId ? 'enc-term-target' : ''}`}
              aria-labelledby={`enc-${article.id}-${t.id}-h`}
            >
              <TermH id={`enc-${article.id}-${t.id}-h`} tabIndex={-1} data-term-heading>
                {t.title}
              </TermH>
              <p>{t.text}</p>
            </section>
          ))}
        </section>
      )}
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

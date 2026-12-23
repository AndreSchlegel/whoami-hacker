import { useEffect, useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import type { PageId } from '../../engine/types';
import { PageView } from './pages';
import { BOOKMARKS, PAGE_URLS } from '../../content/de/world';
import { ui } from '../../logic/text';
import { onBrowserPage } from '../bridge';
import { UiIcon } from '../AppIcon';
import { EmptyPhonebook } from '../art/NameArt';

/** Mission 3: Die Adresse der Kiste kennt man ab dem Auftrag; vor dem DNS-Fix zeigt sie „Name unbekannt“ (design.md D11). */
const KNOWN_EARLY: ReadonlyArray<{ page: PageId; flag: string }> = [{ page: 'kiste-home', flag: 'mail.action:kiste-anfrage' }];

export function Browser({ allowed, initial }: { allowed: PageId[]; initial: PageId }) {
  const { state, emit } = useGame();
  const [page, setPage] = useState<PageId>(initial);
  const early = KNOWN_EARLY.filter((k) => state.flags.includes(k.flag) && allowed.includes(k.page)).map((k) => k.page);
  const available = allowed.filter((p) => state.pages.includes(p) || early.includes(p));
  const unreachable = early.includes(page) && !state.pages.includes(page);

  useEffect(() => {
    setPage(initial);
  }, [initial]);

  // Links aus dem Chat öffnen eine bestimmte Seite (nur erlaubte und bekannte).
  const availRef = useRef(available);
  availRef.current = available;
  useEffect(
    () =>
      onBrowserPage((p) => {
        if (!availRef.current.includes(p)) return false;
        setPage(p);
        return true;
      }),
    [],
  );

  useEffect(() => {
    if (!unreachable) emit(`browser.visit:${page}`);
  }, [page, emit, unreachable]);

  return (
    <div className="browser">
      <div className="browser-bar">
        <span className="url mono" aria-label={ui('browser.address')}>
          <UiIcon name="lock" /> {PAGE_URLS[page]}
        </span>
      </div>
      <nav className="bookmarks" aria-label={ui('browser.bookmarks')}>
        {BOOKMARKS
          .filter(([p]) => available.includes(p))
          .map(([p, label]) => (
            <button key={p} className={`btn small ${p === page ? 'active' : ''}`} aria-current={p === page} onClick={() => setPage(p)}>
              {label}
            </button>
          ))}
      </nav>
      <div className="browser-page">
        {unreachable ? (
          <div className="page-unreachable" role="status">
            <EmptyPhonebook />
            <h2>{ui('site.kiste.notFound')}</h2>
            <p>{ui('net.page.noName', { url: PAGE_URLS[page] })}</p>
          </div>
        ) : (
          <PageView page={page} navigate={(p) => available.includes(p) && setPage(p)} />
        )}
      </div>
    </div>
  );
}

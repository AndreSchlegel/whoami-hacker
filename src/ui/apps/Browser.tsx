import { useEffect, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import type { PageId } from '../../engine/types';
import { PageView } from './pages';
import { BOOKMARKS, PAGE_URLS } from '../../content/de/world';
import { ui } from '../../logic/text';

export function Browser({ allowed, initial }: { allowed: PageId[]; initial: PageId }) {
  const { state, emit } = useGame();
  const [page, setPage] = useState<PageId>(initial);
  const available = allowed.filter((p) => state.pages.includes(p));

  useEffect(() => {
    setPage(initial);
  }, [initial]);

  useEffect(() => {
    emit(`browser.visit:${page}`);
  }, [page, emit]);

  return (
    <div className="browser">
      <div className="browser-bar">
        <span className="url mono" aria-label={ui('browser.address')}>
          🔒 {PAGE_URLS[page]}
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
        <PageView page={page} navigate={(p) => available.includes(p) && setPage(p)} />
      </div>
    </div>
  );
}

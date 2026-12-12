import { useEffect, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import type { PageId } from '../../engine/types';
import { PAGE_URLS, PageView } from './pages';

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

  const bookmarks: Array<[PageId, string]> = [
    ['neon-home', 'NEON'],
    ['neon-team', 'NEON-Team'],
    ['fotobox-mika', 'Fotobox: Mika'],
    ['fotobox-login', 'Fotobox: Login'],
  ];

  return (
    <div className="browser">
      <div className="browser-bar">
        <span className="url mono" aria-label="Adresse">
          🔒 {PAGE_URLS[page]}
        </span>
      </div>
      <nav className="bookmarks" aria-label="Lesezeichen">
        {bookmarks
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

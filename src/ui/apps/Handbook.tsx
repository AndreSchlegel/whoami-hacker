import { useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { HANDBOOK } from '../../content/de/handbook';

export function HandbookApp() {
  const { state, act } = useGame();
  const unlocked = HANDBOOK.filter((e) => state.handbook.includes(e.id));
  const [openId, setOpenId] = useState<string | null>(unlocked[0]?.id ?? null);
  const entry = unlocked.find((e) => e.id === openId) ?? null;
  const root = state.settings.style === 'root';

  return (
    <div className="handbook">
      <nav className="handbook-list" aria-label="Einträge">
        <p className="muted">
          {unlocked.length} von {HANDBOOK.length} entdeckt
        </p>
        <ul>
          {unlocked.map((e) => (
            <li key={e.id}>
              <button
                className={`mail-item ${e.id === openId ? 'active' : ''}`}
                onClick={() => {
                  setOpenId(e.id);
                  act({ type: 'readHandbook', id: e.id });
                }}
              >
                {e.title}
                {state.newHandbook.includes(e.id) && <span className="badge">Neu</span>}
              </button>
            </li>
          ))}
        </ul>
      </nav>
      {entry ? (
        <article className="handbook-entry" key={`${entry.id}-${root}`}>
          <h3>{entry.title}</h3>
          <p className="core">{entry.core}</p>
          <p>{entry.short}</p>
          <details open={root}>
            <summary>Mehr</summary>
            <p className="pre">{entry.deep}</p>
          </details>
          {entry.realLife && (
            <section className="real-life">
              <h4>🌍 Im echten Leben</h4>
              <ul>
                {entry.realLife.map((r) => (
                  <li key={r}>{r}</li>
                ))}
              </ul>
            </section>
          )}
        </article>
      ) : (
        <p className="muted">Noch keine Einträge.</p>
      )}
    </div>
  );
}

import type { ReactNode } from 'react';
import { rankOverview } from '../logic/ranks';
import { ui } from '../logic/text';
import { RankMark } from './art/RankMark';
import { Modal } from './Modal';

/**
 * Rangübersicht (Capability `progression`, design.md D5): alle Ränge in Reihenfolge, der aktuelle mit Text markiert,
 * je Rang der feste Meilenstein und für erreichte Ränge die Freischaltungen. Bewusst ohne Balken, Prozente, Zähler
 * oder gesperrt wirkende Ränge: Künftige zeigen dasselbe Zeichen als ruhige Linie.
 */
export function RankOverview({ current, onClose, children }: { current: number; onClose: () => void; /** Auftragsmappe unter den Rängen. */ children?: ReactNode }) {
  const items = rankOverview(current);
  return (
    <Modal title={ui('ranks.title')} onClose={onClose} className="rank-overview" focusTitle>
      <p>{ui('ranks.intro')}</p>
      <ol className="rank-list">
        {items.map((r) => (
          <li key={r.name} className={r.current ? 'current' : undefined} aria-current={r.current ? 'step' : undefined}>
            <RankMark rank={r.index} size={48} calm={!r.reached} />
            <div>
              <p className="rank-list-name">
                <strong>{r.name}</strong>
                {r.current && <span className="badge">{ui('ranks.current')}</span>}
              </p>
              <p>{r.milestone}</p>
              {r.unlocks.length > 0 && (
                <>
                  <p className="muted">{ui('ranks.unlocked')}</p>
                  <ul>
                    {r.unlocks.map((u) => (
                      <li key={u}>{u}</li>
                    ))}
                  </ul>
                </>
              )}
            </div>
          </li>
        ))}
      </ol>
      {items.at(-1)?.current && <p className="muted">{ui('ranks.complete')}</p>}
      {children}
      <button className="btn" onClick={onClose}>
        {ui('common.close')}
      </button>
    </Modal>
  );
}

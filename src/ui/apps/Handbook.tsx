import { useId, useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { HANDBOOK } from '../../content/de/handbook';
import { ui } from '../../logic/text';
import { Encyclopedia } from '../encyclopedia/Encyclopedia';

type Tab = 'handbook' | 'encyclopedia';
const TABS: Tab[] = ['handbook', 'encyclopedia'];

/** Handbuch-App mit zwei Reitern: freigeschaltete Handbuch-Einträge und das Lexikon (immer vollständig lesbar). */
export function HandbookApp() {
  const { state, act } = useGame();
  const unlocked = HANDBOOK.filter((e) => state.handbook.includes(e.id));
  const [openId, setOpenId] = useState<string | null>(unlocked[0]?.id ?? null);
  const [tab, setTab] = useState<Tab>('handbook');
  const [encId, setEncId] = useState<string | null>(null);
  const [encFocus, setEncFocus] = useState(false);
  const tabRefs = useRef<Record<Tab, HTMLButtonElement | null>>({ handbook: null, encyclopedia: null });
  const entry = unlocked.find((e) => e.id === openId) ?? null;
  const root = state.settings.style === 'root';
  const baseId = useId();

  const selectTab = (t: Tab, focus = false) => {
    setTab(t);
    setEncFocus(false);
    if (focus) tabRefs.current[t]?.focus();
  };

  const openEntry = (id: string) => {
    setOpenId(id);
    act({ type: 'readHandbook', id });
  };

  return (
    <div className="handbook-app">
      <div
        role="tablist"
        aria-label={ui('handbook.tabs')}
        className="tabs"
        onKeyDown={(e) => {
          const i = TABS.indexOf(tab);
          const next =
            e.key === 'ArrowRight' ? TABS[(i + 1) % TABS.length]
            : e.key === 'ArrowLeft' ? TABS[(i + TABS.length - 1) % TABS.length]
            : e.key === 'Home' ? TABS[0]
            : e.key === 'End' ? TABS[TABS.length - 1]
            : null;
          if (next) {
            e.preventDefault();
            selectTab(next, true);
          }
        }}
      >
        {TABS.map((t) => (
          <button
            key={t}
            ref={(el) => {
              tabRefs.current[t] = el;
            }}
            type="button"
            role="tab"
            id={`${baseId}-${t}`}
            aria-selected={tab === t}
            aria-controls={`${baseId}-${t}-panel`}
            tabIndex={tab === t ? 0 : -1}
            className={`tab ${tab === t ? 'active' : ''}`}
            onClick={() => selectTab(t)}
          >
            {ui(t === 'handbook' ? 'handbook.tab.handbook' : 'handbook.tab.encyclopedia')}
          </button>
        ))}
      </div>
      <div role="tabpanel" id={`${baseId}-${tab}-panel`} aria-labelledby={`${baseId}-${tab}`} className="tab-panel">
        {tab === 'handbook' ? (
          <div className="handbook">
            <nav className="handbook-list" aria-label={ui('handbook.nav')}>
              <p className="muted">
                {ui('handbook.count', { n: String(unlocked.length), total: String(HANDBOOK.length) })}
              </p>
              <ul>
                {unlocked.map((e) => (
                  <li key={e.id}>
                    <button
                      className={`mail-item ${e.id === openId ? 'active' : ''} ${state.newHandbook.includes(e.id) ? 'attn' : ''}`}
                      onClick={() => openEntry(e.id)}
                    >
                      {e.title}
                      {state.newHandbook.includes(e.id) && <span className="badge">{ui('common.newBig')}</span>}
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
                  <summary>{ui('handbook.more')}</summary>
                  <p className="pre">{entry.deep}</p>
                </details>
                {entry.realLife && (
                  <section className="real-life">
                    <h4>{ui('handbook.realLife')}</h4>
                    <ul>
                      {entry.realLife.map((r) => (
                        <li key={r}>{r}</li>
                      ))}
                    </ul>
                  </section>
                )}
                {entry.encyclopedia && (
                  <p>
                    <button
                      type="button"
                      className="link-btn"
                      onClick={() => {
                        setEncId(entry.encyclopedia ?? null);
                        setTab('encyclopedia');
                        setEncFocus(true);
                      }}
                    >
                      {ui('handbook.toEncyclopedia')}
                    </button>
                  </p>
                )}
              </article>
            ) : (
              <p className="muted">{ui('handbook.empty')}</p>
            )}
          </div>
        ) : (
          <Encyclopedia
            articleId={encId}
            onSelect={setEncId}
            style={state.settings.style}
            unlockedHandbook={state.handbook}
            onOpenHandbook={(id) => {
              openEntry(id);
              selectTab('handbook', true);
            }}
            level={3}
            focusOnMount={encFocus}
          />
        )}
      </div>
    </div>
  );
}

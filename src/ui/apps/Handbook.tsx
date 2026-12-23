import { useEffect, useId, useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { HANDBOOK, type HandbookTable } from '../../content/de/handbook';
import { VIDEOS, videoDuration, type VideoDef } from '../../content/de/videos';
import { ui } from '../../logic/text';
import { onHandbookEntry, onHandbookVideo } from '../bridge';
import { GameText, useLexikon } from '../lexikon';
import { VideoPlayer, loadExplainer } from '../explainer/lazy';
import { formatTime } from '../explainer/time';
import { HeadPicture } from '../art/HeadPicture';

/**
 * „Video ansehen (Dauer)“ klappt den Player im Eintrag auf (handbook „Erklärvideo im Eintrag“), ohne ihn zu starten.
 * Über die Brücke aus der Einführungskarte (`requested`) ist er schon offen, der Fokus steht auf „Abspielen“.
 */
function EntryVideo({ video, requested }: { video: VideoDef; requested: boolean }) {
  const [open, setOpen] = useState(requested);
  const id = useId();
  // Player und Szenen schon laden, sobald ein Eintrag mit Video offen ist: Beim Klick sind sie meist da.
  useEffect(() => {
    void loadExplainer();
  }, []);
  return (
    <div className="handbook-video">
      <p>
        <button type="button" className="btn small" aria-expanded={open} aria-controls={id} onClick={() => setOpen((o) => !o)}>
          {ui('video.watch', { dauer: formatTime(videoDuration(video)) })}
        </button>
      </p>
      <div id={id} hidden={!open}>
        {open && <VideoPlayer video={video} focusPlay={requested} />}
      </div>
    </div>
  );
}

/** Kleine Nachschlage-Tabelle unter der Kurzerklärung; die erste Spalte benennt die Zeile. */
function EntryTable({ table, labelledBy }: { table: HandbookTable; labelledBy: string }) {
  return (
    <table className="handbook-table" aria-labelledby={labelledBy}>
      <thead>
        <tr>
          {table.head.map((h) => (
            <th key={h} scope="col">
              {h}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {table.rows.map(([first, ...rest]) => (
          <tr key={first}>
            <th scope="row">{first}</th>
            {rest.map((c, i) => (
              <td key={table.head[i + 1]}>{c}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  );
}

/**
 * Handbuch-App: freigeschaltete Handbuch-Einträge. Das Lexikon hat ein eigenes Fenster (add-lexikon-verweise D3);
 * „Mehr dazu im Lexikon“ öffnet es beim passenden Artikel oder Begriff.
 */
export function HandbookApp() {
  const { state, act } = useGame();
  const lex = useLexikon();
  const titleId = useId();
  const unlocked = HANDBOOK.filter((e) => state.handbook.includes(e.id));
  const [openId, setOpenId] = useState<string | null>(unlocked[0]?.id ?? null);
  const entry = unlocked.find((e) => e.id === openId) ?? null;
  const root = state.settings.style === 'root';
  // Brücke aus der Einführungskarte: Eintrag mit aufgeklapptem Video; jede Anfrage zählt hoch und öffnet neu.
  const [videoReq, setVideoReq] = useState<{ id: string; n: number } | null>(null);
  // Zähler außerhalb des Zustands: `openEntry` setzt die Anfrage zurück, die nächste zählt trotzdem weiter.
  const videoReqCount = useRef(0);

  const openEntry = (id: string) => {
    setOpenId(id);
    setVideoReq(null);
    act({ type: 'readHandbook', id });
  };
  const openRef = useRef(openEntry);
  openRef.current = openEntry;
  const handbookRef = useRef(state.handbook);
  handbookRef.current = state.handbook;
  // Verweis aus dem Lexikon-Fenster („Passt zu deinem Handbuch-Eintrag“): diesen Eintrag zeigen.
  useEffect(
    () =>
      onHandbookEntry((id) => {
        if (!handbookRef.current.includes(id)) return false;
        openRef.current(id);
        return true;
      }),
    [],
  );
  useEffect(
    () =>
      onHandbookVideo((id) => {
        if (!handbookRef.current.includes(id)) return false;
        openRef.current(id);
        videoReqCount.current += 1;
        setVideoReq({ id, n: videoReqCount.current });
        return true;
      }),
    [],
  );
  const requested = !!entry && videoReq?.id === entry.id;

  return (
    <div className="handbook-app">
      <div className="handbook">
        <nav className="handbook-list" aria-label={ui('handbook.nav')}>
          <p className="muted">{ui('handbook.count', { n: String(unlocked.length), total: String(HANDBOOK.length) })}</p>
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
            <h3 id={titleId}>{entry.title}</h3>
            <p className="core">{entry.core}</p>
            {entry.picture && <HeadPicture id={entry.picture} />}
            <p>
              <GameText text={entry.short} />
            </p>
            {entry.table && <EntryTable table={entry.table} labelledBy={titleId} />}
            {entry.video && (
              <EntryVideo
                key={`${entry.id}-${entry.video}-${requested ? `req-${videoReq?.n}` : 'plain'}`}
                video={VIDEOS[entry.video]}
                requested={requested}
              />
            )}
            {entry.deep && (
              <details open={root}>
                <summary>{ui('handbook.more')}</summary>
                <p className="pre">
                  <GameText text={entry.deep} />
                </p>
              </details>
            )}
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
            {entry.encyclopedia && lex && (
              <p>
                <button type="button" className="link-btn" onClick={(e) => lex.open(entry.encyclopedia ?? null, e.currentTarget)}>
                  {ui('handbook.toEncyclopedia')}
                </button>
              </p>
            )}
          </article>
        ) : (
          <p className="muted">{ui('handbook.empty')}</p>
        )}
      </div>
    </div>
  );
}

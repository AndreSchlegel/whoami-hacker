import { useEffect, useId, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { importCode } from '../engine/persistence';
import { InvalidCodeError } from '../logic/saveCodec';
import { ADULTS } from '../content/de/adults';
import { Modal } from './Modal';
import { EncyclopediaScreen } from './encyclopedia/Encyclopedia';
import { ui } from '../logic/text';
import { UiIcon } from './AppIcon';
import { ISSUES_URL, REPO_URL } from '../content/project';
import { LeaveDialog } from './LeaveDialog';
import { LogoLockup, Wordmark } from './GameLogo';
import { GithubMark } from './GithubMark';
import { currentMission } from '../logic/orientation';
import { MissionMark } from './art/MissionMark';
import { StartArt } from './art/StartArt';

/**
 * Bestätigung, bevor ein vorhandener Spielstand ersetzt wird (Neues Spiel oder Direkteinstieg), mit Hinweis auf den
 * Export-Code. Startfokus auf „Abbrechen“; Abbrechen lässt den Spielstand unverändert.
 */
export function ConfirmReplace({ title, yesLabel, note, onYes, onCancel }: { title: string; yesLabel: string; /** Was trotzdem bleibt. */ note?: string; onYes: () => void; onCancel: () => void }) {
  return (
    <Modal title={title} onClose={onCancel}>
      <p>{ui('start.confirm.text')}</p>
      {note && <p>{note}</p>}
      <div className="row">
        <button className="btn primary" onClick={onYes}>
          {yesLabel}
        </button>
        <button className="btn" data-autofocus onClick={onCancel}>
          {ui('common.cancel')}
        </button>
      </div>
    </Modal>
  );
}

/** Wo es weitergeht: Hackername und Mission. Bei Missionen mit Vorwarnung und an ihrem Tor steht nur der Name. */
function WhereLine({ id }: { id: string }) {
  const { state } = useGame();
  const mission = currentMission(state);
  const shown = mission.sensitive ? null : mission;
  if (!shown && !state.name) return null;
  const text = !shown ? state.name : state.name ? ui('start.where', { name: state.name, mission: ui(shown.title) }) : ui(shown.title);
  return (
    <p id={id} className="start-where">
      {shown && <MissionMark mission={shown.id} size={24} />}
      <span>{text}</span>
    </p>
  );
}

export function StartScreen({
  onNew,
  onContinue,
  onSelect,
  onQuick,
  onLoaded,
  onHelp,
  pauseNote,
}: {
  onNew: () => void;
  onContinue: () => void;
  onSelect: () => void;
  /** Schnellstart „Hack in 60 Sekunden“, ohne Spielstand. */
  onQuick?: () => void;
  /** Spielstand per Code geladen: direkt ins Spiel, auch wenn vorher eine heikle Mission pausiert war. Sonst `onContinue`. */
  onLoaded?: () => void;
  /** „Hilfe für dich“ öffnen. */
  onHelp?: (opener: HTMLElement) => void;
  /** Klein unter dem Menü nach „Pause / Raus hier“. */
  pauseNote?: string;
}) {
  const { state, act, loadRejected, dismissLoadRejected } = useGame();
  const hasSave = state.beat >= 0;
  const [panel, setPanel] = useState<'none' | 'code' | 'adults' | 'confirm' | 'encyclopedia' | 'repo'>('none');
  const encButton = useRef<HTMLButtonElement>(null);
  const repoButton = useRef<HTMLButtonElement>(null);
  const extSrId = useId();
  const tabSrId = useId();
  const whereId = useId();
  const quickId = useId();
  const [backFromEncyclopedia, setBackFromEncyclopedia] = useState(false);
  useEffect(() => {
    if (backFromEncyclopedia && panel === 'none') encButton.current?.focus();
  }, [backFromEncyclopedia, panel]);
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const [loading, setLoading] = useState(false);

  const loadCode = async () => {
    if (loading) return;
    setLoading(true);
    try {
      const imported = await importCode(code);
      act({ type: 'load', state: imported });
      setError(null);
      if (onLoaded) onLoaded();
      else onContinue();
    } catch (e) {
      const detail = e instanceof InvalidCodeError && e.userFacing ? `${e.message} ` : '';
      setError(ui('start.code.error', { detail }));
    } finally {
      setLoading(false);
    }
  };

  // Lexikon als Vollbild-Ansicht: ohne Spielstand, legt nichts an und ändert nichts.
  if (panel === 'encyclopedia') {
    return (
      <EncyclopediaScreen
        onBack={() => {
          setBackFromEncyclopedia(true);
          setPanel('none');
        }}
      />
    );
  }

  return (
    <div className="start-page">
      <section className="start">
        {/* Logo statt Glitch-Schriftzug: Den Namen liest der Screenreader aus dem sr-only-Text, das SVG ist Zierde. */}
        <h1 className="title-logo">
          <span className="sr-only">whoami: Hacker</span>
          <Wordmark />
        </h1>
        <p className="subtitle">{ui('start.subtitle')}</p>
        <p className="muted">{ui('start.age')}</p>
        {loadRejected && (
          <div className="tip-box" role="status">
            <p>{ui('start.rejected')}</p>
            <button className="btn small" onClick={() => dismissLoadRejected()}>
              {ui('common.understood')}
            </button>
          </div>
        )}
        <nav className="start-menu" aria-label={ui('start.menu')}>
          {hasSave && (
            <div className="start-continue">
              <button className="btn primary" aria-describedby={whereId} onClick={onContinue}>
                {ui('start.continue')}
              </button>
              <WhereLine id={whereId} />
            </div>
          )}
          <button className={`btn ${hasSave ? '' : 'primary'}`} onClick={() => (hasSave ? setPanel('confirm') : onNew())}>
            {ui('start.new')}
          </button>
          {onQuick && (
            <div className="start-quick">
              <button className="btn" aria-describedby={quickId} onClick={onQuick}>
                {ui('quick.start')}
              </button>
              <p id={quickId}>{ui('quick.start.note')}</p>
            </div>
          )}
          <button className="btn" onClick={() => setPanel('code')}>
            {ui('start.loadCode')}
          </button>
          {/* Zweitrangig: Missionsauswahl und Lexikon nebeneinander, kleiner als die Hauptknöpfe. */}
          <div className="start-secondary">
            <button className="btn" onClick={onSelect}>
              {ui('start.missions')}
            </button>
            <button
              ref={encButton}
              className="btn"
              onClick={() => {
                setBackFromEncyclopedia(false);
                setPanel('encyclopedia');
              }}
            >
              {ui('enc.start')}
            </button>
          </div>
          <button className="btn link" onClick={() => setPanel('adults')}>
            {ui('start.adults')}
          </button>
        </nav>
        {onHelp && (
          <button type="button" className="btn small personal-help-btn" aria-haspopup="dialog" onClick={(e) => onHelp(e.currentTarget)}>
            <UiIcon name="heart" />
            {ui('guard.help')}
          </button>
        )}
        {pauseNote && <p className="muted small">{pauseNote}</p>}
        {/* Unscheinbar oben rechts, wie auf vielen Projektseiten üblich. Der echte Link steht erst im Hinweis. */}
        <button
          ref={repoButton}
          type="button"
          className="repo-corner"
          aria-label={ui('start.repo')}
          aria-describedby={extSrId}
          title={ui('start.repo')}
          onClick={() => setPanel('repo')}
        >
          <GithubMark />
        </button>
        <span id={extSrId} className="sr-only">
          {ui('start.repo.sr')}
        </span>

        {panel === 'repo' && (
          <LeaveDialog url={REPO_URL} host="github.com" onClose={() => setPanel('none')} returnFocus={repoButton.current}>
            <p className="muted">{ui('start.repo.source')}</p>
          </LeaveDialog>
        )}

        {panel === 'confirm' && (
          <ConfirmReplace title={ui('start.confirm.title')} yesLabel={ui('start.confirm.yes')} onYes={onNew} onCancel={() => setPanel('none')} />
        )}

        {panel === 'code' && (
          <Modal title={ui('start.code.title')} onClose={() => setPanel('none')}>
            <label htmlFor="code-input">{ui('start.code.label')}</label>
            <textarea id="code-input" rows={4} maxLength={65536} value={code} onChange={(e) => setCode(e.target.value)} />
            {error && (
              <p className="error" role="alert">
                ⚠ {error}
              </p>
            )}
            <div className="row">
              <button className="btn primary" onClick={() => void loadCode()} disabled={!code.trim() || loading}>
                {ui('start.code.load')}
              </button>
              <button className="btn" onClick={() => setPanel('none')}>
                {ui('common.cancel')}
              </button>
            </div>
          </Modal>
        )}

        {panel === 'adults' && (
          <Modal title={ADULTS.title} onClose={() => setPanel('none')} focusTitle>
            <LogoLockup />
            <p>{ADULTS.intro}</p>
            <h3>{ADULTS.learn.title}</h3>
            <ul>
              {ADULTS.learn.items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <h3>{ADULTS.quick.title}</h3>
            {ADULTS.quick.paragraphs.map((x) => (
              <p key={x}>{x}</p>
            ))}
            <h3>{ADULTS.kodex.title}</h3>
            <ol>
              {ADULTS.kodex.items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ol>
            <p>{ADULTS.kodex.note}</p>
            <h3>{ADULTS.privacy.title}</h3>
            <p>{ADULTS.privacy.text}</p>
            <p>
              <strong>{ADULTS.fiction}</strong>
            </p>
            <h3>{ADULTS.sensitive.title}</h3>
            <p>
              <strong>{ADULTS.sensitive.review}</strong>
            </p>
            {ADULTS.sensitive.sections.map((s) => (
              <section key={s.title}>
                <h4>{s.title}</h4>
                {s.paragraphs.map((p) => (
                  <p key={p}>{p}</p>
                ))}
              </section>
            ))}
            <h3>{ADULTS.age.title}</h3>
            <p>{ADULTS.age.text}</p>
            <h3>{ADULTS.talk.title}</h3>
            <ul>
              {ADULTS.talk.items.map((x) => (
                <li key={x}>{x}</li>
              ))}
            </ul>
            <p>{ui('enc.adultsNote')}</p>
            <h3>{ADULTS.feeds.title}</h3>
            <p>{ADULTS.feeds.intro}</p>
            <ul>
              <Sourced items={ADULTS.feeds.settings} tabSrId={tabSrId} />
            </ul>
            <h4>{ADULTS.feeds.lawTitle}</h4>
            <ul>
              <Sourced items={ADULTS.feeds.law} tabSrId={tabSrId} />
            </ul>
            <p className="muted">{ADULTS.feeds.checked}</p>
            <h3>{ADULTS.help.title}</h3>
            <p>{ADULTS.help.text}</p>
            <h3>{ADULTS.legal.title}</h3>
            <p className="muted">{ADULTS.legal.text}</p>
            <h3>{ADULTS.feedback.title}</h3>
            <p>{ADULTS.feedback.text}</p>
            <ul>
              <li>
                <a className="ext-link" aria-describedby={tabSrId} href={ISSUES_URL} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
                  {ADULTS.feedback.issuesLabel}
                  <span className="ext-mark" aria-hidden="true">
                    {' '}
                    {ui('enc.external')}
                  </span>
                </a>
              </li>
              <li>
                <a className="ext-link" aria-describedby={tabSrId} href={REPO_URL} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
                  {ADULTS.feedback.repoLabel}
                  <span className="ext-mark" aria-hidden="true">
                    {' '}
                    {ui('enc.external')}
                  </span>
                </a>
              </li>
            </ul>
            <span id={tabSrId} className="sr-only">
              {ui('enc.externalSr')}
            </span>
            <button className="btn" onClick={() => setPanel('none')}>
              {ui('common.close')}
            </button>
          </Modal>
        )}
      </section>
      <div className="start-scene">
        <StartArt />
      </div>
      <div className="start-sides">
        <StartArt />
      </div>
    </div>
  );
}

/** Aussagen der Elternseite mit ihren Quellen als Links in einem neuen Tab. */
function Sourced({ items, tabSrId }: { items: typeof ADULTS.feeds.law; tabSrId: string }) {
  return items.map((x) => (
    <li key={x.text}>
      {x.text}{' '}
      {x.sources.map((s) => (
        <span key={s.url}>
          <a className="ext-link" aria-describedby={tabSrId} href={s.url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer">
            {s.label}
            <span className="ext-mark" aria-hidden="true">
              {' '}
              {ui('enc.external')}
            </span>
          </a>{' '}
        </span>
      ))}
    </li>
  ));
}

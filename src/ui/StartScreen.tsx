import { useEffect, useRef, useState } from 'react';
import { useGame } from '../engine/GameContext';
import { importCode } from '../engine/persistence';
import { InvalidCodeError } from '../logic/saveCodec';
import { ADULTS } from '../content/de/adults';
import { Modal } from './Modal';
import { EncyclopediaScreen } from './encyclopedia/Encyclopedia';
import { ui } from '../logic/text';

export function StartScreen({ onNew, onContinue }: { onNew: () => void; onContinue: () => void }) {
  const { state, act, loadRejected, dismissLoadRejected } = useGame();
  const hasSave = state.beat >= 0;
  const [panel, setPanel] = useState<'none' | 'code' | 'adults' | 'confirm' | 'encyclopedia'>('none');
  const encButton = useRef<HTMLButtonElement>(null);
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
      act({ type: 'load', state: await importCode(code) });
      setError(null);
      onContinue();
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
    <section className="start">
      <h1 className="title glitch" data-text="whoami: Hacker">
        whoami: Hacker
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
          <button className="btn primary" onClick={onContinue}>
            {ui('start.continue')}
          </button>
        )}
        <button className={`btn ${hasSave ? '' : 'primary'}`} onClick={() => (hasSave ? setPanel('confirm') : onNew())}>
          {ui('start.new')}
        </button>
        <button className="btn" onClick={() => setPanel('code')}>
          {ui('start.loadCode')}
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
        <button className="btn link" onClick={() => setPanel('adults')}>
          {ui('start.adults')}
        </button>
      </nav>

      {panel === 'confirm' && (
        <Modal title={ui('start.confirm.title')} onClose={() => setPanel('none')}>
          <p>{ui('start.confirm.text')}</p>
          <div className="row">
            <button className="btn primary" onClick={onNew}>
              {ui('start.confirm.yes')}
            </button>
            <button className="btn" data-autofocus onClick={() => setPanel('none')}>
              {ui('common.cancel')}
            </button>
          </div>
        </Modal>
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
        <Modal title={ADULTS.title} onClose={() => setPanel('none')}>
          <p>{ADULTS.intro}</p>
          <h3>{ADULTS.learn.title}</h3>
          <ul>
            {ADULTS.learn.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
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
          <h3>{ADULTS.age.title}</h3>
          <p>{ADULTS.age.text}</p>
          <h3>{ADULTS.talk.title}</h3>
          <ul>
            {ADULTS.talk.items.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
          <p>{ui('enc.adultsNote')}</p>
          <h3>{ADULTS.help.title}</h3>
          <p>{ADULTS.help.text}</p>
          <h3>{ADULTS.legal.title}</h3>
          <p className="muted">{ADULTS.legal.text}</p>
          <button className="btn" onClick={() => setPanel('none')}>
            {ui('common.close')}
          </button>
        </Modal>
      )}
    </section>
  );
}

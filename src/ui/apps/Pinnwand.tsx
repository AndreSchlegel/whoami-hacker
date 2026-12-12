import { useRef, useState } from 'react';
import { useGame } from '../../engine/GameContext';
import { CLUES } from '../../content/de/clues';
import { useT } from '../useT';
import { ui } from '../../logic/text';

interface Token {
  key: number;
  text: string;
}

export function PinnwandApp() {
  const { state, act } = useGame();
  const t = useT();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [extra, setExtra] = useState('');
  const [nextKey, setNextKey] = useState(1);
  const solved = state.flags.includes('login.success');
  const candidate = tokens.map((x) => x.text).join('');
  const attempts = state.attempts;
  const last = attempts[attempts.length - 1];

  const builderRef = useRef<HTMLDivElement>(null);
  const removeToken = (key: number) => {
    setTokens((ts) => ts.filter((x) => x.key !== key));
    // Das ×-Knöpfchen verschwindet: Fokus auf den Baukasten, nicht auf <body>.
    builderRef.current?.focus();
  };

  const add = (text: string) => {
    if (!text) return;
    setTokens((ts) => [...ts, { key: nextKey, text }]);
    setNextKey((k) => k + 1);
  };

  return (
    <div className="pinnwand">
      <section aria-label={ui('pinn.cluesAria')}>
        <h3>{ui('pinn.clues')}</h3>
        {state.clues.length === 0 && <p className="muted">{ui('pinn.noClues')}</p>}
        <ul className="cards">
          {state.clues.map((id) => {
            const c = CLUES[id];
            if (!c) return null;
            return (
              <li
                key={id}
                className="card"
                draggable
                onDragStart={(e) => e.dataTransfer.setData('text/plain', c.token)}
              >
                <strong>{c.label}</strong>
                <span className="muted small">{ui('pinn.source', { source: c.source })}</span>
                <button className="btn small" disabled={solved} onClick={() => add(c.token)} aria-label={ui('pinn.addAria', { label: c.label })}>
                  {ui('pinn.add')}
                </button>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label={ui('pinn.builder')}>
        <h3>{ui('pinn.builder')}</h3>
        <div
          className="builder"
          ref={builderRef}
          tabIndex={-1}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            add(e.dataTransfer.getData('text/plain'));
          }}
        >
          {tokens.length === 0 && <span className="muted">{ui('pinn.builderHint')}</span>}
          {tokens.map((tok) => (
            <span key={tok.key} className="token mono">
              {tok.text}
              <button
                className="token-remove"
                aria-label={ui('pinn.removeAria', { text: tok.text })}
                onClick={() => removeToken(tok.key)}
              >
                ×
              </button>
            </span>
          ))}
        </div>
        <form
          className="row"
          onSubmit={(e) => {
            e.preventDefault();
            add(extra.trim());
            setExtra('');
          }}
        >
          <label htmlFor="builder-extra">{ui('pinn.extraLabel')}</label>
          <input id="builder-extra" maxLength={100} value={extra} onChange={(e) => setExtra(e.target.value)} size={8} autoComplete="off" />
          <button className="btn small" type="submit" disabled={!extra.trim()}>
            {ui('pinn.extraAdd')}
          </button>
        </form>
        <p role="status">
          {ui('pinn.attempt')} <strong className="mono">{candidate || '–'}</strong>
        </p>
        {last && !solved && (
          <p className={last.result === 'near' ? 'warn-text' : 'error'} role="alert">
            {last.result === 'near' ? '≈' : '✖'} {t(`pw.${last.code}`)}
          </p>
        )}
        <div className="row">
          <button
            className="btn primary"
            disabled={!candidate || solved}
            onClick={() => act({ type: 'attemptPassword', candidate })}
          >
            {ui('pinn.try')}
          </button>
          <button className="btn" disabled={tokens.length === 0} onClick={() => {
              setTokens([]);
              builderRef.current?.focus();
            }}>
            {ui('pinn.clear')}
          </button>
        </div>
        {solved && <p className="success">{ui('pinn.success')}</p>}
      </section>

      {attempts.length > 0 && (
        <section aria-label={ui('pinn.attemptsAria')}>
          <h3>{ui('pinn.attempts')}</h3>
          <ul className="attempts">
            {attempts
              .filter((a) => a.result !== 'repeat')
              .map((a, i) => (
                <li key={i}>
                  {a.key ? <span className="mono">{a.key}</span> : <span className="muted">{t(`attempt.cat.${a.code}`)}</span>}{' '}
                  {ui(a.result === 'success' ? 'pinn.result.success' : a.result === 'near' ? 'pinn.result.near' : 'pinn.result.fail')}
                </li>
              ))}
          </ul>
        </section>
      )}
    </div>
  );
}

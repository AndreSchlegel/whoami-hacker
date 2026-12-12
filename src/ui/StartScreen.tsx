import { useState } from 'react';
import { useGame } from '../engine/GameContext';
import { importCode } from '../engine/persistence';
import { InvalidCodeError } from '../logic/saveCodec';
import { ADULTS } from '../content/de/adults';
import { Modal } from './Modal';

export function StartScreen({ onNew, onContinue }: { onNew: () => void; onContinue: () => void }) {
  const game = useGame() as ReturnType<typeof useGame> & { loadRejected?: boolean; dismissLoadRejected?: () => void };
  const { state, act } = game;
  const loadRejected = game.loadRejected ?? false;
  const hasSave = state.beat >= 0;
  const [panel, setPanel] = useState<'none' | 'code' | 'adults' | 'confirm'>('none');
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
      setError(`${detail}Dieser Code konnte nicht gelesen werden. Prüf, ob du ihn vollständig kopiert hast. Dein bisheriger Spielstand bleibt unverändert.`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <section className="start">
      <h1 className="title glitch" data-text="whoami: Hacker">
        whoami: Hacker
      </h1>
      <p className="subtitle">Ein Spiel über Computer, Netze – und die Frage, wer du im Netz bist.</p>
      <p className="muted">Ab 10 Jahren. Den Einstieg am besten gemeinsam mit einer erwachsenen Person spielen.</p>
      {loadRejected && (
        <div className="tip-box" role="status">
          <p>Dein letzter Spielstand konnte nicht geladen werden. Wir haben eine Sicherung aufgehoben.</p>
          <button className="btn small" onClick={() => game.dismissLoadRejected?.()}>
            Verstanden
          </button>
        </div>
      )}
      <nav className="start-menu" aria-label="Hauptmenü">
        {hasSave && (
          <button className="btn primary" onClick={onContinue}>
            Weiterspielen
          </button>
        )}
        <button className={`btn ${hasSave ? '' : 'primary'}`} onClick={() => (hasSave ? setPanel('confirm') : onNew())}>
          Neues Spiel
        </button>
        <button className="btn" onClick={() => setPanel('code')}>
          Code laden
        </button>
        <button className="btn link" onClick={() => setPanel('adults')}>
          Für Erwachsene
        </button>
      </nav>

      {panel === 'confirm' && (
        <Modal title="Neues Spiel?" onClose={() => setPanel('none')}>
          <p>Dein bisheriger Spielstand wird dabei überschrieben. Wenn du ihn behalten willst, kopier vorher in den Einstellungen deinen Export-Code.</p>
          <div className="row">
            <button className="btn primary" onClick={onNew}>
              Ja, neu anfangen
            </button>
            <button className="btn" data-autofocus onClick={() => setPanel('none')}>
              Abbrechen
            </button>
          </div>
        </Modal>
      )}

      {panel === 'code' && (
        <Modal title="Spielstand laden" onClose={() => setPanel('none')}>
          <label htmlFor="code-input">Füge deinen Export-Code ein:</label>
          <textarea id="code-input" rows={4} maxLength={65536} value={code} onChange={(e) => setCode(e.target.value)} />
          {error && (
            <p className="error" role="alert">
              ⚠ {error}
            </p>
          )}
          <div className="row">
            <button className="btn primary" onClick={() => void loadCode()} disabled={!code.trim() || loading}>
              Laden
            </button>
            <button className="btn" onClick={() => setPanel('none')}>
              Abbrechen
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
          <h3>{ADULTS.help.title}</h3>
          <p>{ADULTS.help.text}</p>
          <h3>{ADULTS.legal.title}</h3>
          <p className="muted">{ADULTS.legal.text}</p>
          <button className="btn" onClick={() => setPanel('none')}>
            Schließen
          </button>
        </Modal>
      )}
    </section>
  );
}

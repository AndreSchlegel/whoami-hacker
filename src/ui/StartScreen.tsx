import { useState } from 'react';
import { useGame } from '../engine/GameContext';
import { importCode } from '../engine/persistence';
import { Modal } from './Modal';

export function StartScreen({ onNew, onContinue }: { onNew: () => void; onContinue: () => void }) {
  const { state, act } = useGame();
  const hasSave = state.beat >= 0;
  const [panel, setPanel] = useState<'none' | 'code' | 'adults' | 'confirm'>('none');
  const [code, setCode] = useState('');
  const [error, setError] = useState<string | null>(null);

  const loadCode = () => {
    try {
      act({ type: 'load', state: importCode(code) });
      setError(null);
      onContinue();
    } catch {
      setError('Dieser Code konnte nicht gelesen werden. Prüf, ob du ihn vollständig kopiert hast. Dein bisheriger Spielstand bleibt unverändert.');
    }
  };

  return (
    <section className="start">
      <h1 className="title glitch" data-text="whoami: Hacker">
        whoami: Hacker
      </h1>
      <p className="subtitle">Ein Spiel über Computer, Netze – und die Frage, wer du im Netz bist.</p>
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
            <button className="btn primary" onClick={loadCode} disabled={!code.trim()}>
              Laden
            </button>
            <button className="btn" onClick={() => setPanel('none')}>
              Abbrechen
            </button>
          </div>
        </Modal>
      )}

      {panel === 'adults' && (
        <Modal title="Für Eltern und Lehrkräfte" onClose={() => setPanel('none')}>
          <p>
            <strong>whoami: Hacker</strong> ist ein Lernspiel für 10- bis 16-Jährige. Spieler:innen werden Teil eines
            fiktiven White-Hat-Hackerkollektivs und lernen dabei, wie Computer, Netze und Passwörter funktionieren – und
            wie man sich selbst schützt.
          </p>
          <ul>
            <li>Gehackt wird im Spiel nur mit ausdrücklicher Erlaubnis und an erfundenen Testsystemen.</li>
            <li>Das Spiel speichert nichts auf Servern und überträgt keine Daten. Der Spielstand bleibt im Browser.</li>
            <li>Keine Werbung, keine Käufe, keine Belohnungen für tägliches Spielen.</li>
          </ul>
          <p className="muted">Prototyp – ausführliche Infos zu Lernzielen folgen.</p>
          <button className="btn" onClick={() => setPanel('none')}>
            Schließen
          </button>
        </Modal>
      )}
    </section>
  );
}

import { useGame } from '../engine/GameContext';
import { activeHost } from '../logic/login';
import { ui } from '../logic/text';
import { boxCommand, ownStateOf, ownView } from '../logic/uebungskiste';
import { requestOpenApp } from './bridge';

/**
 * Hinweis in Dateien, Netzwerkkarte und Kryptolabor ohne Sitzung (remote-login, design.md D7): Du bist auf deinem
 * Laptop. Mit laufendem Auftrag nennt er das Gerät und öffnet auf Wunsch den Passwort-Manager. Ohne Auftrag zeigt er den Weg zur
 * Übungskiste, wenn sie offen ist.
 */
export function LoginNeeded() {
  const { state } = useGame();
  const host = activeHost(state.access);
  const box = host ? null : ownView(ownStateOf(state));
  if (box)
    return (
      <div className="login-needed">
        <p className="muted">
          {ui('box.remote')} <code>{boxCommand(box)}</code>
        </p>
      </div>
    );
  return (
    <div className="login-needed">
      <p className="muted">{host ? ui('term.login.needed', { host }) : ui('term.login.noTask')}</p>
      {host && state.apps.includes('pwmanager') && (
        <button type="button" className="btn small" onClick={() => requestOpenApp('pwmanager')}>
          {ui('term.login.openManager')}
        </button>
      )}
    </div>
  );
}

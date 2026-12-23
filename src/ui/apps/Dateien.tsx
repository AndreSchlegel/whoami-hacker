import { useState } from 'react';
import { LoginNeeded } from '../LoginNeeded';
import { useGame } from '../../engine/GameContext';
import { ui } from '../../logic/text';
import { displayPath, findNode, listDir, readFile } from '../../logic/fs';
import { HOSTS } from '../../content/de/agpc';
import { FileLineView } from './FileText';
import { UiIcon } from '../AppIcon';

/**
 * App „Dateien“ (design.md A6): zeigt den Ordner, in dem das Terminal gerade steht. Jede Aktion schickt den
 * gleichwertigen Befehl durch denselben Terminal-Runner und zeigt ihn an, damit es nur eine Wahrheit gibt und die
 * Ereignisse identisch sind. „Versteckte anzeigen“ gibt es erst, nachdem `ls -a` etwas Verstecktes gezeigt hat.
 */
export function DateienApp() {
  const { state, act } = useGame();
  const [lastCmd, setLastCmd] = useState<string | null>(null);
  const [opened, setOpened] = useState<string | null>(null);
  const [showHidden, setShowHidden] = useState(false);
  const [lockedMsg, setLockedMsg] = useState<string | null>(null);
  const remote = state.remote;
  const host = remote ? HOSTS[remote.host] : undefined;
  if (!remote || !host) return <LoginNeeded />;

  const canHidden = state.flags.includes('terminal:ls-a');
  const entries = listDir(host.root, remote.cwd, remote.granted, canHidden && showHidden, state.flags);
  const run = (cmd: string) => {
    setLastCmd(cmd);
    act({ type: 'terminalRun', raw: cmd });
  };
  const openEntry = (name: string, type: 'dir' | 'file' | 'locked', path: string) => {
    setLockedMsg(null);
    if (type === 'file') {
      setOpened(path);
      run(`cat ${name}`);
      return;
    }
    run(`cd ${name}`);
    setOpened(null);
    // Derselbe Satz wie im Terminal; das Schloss ist hier ein Symbol statt des Schriftzeichens.
    if (type === 'locked') setLockedMsg(ui('term.denied', { path: displayPath(path, host.home) }).replace(/^🔒 /u, ''));
  };
  const lines = opened ? readFile(host.root, opened, remote.granted, state.flags) : null;
  const openedName = opened ? findNode(host.root, opened)?.name : null;

  return (
    <div className="dateien">
      <p className="dateien-path mono">
        <span className="sr-only">{ui('dateien.where')} </span>
        {host.id}:{displayPath(remote.cwd, host.home)}
      </p>
      <div className="dateien-bar">
        <button
          type="button"
          className="btn small"
          disabled={remote.cwd === '/'}
          onClick={() => {
            setOpened(null);
            setLockedMsg(null);
            run('cd ..');
          }}
        >
          ⬆ {ui('dateien.up')}
        </button>
        {canHidden && (
          <label className="inline">
            <input type="checkbox" checked={showHidden} onChange={(e) => setShowHidden(e.target.checked)} /> {ui('dateien.hidden')}
          </label>
        )}
      </div>
      {canHidden && <p className="muted small">{ui('dateien.hiddenNote')}</p>}
      <ul className="dateien-list" aria-label={ui('dateien.list')}>
        {entries.length === 0 && <li className="muted">{ui('term.empty')}</li>}
        {entries.map((e) => (
          <li key={e.path}>
            <button type="button" className={`dateien-entry ${opened === e.path ? 'active' : ''}`} onClick={() => openEntry(e.name, e.type, e.path)}>
              <UiIcon name={e.type === 'file' ? 'file' : e.type === 'locked' ? 'lock' : 'folder'} />
              {e.name}
              {e.type === 'locked' && <span className="sr-only"> ({ui('dateien.locked')})</span>}
            </button>
          </li>
        ))}
      </ul>
      {lockedMsg && (
        <p className="tip-box" role="status">
          <UiIcon name="lock" /> {lockedMsg}
        </p>
      )}
      {lines && (
        <section className="dateien-file mono" aria-label={openedName ?? ''}>
          {lines.map((l, i) => (
            <div key={i}>
              <FileLineView line={l} />
            </div>
          ))}
        </section>
      )}
      {lastCmd && (
        <p className="dateien-cmd" role="status">
          {ui('dateien.cmd')} <code>{lastCmd}</code>
        </p>
      )}
    </div>
  );
}

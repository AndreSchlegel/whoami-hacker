import type { ReactNode } from 'react';
import { ui } from '../logic/text';
import { Modal } from './Modal';

/**
 * Hinweis „Du verlässt das Spiel“ vor einem externen Link (Lexikon design.md, D5). Erst hier steht der echte Link
 * (`<a target="_blank" rel="noopener noreferrer">`), kein `window.open`. Der Fokus startet auf „Abbrechen“.
 */
export function LeaveDialog({
  url,
  host,
  onClose,
  returnFocus,
  children,
}: {
  url: string;
  host: string;
  onClose: () => void;
  /** Wohin der Fokus beim Schließen zurückkehrt (Safari fokussiert angeklickte Knöpfe nicht, siehe Modal). */
  returnFocus?: HTMLElement | null;
  children?: ReactNode;
}) {
  return (
    <Modal title={ui('enc.dialog.title')} onClose={onClose} className="ext-dialog" returnFocus={returnFocus}>
      <p>{ui('enc.dialog.target')}</p>
      <p className="ext-host">{host}</p>
      {children}
      <p>{ui('enc.dialog.text')}</p>
      <div className="row">
        <button type="button" className="btn" data-autofocus onClick={onClose}>
          {ui('common.cancel')}
        </button>
        <a className="btn primary" href={url} target="_blank" rel="noopener noreferrer" referrerPolicy="no-referrer" onClick={onClose}>
          {ui('enc.dialog.open')}
        </a>
      </div>
    </Modal>
  );
}

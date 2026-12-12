import { useId, useState } from 'react';
import type { ExternalLink as Link } from '../../content/de/encyclopedia';
import { isAllowedLink, linkHost } from '../../content/de/encyclopedia/links';
import { ui } from '../../logic/text';
import { Modal } from '../Modal';

/**
 * Externer Link im Lexikon (design.md, D5): Im Artikel steht nur ein Knopf. Erst der Hinweis „Du verlässt das Spiel“
 * enthält den echten Link (`<a target="_blank" rel="noopener noreferrer">`). Kein `window.open`, keine Navigation per Skript.
 * Der Fokus startet auf „Abbrechen“; Abbrechen, Escape und „Seite öffnen“ schließen den Hinweis, der Fokus kehrt zum Knopf zurück.
 */
export function ExternalLink({ link }: { link: Link }) {
  const [open, setOpen] = useState(false);
  const srId = useId();
  const audience = ui(`enc.audience.${link.audience}`);
  // Zweite Sicherung zur Laufzeit: ein Link außerhalb der Whitelist wird nie anklickbar.
  if (!isAllowedLink(link.url)) return null;
  return (
    <>
      <button type="button" className="ext-link" aria-describedby={srId} onClick={() => setOpen(true)}>
        {link.label}
        <span className="ext-mark" aria-hidden="true">
          {' '}
          {ui('enc.external')}
        </span>
      </button>
      <span id={srId} className="sr-only">
        {ui('enc.externalSr')}
      </span>{' '}
      <span className="muted small">
        {link.source} · {audience}
      </span>
      {open && (
        <Modal title={ui('enc.dialog.title')} onClose={() => setOpen(false)} className="ext-dialog">
          <p>{ui('enc.dialog.target')}</p>
          <p className="ext-host">{linkHost(link.url)}</p>
          <p className="muted">{ui('enc.dialog.source', { source: link.source, audience })}</p>
          <p>{ui('enc.dialog.text')}</p>
          <div className="row">
            <button type="button" className="btn" data-autofocus onClick={() => setOpen(false)}>
              {ui('common.cancel')}
            </button>
            <a
              className="btn primary"
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              referrerPolicy="no-referrer"
              onClick={() => setOpen(false)}
            >
              {ui('enc.dialog.open')}
            </a>
          </div>
        </Modal>
      )}
    </>
  );
}

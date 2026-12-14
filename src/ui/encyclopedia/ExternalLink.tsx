import { useId, useRef, useState } from 'react';
import type { ExternalLink as Link } from '../../content/de/encyclopedia';
import { isAllowedLink, linkHost } from '../../content/de/encyclopedia/links';
import { ui } from '../../logic/text';
import { LeaveDialog } from '../LeaveDialog';

/**
 * Externer Link im Lexikon (design.md, D5): Im Artikel steht nur ein Knopf. Erst der Hinweis „Du verlässt das Spiel“
 * enthält den echten Link (`<a target="_blank" rel="noopener noreferrer">`). Kein `window.open`, keine Navigation per Skript.
 * Der Fokus startet auf „Abbrechen“; Abbrechen, Escape und „Seite öffnen“ schließen den Hinweis, der Fokus kehrt zum Knopf zurück.
 */
export function ExternalLink({ link }: { link: Link }) {
  const [open, setOpen] = useState(false);
  const srId = useId();
  const button = useRef<HTMLButtonElement>(null);
  const audience = ui(`enc.audience.${link.audience}`);
  // Zweite Sicherung zur Laufzeit: ein Link außerhalb der Whitelist wird nie anklickbar.
  if (!isAllowedLink(link.url)) return null;
  return (
    <>
      <button ref={button} type="button" className="ext-link" aria-describedby={srId} onClick={() => setOpen(true)}>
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
        <LeaveDialog url={link.url} host={linkHost(link.url)} onClose={() => setOpen(false)} returnFocus={button.current}>
          <p className="muted">{ui('enc.dialog.source', { source: link.source, audience })}</p>
        </LeaveDialog>
      )}
    </>
  );
}

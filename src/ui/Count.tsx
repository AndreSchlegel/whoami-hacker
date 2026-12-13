import { ui } from '../logic/text';

/**
 * Zahl ungelesener Nachrichten bzw. Mails am Symbol (attention-highlight, design.md D5): ruhige Pille ohne Rot,
 * ohne Animation, ab 10 „9+“, ohne „0“. Für Screenreader steht die Zahl im Namen des Symbols (`unreadLabel`).
 */
export function Count({ n }: { n: number }) {
  if (n <= 0) return null;
  return (
    <span className="count" aria-hidden="true">
      {n >= 10 ? '9+' : String(n)}
    </span>
  );
}

/** Zahl in Worten für den zugänglichen Namen, z. B. „3 ungelesene Nachrichten“; ohne Ungelesenes leer. */
export function unreadLabel(kind: 'message' | 'mail', n: number): string {
  if (n <= 0) return '';
  const key =
    kind === 'mail' ? (n === 1 ? 'desktop.unreadMail.one' : 'desktop.unreadMail.many') : n === 1 ? 'desktop.unread.one' : 'desktop.unread.many';
  return ui(key, { n: String(n) });
}

/**
 * Zerlegt den Erlaubnis-Text einer Mail für die Karte mit zwei Seiten (`ui/PermissionCard.tsx`). Kein Wort ändert sich:
 * `joinPermission(parsePermission(text))` ergibt genau den Ausgangstext.
 */
export interface Permission {
  /** Erste Zeile, wenn sie mit „ERLAUBNIS“ beginnt. */
  head: string | null;
  /** Wahr, wenn der Text selbst mit „Erlaubt:“ überschreibt. */
  allowedLead: boolean;
  /** Zeilen, je Zeile die Sätze. */
  allowed: string[][];
  forbidden: string[];
  /** Zeilen nach „Nicht erlaubt: …“, etwa „Die Freigabe endet mit dem Auftrag.“ */
  closing: string[];
}

const ALLOWED = 'Erlaubt: ';
const FORBIDDEN = 'Nicht erlaubt: ';
const sentences = (line: string) => line.split(/(?<=[.!?]) (?=[A-ZÄÖÜ„])/u);

/** `null`, wenn der Text keine Zeile „Nicht erlaubt: …“ hat; er wird dann unverändert gezeigt. */
export function parsePermission(text: string): Permission | null {
  const lines = text.split('\n');
  const cut = lines.findIndex((l) => l.startsWith(FORBIDDEN));
  if (cut < 0) return null;
  const head = lines[0].startsWith('ERLAUBNIS') ? lines[0] : null;
  const allowed = lines.slice(head === null ? 0 : 1, cut);
  if (allowed.length === 0) return null;
  const allowedLead = allowed[0].startsWith(ALLOWED);
  if (allowedLead) allowed[0] = allowed[0].slice(ALLOWED.length);
  return { head, allowedLead, allowed: allowed.map(sentences), forbidden: sentences(lines[cut].slice(FORBIDDEN.length)), closing: lines.slice(cut + 1) };
}

export function joinPermission(p: Permission): string {
  return [
    ...(p.head === null ? [] : [p.head]),
    (p.allowedLead ? ALLOWED : '') + p.allowed.map((l) => l.join(' ')).join('\n'),
    FORBIDDEN + p.forbidden.join(' '),
    ...p.closing,
  ].join('\n');
}

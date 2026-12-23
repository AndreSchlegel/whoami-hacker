/**
 * Reine Krypto-Logik für Mission 4 (design.md A4). Keine echte Kryptografie, kein Zufall, keine Zeit und keine
 * Netzwerk-API: Caesar-Verschiebung, Buchstaben zählen, eine Übungs-Prüfsumme (FNV-1a, 32 Bit) und das Postfach der
 * Kiste je Stil. Nachschlagen nur über `Map` bzw. eigene Schlüssel.
 */
import type { CryptoState, FsNode, InboxMailDef, MailSign, Style } from '../engine/types';
import { INBOX_IDS, KISTE_INBOX } from '../content/de/postfach';
import { CRYPTO_FILE_IDS } from '../content/de/uebergabe';

/** Leerer Krypto-Zustand (beim Verbinden bzw. vor der ersten Aktion). */
export const EMPTY_CRYPTO: CryptoState = { verified: [], decrypted: [], marked: [] };

/** Verschiebt die Buchstaben A–Z (groß und klein) um `n` Stellen nach vorn; alles andere bleibt (auch Umlaute). */
export function caesarShift(text: string, n: number): string {
  const k = ((Math.trunc(n) % 26) + 26) % 26;
  return text.replace(/[A-Za-z]/g, (c) => {
    const base = c <= 'Z' ? 65 : 97;
    return String.fromCharCode(((c.charCodeAt(0) - base + k) % 26) + base);
  });
}

/** Buchstaben (A–Z, ohne Beachtung der Schreibweise) mit Anzahl, häufigste zuerst, bei Gleichstand alphabetisch. */
export function frequencies(text: string): Array<{ letter: string; count: number }> {
  const counts = new Map<string, number>();
  for (const c of text.toUpperCase()) if (c >= 'A' && c <= 'Z') counts.set(c, (counts.get(c) ?? 0) + 1);
  return [...counts.entries()].map(([letter, count]) => ({ letter, count })).sort((a, b) => b.count - a.count || a.letter.localeCompare(b.letter));
}

/** Übungs-Prüfsumme: FNV-1a über die Zeichen, 32 Bit, als `XXXX-XXXX` (8 Hex-Ziffern, groß). Deterministisch und synchron. */
export function practiceChecksum(text: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  const hex = h.toString(16).toUpperCase().padStart(8, '0');
  return `${hex.slice(0, 4)}-${hex.slice(4)}`;
}

/** Format einer Prüfsumme (Groß- und Kleinschreibung egal). */
export const CHECKSUM_FORMAT = /^[0-9A-F]{4}-[0-9A-F]{4}$/i;

/** Prüfsumme einer Datei: feste Übungs-Prüfsumme erfundener Dateien, sonst aus dem Text berechnet. */
export function fileChecksum(node: FsNode): string {
  return node.blob?.checksum ?? practiceChecksum((node.lines ?? []).map((l) => l.text).join('\n'));
}

/** Zeichenkette der Datei als ein Text (für Häufigkeit). */
export const fileText = (node: FsNode): string => (node.lines ?? []).map((l) => l.text).join('\n');

const STYLE_RANK: Record<Style, number> = { user: 0, admin: 1, root: 2 };

/** Mails im Postfach der Kiste, die im Stil sichtbar sind (IDs bleiben bei einem Stilwechsel gleich). */
export function visibleInbox(style: Style): InboxMailDef[] {
  return KISTE_INBOX.mails.filter((m) => STYLE_RANK[m.minStyle] <= STYLE_RANK[style]);
}

/** Sind alle im Stil sichtbaren Phishing-Mails markiert? */
export function isPhishingDone(style: Style, marked: readonly string[]): boolean {
  return visibleInbox(style)
    .filter((m) => m.phishing)
    .every((m) => marked.includes(m.id));
}

/** Die vier Warnzeichen in der Reihenfolge des Handbuchs. */
export const MAIL_SIGNS: readonly MailSign[] = ['absender', 'link', 'druck', 'daten'];

/** Starke Zeichen: Schon eins davon reicht. Druck allein beweist nichts. */
export const isStrongSign = (sign: MailSign): boolean => sign !== 'druck';

/**
 * Passen die gewählten Gründe zu einer Phishing-Mail? `found`: mindestens ein zutreffendes starkes Zeichen,
 * `pressure`: von den zutreffenden nur Druck, `none`: keins trifft zu.
 */
export function judgeSigns(mail: InboxMailDef, chosen: readonly MailSign[]): 'found' | 'pressure' | 'none' {
  const right = chosen.filter((s) => mail.signs.includes(s));
  return right.some(isStrongSign) ? 'found' : right.length ? 'pressure' : 'none';
}

/** Teil einer Mail, in dem eine Fundstelle stehen kann. */
export type MailPart = 'address' | 'text' | 'link';
const SPOT_PART: Record<MailSign, MailPart> = { absender: 'address', link: 'link', druck: 'text', daten: 'text' };

/** Zerlegt einen Text der Mail an ihren Fundstellen; `nr` ist die Nummer des Warnzeichens (ab 1). */
export function spotParts(mail: InboxMailDef, part: MailPart, text: string): Array<{ text: string; nr?: number }> {
  const hits = (mail.spots ?? [])
    .flatMap((s, i) => (SPOT_PART[s.sign] === part ? s.find.map((f) => ({ at: text.indexOf(f), f, nr: i + 1 })) : []))
    .filter((h) => h.at >= 0)
    .sort((a, b) => a.at - b.at);
  const out: Array<{ text: string; nr?: number }> = [];
  let pos = 0;
  for (const h of hits) {
    if (h.at < pos) continue;
    if (h.at > pos) out.push({ text: text.slice(pos, h.at) });
    out.push({ text: h.f, nr: h.nr });
    pos = h.at + h.f.length;
  }
  if (pos < text.length) out.push({ text: text.slice(pos) });
  return out;
}

/**
 * Passt ein Krypto-Zustand zu den Inhalten? Nur bekannte IDs (Dateien bzw. Mails), keine Doppelten, höchstens so viele
 * Einträge wie es Inhalte gibt, `decrypted` ⊆ `verified` (Ladeprüfung und Reducer).
 */
export function validCryptoState(c: CryptoState): boolean {
  const ok = (xs: unknown, allowed: readonly string[]) =>
    Array.isArray(xs) && xs.length <= allowed.length && new Set(xs).size === xs.length && xs.every((x) => typeof x === 'string' && allowed.includes(x));
  return ok(c.verified, CRYPTO_FILE_IDS) && ok(c.decrypted, CRYPTO_FILE_IDS) && ok(c.marked, INBOX_IDS) && c.decrypted.every((d) => c.verified.includes(d));
}

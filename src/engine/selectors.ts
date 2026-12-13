import type { ConvId, GameState } from './types';

/** Unterhaltungen in fester Reihenfolge (Smartphone-Benachrichtigung: die erste ungelesene). */
export const CONV_IDS: readonly ConvId[] = ['ayla', 'nyx', 'fake'];

/** Zahl der Nachrichten einer Unterhaltung. */
export const messageCount = (state: GameState, conv: ConvId): number => state.messages.filter((m) => m.conv === conv).length;

/**
 * Ungelesene Nachrichten einer Unterhaltung (design.md D6): Nachrichten minus Lesestand. Blockierte Unterhaltungen
 * (Fake-Konto) zählen nicht.
 */
export function unreadCount(state: GameState, conv: ConvId): number {
  if (state.blocked.includes(conv)) return 0;
  const read = Object.hasOwn(state.readUpTo, conv) ? (state.readUpTo[conv] ?? 0) : 0;
  return Math.max(0, messageCount(state, conv) - read);
}

/** Unterhaltungen mit Ungelesenem, ohne blockierte. */
export function unreadConvs(state: GameState): ConvId[] {
  return CONV_IDS.filter((c) => unreadCount(state, c) > 0);
}

/** Ungelesene Mails im eigenen Postfach. Das Postfach der Kiste und „Gesendet“ zählen nicht (D6, D17). */
export function unreadMailCount(state: GameState): number {
  return state.mails.filter((id) => !state.readMails.includes(id)).length;
}

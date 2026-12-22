import { FRIEDRICH_PASSWORD } from '../content/de/world';

/** Bewertet Passwort-Versuche für Friedrichs Testkonto (Mission 1). */

export { FRIEDRICH_PASSWORD };

export const PASSWORD_CODES = ['success', 'near-case', 'near-ue', 'near-space', 'near-extra', 'name-only', 'name-post-year', 'name-wrong-number', 'year-only', 'distractor', 'empty', 'generic'] as const;
export type PasswordCode = (typeof PASSWORD_CODES)[number];

export interface PasswordResult {
  result: 'success' | 'near' | 'fail';
  code: PasswordCode;
}

const DISTRACTORS = ['neonstadt', 'fcneonstadt', 'fc', 'lichtenberg', 'pizza', '0209', '2009', '15', 'hundebesitzer', 'friedrich', 'mika', 'sonnberg'];

/** Richtige Eingaben. „Kruemel2014“ zählt mit, damit niemand ohne ü-Taste (z. B. am Chromebook) hängen bleibt. */
const ACCEPTED = [FRIEDRICH_PASSWORD, 'Kruemel2014'];

const norm = (s: string) => s.normalize('NFC').toLowerCase().replace(/ü/g, 'ue').replace(/\s+/g, '');
/** Noch gröber: auch „Krumel“ (ü einfach weggelassen) wird als Namen erkannt. */
const loose = (s: string) => norm(s).replace(/ue/g, 'u');

export function evaluatePassword(input: string): PasswordResult {
  const candidate = input.normalize('NFC').trim();
  if (!candidate) return { result: 'fail', code: 'empty' };
  if (ACCEPTED.includes(candidate)) return { result: 'success', code: 'success' };

  const compact = candidate.replace(/\s+/g, '');
  if (ACCEPTED.includes(compact)) return { result: 'near', code: 'near-space' };
  if (norm(candidate) === norm(FRIEDRICH_PASSWORD)) return { result: 'near', code: compact !== candidate ? 'near-space' : 'near-case' };
  if (loose(candidate) === loose(FRIEDRICH_PASSWORD)) return { result: 'near', code: 'near-ue' };

  const n = norm(candidate);
  const digits = n.replace(/\D/g, '');

  if (loose(candidate).includes('krumel')) {
    // Name und Jahr stimmen, aber Zusatzzeichen oder andere Reihenfolge.
    if (digits === '2014') return { result: 'near', code: 'near-extra' };
    if (!digits) return { result: 'fail', code: 'name-only' };
    if (digits.includes('2024')) return { result: 'fail', code: 'name-post-year' };
    return { result: 'fail', code: 'name-wrong-number' };
  }
  if (digits === '2014' && n === '2014') return { result: 'fail', code: 'year-only' };
  if (DISTRACTORS.some((d) => n.includes(d))) return { result: 'fail', code: 'distractor' };
  return { result: 'fail', code: 'generic' };
}

/** Normalisierte Form zum Erkennen wiederholter Versuche. */
export function attemptKey(input: string): string {
  return input.trim();
}

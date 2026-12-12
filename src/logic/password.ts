/** Bewertet Passwort-Versuche für Mikas Testkonto (Mission 1). */

export const MIKA_PASSWORD = 'Krümel2014';

export type PasswordCode =
  | 'success'
  | 'near-case'
  | 'near-ue'
  | 'name-only'
  | 'name-post-year'
  | 'name-wrong-number'
  | 'year-only'
  | 'distractor'
  | 'empty'
  | 'generic';

export interface PasswordResult {
  result: 'success' | 'near' | 'fail';
  code: PasswordCode;
}

const DISTRACTORS = ['neonstadt', 'fcneonstadt', 'fc', 'lichtenberg', 'pizza', '0209', '2009', '15', 'hundepapa', 'mika', 'sonnberg'];

const norm = (s: string) => s.toLowerCase().replace(/ü/g, 'ue').replace(/\s+/g, '');

export function evaluatePassword(input: string): PasswordResult {
  const candidate = input.trim();
  if (!candidate) return { result: 'fail', code: 'empty' };
  if (candidate === MIKA_PASSWORD) return { result: 'success', code: 'success' };

  const lower = candidate.toLowerCase();
  if (lower === MIKA_PASSWORD.toLowerCase()) return { result: 'near', code: 'near-case' };
  if (norm(candidate) === norm(MIKA_PASSWORD)) return { result: 'near', code: 'near-ue' };

  const n = norm(candidate);
  const hasName = n.includes('kruemel');
  const digits = n.replace(/\D/g, '');

  if (hasName) {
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

import type { UiKey } from './ui';

/**
 * Antworten auf Quatsch im Terminal (Gremium 23.12.2026, Spielspaß 2). Es zählt nur die ganze Eingabe: Steht mehr da als
 * das eine Wort, antwortet nie ein Scherz. Hilferufe prüft das Terminal vorher (`isCryForHelp`). In Zeilen steht nur die
 * Kennung aus dieser Liste, nie das getippte Wort. Kein Wort darf ein Befehl, ein Alias oder ein gesperrtes Werkzeug sein.
 */
export interface Quatsch {
  id: string;
  words: readonly string[];
  /** Mehrere Antworten kommen reihum, ohne Zufall. */
  answers: readonly UiKey[];
  /** Zeichenbild davor; Screenreader hören stattdessen den Satz. */
  art?: { lines: readonly string[]; label: UiKey };
}

const one = (id: string, words: readonly string[], answer: UiKey, art?: Quatsch['art']): Quatsch => ({ id, words, answers: [answer], ...(art ? { art } : {}) });

export const QUATSCH: readonly Quatsch[] = [
  one('hallo', ['hallo', 'hi', 'hey', 'moin', 'servus'], 'term.quatsch.hallo'),
  one('hack', ['hack', 'hacken', 'hacker'], 'term.quatsch.hack'),
  one('matrix', ['matrix'], 'term.quatsch.matrix', {
    lines: ['7 K : z 0 1 ~ Q x 9 + 1 0 v', '1 0 % r 5 = J 0 1 1 ? m 3 #', 'u 8 0 1 * W 4 / 1 0 y 0 1 B'],
    label: 'term.quatsch.matrix.art',
  }),
  { id: 'witz', words: ['witz', 'witze'], answers: ['term.quatsch.witz.0', 'term.quatsch.witz.1', 'term.quatsch.witz.2', 'term.quatsch.witz.3', 'term.quatsch.witz.4'] },
  one('katze', ['katze', 'miau'], 'term.quatsch.katze', { lines: [' /\\_/\\', '( o.o )', ' > ^ <'], label: 'term.quatsch.katze.art' }),
  one('keks', ['keks', 'kekse', 'cookie'], 'term.quatsch.keks'),
  one('kaffee', ['kaffee', 'kakao', 'tee'], 'term.quatsch.kaffee'),
  one('42', ['42'], 'term.quatsch.42'),
  one('bitte', ['bitte'], 'term.quatsch.bitte'),
  one('danke', ['danke'], 'term.quatsch.danke'),
  one('nyx', ['nyx'], 'term.quatsch.nyx'),
  one('raptor', ['raptor'], 'term.quatsch.raptor'),
  one('pizza', ['pizza'], 'term.quatsch.pizza'),
  one('langweilig', ['langweilig', 'langeweile'], 'term.quatsch.langweilig'),
  one('test', ['test'], 'term.quatsch.test'),
  one('lol', ['lol', 'haha'], 'term.quatsch.lol'),
];

export const quatschById = (id: string | undefined): Quatsch | undefined => QUATSCH.find((q) => q.id === id);
/** Eintrag zu einer Eingabe aus genau einem Wort (Satzzeichen am Ende egal). */
export const quatschFor = (raw: string): Quatsch | undefined => {
  const word = raw.trim().toLowerCase().replace(/[!?.…]+$/, '');
  return QUATSCH.find((q) => q.words.includes(word));
};
/** Alle Wörter der Liste: Für die Prüfung auf Notlagen werden sie aus einem Satz herausgenommen. */
export const QUATSCH_WORDS: ReadonlySet<string> = new Set(QUATSCH.flatMap((q) => q.words));

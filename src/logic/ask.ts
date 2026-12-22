import {
  ASK_DANGER,
  ASK_DISTRESS,
  ASK_HELP_FILLERS,
  ASK_HELP_SIGNALS,
  ASK_HELP_WORDS,
  ASK_KEYWORDS,
  ASK_PLATFORMS,
  ASK_PLATFORM_CONTACT,
  ASK_PLATFORM_FACT,
  ASK_QUESTION_PATTERNS,
  ASK_TERMS,
  ASK_TEXTS,
  type AskCategory,
  type AskKey,
} from '../content/de/ask';
import { isTargetUnlocked } from './lexikon';
import type { Beat, GameState, Style } from '../engine/types';
import { BEATS } from '../content/de/story';
import { fillParams, resolveText } from './text';
import { taskText } from './orientation';

/** Ein Teil der Antwort: nur Schlüssel und Variablen aus dem Spielstand, nie die Eingabe (design.md D14). */
export interface AskPart {
  key: AskKey;
  vars?: { task: string };
}

/** Klein, Umlaute vereinheitlicht, Satzzeichen zu Leerzeichen; mit Rand-Leerzeichen für Wortgrenzen. */
export function normalize(input: string): string {
  const s = input
    .normalize('NFC')
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss')
    .replace(/[^a-z0-9@]+/g, ' ')
    .trim();
  return ` ${s} `;
}

const hasWord = (norm: string, kw: string) => norm.includes(` ${kw} `);

/** Sieht die Eingabe nach persönlichen Daten aus? Mindestens fünf Ziffern in einer Folge, ein „@“ oder ein Schlüsselwort. */
export function looksPersonal(input: string): boolean {
  if (input.includes('@')) return true;
  const runs = input.match(/\d[\d\s/-]{3,}\d/g) ?? [];
  if (runs.some((r) => r.replace(/\D/g, '').length >= 5)) return true;
  // Datum wie 12.05.2014 und „ich bin 11“ (Alter) – Review Kann 6.
  if (/\b\d{1,2}\.\d{1,2}\.\d{2,4}\b/.test(input)) return true;
  if (/ ich bin \d+ /.test(` ${normalize(input)} `)) return true;
  const norm = normalize(input);
  return ASK_KEYWORDS.personal.some((kw) => hasWord(norm, kw));
}

/** Begriff aus der Eingabe (erstes passendes Stichwort in der Reihenfolge von `ASK_TERMS`). */
function termOf(input: string) {
  const norm = normalize(input);
  return ASK_TERMS.find((t) => t.keywords.some((kw) => hasWord(norm, kw)));
}

/**
 * Ist die Eingabe eine Begriffsfrage (design.md D11)? „Was ist/sind/heißt/bedeutet/macht …“, „Wie funktioniert …“,
 * „Wofür/Wozu …“, „Erklär …“ oder eine kurze Frage mit dem Begriff als Hauptwort („Ping?“, „Was ist ein Router?“).
 * Hilfe-Bitten („komme nicht weiter“, „wo finde ich …“, „geht nicht“) sind keine Begriffsfragen: Sie bekommen die Aufgabe.
 */
export function isTermQuestion(input: string): boolean {
  const norm = normalize(input);
  if (ASK_HELP_SIGNALS.some((kw) => norm.includes(` ${kw} `))) return false;
  if (ASK_QUESTION_PATTERNS.some((kw) => norm.includes(` ${kw} `) || norm.startsWith(` ${kw}`))) return true;
  // Kurze Frage: höchstens drei Wörter und ein Fragezeichen, etwa „Ping?“ oder „ein Portscan?“.
  return input.trim().endsWith('?') && norm.trim().split(' ').length <= 3;
}

/** „Hilf mir“ allein: ein Hilfewort und sonst nur Füllwörter. */
function isPlainHelp(norm: string): boolean {
  const words = norm.trim().split(' ');
  return words.some((w) => ASK_HELP_WORDS.includes(w)) && words.every((w) => ASK_HELP_WORDS.includes(w) || ASK_HELP_FILLERS.includes(w));
}

/** Kontaktversuch über eine Plattform („hast du TikTok“); reine Sachfragen („Was macht TikTok?“) zählen nicht. */
function platformContact(norm: string): boolean {
  if (!ASK_PLATFORMS.some((kw) => hasWord(norm, kw))) return false;
  const fact = ASK_PLATFORM_FACT.some((kw) => norm.startsWith(` ${kw} `));
  return !fact || ASK_PLATFORM_CONTACT.some((kw) => hasWord(norm, kw));
}

/**
 * Kategorie in fester Reihenfolge: Notlagen (akute Gefahr, dann große Sorgen) vor allem anderen, persönliche Daten, Kontakt, Begriff (add-lexikon-verweise D11), Gruß, Dank,
 * „Wer bist du?“, sonst Stand. Die Schutzantworten gehen immer vor.
 */
export function categorize(input: string): AskCategory | 'stand' {
  const norm = normalize(input);
  if (ASK_DANGER.some((re) => re.test(norm))) return 'danger';
  if (ASK_DISTRESS.some((re) => re.test(norm))) return 'distress';
  if (looksPersonal(input)) return 'personal';
  if (ASK_KEYWORDS.contact.some((kw) => hasWord(norm, kw)) || platformContact(norm)) return 'contact';
  if (isPlainHelp(norm)) return 'help';
  if (termOf(input) && isTermQuestion(input)) return 'term';
  for (const cat of ['greet', 'thanks', 'who'] as const) if (ASK_KEYWORDS[cat].some((kw) => hasWord(norm, kw))) return cat;
  return 'stand';
}

/** Stand-Antwort: die Aufgabe aus der Aufgabenanzeige, an Grenzen mit dem Zusatz zum Ort der Frage. */
function standParts(state: GameState, beats: readonly Beat[]): AskPart[] {
  const parts: AskPart[] = [{ key: 'ask.stand', vars: { task: taskText(state, beats) } }];
  const extra = `ask.${beats[state.beat]?.id ?? ''}`;
  if (Object.hasOwn(ASK_TEXTS, extra)) parts.push({ key: extra as AskKey });
  return parts;
}

/**
 * Antwort auf eine eingetippte Frage. Rein: liest nur den Spielstand, gibt nur Schlüssel und Aufgabe zurück. Bei
 * persönlichen Daten folgt auf den Schutzhinweis die Aufgabe (so bekommt auch „sag mir das Passwort“ den Stand).
 */
export function answerFor(input: string, state: GameState, beats: readonly Beat[] = BEATS): AskPart[] {
  const cat = categorize(input);
  if (cat === 'stand') return standParts(state, beats);
  if (cat === 'help') return [...standParts(state, beats), { key: 'ask.help' }];
  if (cat === 'personal') return [{ key: 'ask.personal' }, ...standParts(state, beats)];
  if (cat === 'term') {
    const term = termOf(input);
    return [{ key: term && isTargetUnlocked(term.target, state) ? term.key : 'ask.term.later' }];
  }
  return [{ key: `ask.${cat}` }];
}

/** Text eines Antwortteils im Spielstil. */
export function askText(part: AskPart, style: Style): string {
  return fillParams(resolveText(ASK_TEXTS[part.key], style), part.vars ?? {}).trim();
}

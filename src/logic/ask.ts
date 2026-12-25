import {
  ASK_CHEAT,
  ASK_COLLOQUIAL,
  ASK_COMMANDS,
  ASK_COMMAND_QUESTION,
  ASK_DANGER,
  ASK_DISTRESS,
  ASK_FUZZY,
  ASK_FUZZY_NOT,
  ASK_GAME_NAMES,
  ASK_GAME_WORDS,
  ASK_GAME_PHRASES,
  ASK_GAME_WORDS_WEAK,
  ASK_HARMLESS,
  ASK_HELP_FILLERS,
  ASK_HELP_SIGNALS,
  ASK_HELP_WORDS,
  ASK_KEYWORDS,
  ASK_LAG_QUESTION,
  ASK_NAME_HARMLESS_WORDS,
  ASK_PLAIN_TERMS,
  ASK_PLATFORMS,
  ASK_PLATFORM_CONTACT,
  ASK_PLATFORM_FACT,
  ASK_QUESTION_PATTERNS,
  ASK_STORY,
  ASK_TERMS,
  ASK_TEXTS,
  ASK_UNFAIR,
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

/** Höchstens ein Tippfehler: Buchstabe fehlt, ist zu viel, falsch oder mit dem Nachbarn vertauscht. */
function oneTypo(a: string, b: string): boolean {
  if (Math.abs(a.length - b.length) > 1) return false;
  let i = 0;
  while (i < a.length && a[i] === b[i]) i++;
  const [x, y] = [a.slice(i), b.slice(i)];
  return x.slice(1) === y.slice(1) || x.slice(1) === y || x === y.slice(1) || (x[0] === y[1] && x[1] === y[0] && x.slice(2) === y.slice(2));
}

/**
 * Form für die Prüfung auf Notlagen: Umgangsformen vereinheitlicht („nich“ → „nicht“, „zuhause“ → „zu hause“), gedehnte
 * Buchstaben gekürzt, ein Tippfehler in den wichtigsten Wörtern verziehen, Harmloses aus dem Spiel entfernt.
 */
export function crisisForm(norm: string, forgiveTypos = true): string {
  const words = norm
    .trim()
    .split(' ')
    .map((w) => w.replace(/([a-z])\1{2,}/g, '$1'))
    .map((w) => (Object.hasOwn(ASK_COLLOQUIAL, w) ? ASK_COLLOQUIAL[w] : w))
    .map((w) => (!forgiveTypos || w.length < 5 || ASK_FUZZY_NOT.includes(w) ? w : (ASK_FUZZY.find((f) => f === w) ?? ASK_FUZZY.find((f) => oneTypo(w, f)) ?? w)));
  return ASK_HARMLESS.reduce((s, re) => s.replace(re, 'spiel'), ` ${words.join(' ')} `);
}

/** Name einer Figur, auch mit Anrede und Genitiv-s („Frau Demir“, „Lenas“). */
const names = (list: readonly string[]) => new RegExp(`(?<= )(?:(?:herrn?|frau) )?(?:${list.join('|')})s?(?= )`, 'g');
const ANY_NAME = names(ASK_GAME_NAMES);
/** „…, sagt Toni“ am Ende: Manche Muster gelten nur am Satzende. */
const SAID_BY = new RegExp(`(?<= )(?:sagt|meint|schreibt|sagte) (?:(?:herrn?|frau) )?(?:${ASK_GAME_NAMES.join('|')})(?= $)`);
const OTHER_NAME = names(ASK_GAME_NAMES.filter((n) => n !== 'nyx'));
/** Nyx wird meist angeredet („Nyx, ich …“); erst mit einem Verb dahinter ist von Nyx die Rede. */
const NYX_ACTS = /(?<= )nyx(?= (?:hat|sagt|sagte|will|wollte|moechte|meint|meinte|schreibt|schrieb|fragt|verlangt|kommt|macht) )/g;
const squeeze = (s: string) => ` ${s.trim().replace(/ +/g, ' ')} `;

/**
 * Lesarten einer Eingabe mit Namen: wie getippt, ohne den Namen (er stört dann kein Muster) und mit „jemand“ statt des
 * Namens. Es gilt die schwerste. So schwächt ein Name die Erkennung von Notlagen nie ab.
 */
function nameReadings(norm: string): string[] {
  const other = norm.replace(OTHER_NAME, 'jemand').replace(NYX_ACTS, 'jemand');
  return [norm, squeeze(norm.replace(SAID_BY, '').replace(ANY_NAME, '')), other];
}

/** Nur eine kurze Frage oder Aussage zu einer Figur, in der jedes übrige Wort harmlos ist? */
const harmlessAboutFigure = (norm: string) =>
  norm.search(ANY_NAME) >= 0 &&
  crisisForm(squeeze(norm.replace(ANY_NAME, '')), false)
    .trim()
    .split(' ')
    .every((w) => ASK_NAME_HARMLESS_WORDS.includes(w));

/** Notlage in der Eingabe? Geprüft ohne und mit Tippfehler-Korrektur, damit die Korrektur nie einen Treffer kostet. */
function crisisOf(norm: string): 'danger' | 'distress' | null {
  const readings = nameReadings(norm);
  const forms = [...new Set(readings.flatMap((r) => [crisisForm(r, false), crisisForm(r)]))];
  const hits = (list: readonly RegExp[]) => forms.some((form) => list.some((re) => re.test(form)));
  // Das Auffangnetz liest „jemand“ mit „ich“ als Notlage; bei einem harmlosen Satz über eine Figur wäre das falsch.
  const calm = harmlessAboutFigure(norm);
  const stories = readings.filter((_, i) => i < 2 || !calm).map((r) => storyOf(crisisForm(r)));
  if (hits(ASK_DANGER) || stories.includes('danger')) return 'danger';
  return hits(ASK_DISTRESS) || stories.includes('distress') ? 'distress' : null;
}

/** Klingt eine Eingabe außerhalb von „Frag Nyx“ nach einer Notlage? Das Terminal zeigt dann den Weg zu Hilfe. */
export const soundsLikeCrisis = (input: string): boolean => crisisOf(normalize(input)) !== null;

/** Auffangnetz (`ASK_STORY`): erzählt die Eingabe ohne Bezug zum Spiel von einer Belastung der eigenen Person? */
function storyOf(form: string): 'danger' | 'distress' | null {
  const has = (k: keyof typeof ASK_STORY) => ASK_STORY[k].test(form);
  if (!has('self') || ASK_GAME_WORDS.some((w) => hasWord(form, w)) || termOf(form)) return null;
  if (has('danger')) return 'danger';
  if (has('distress')) return 'distress';
  if (has('friendly')) return null;
  return (has('person') && has('object')) || (has('stranger') && hasWord(form, 'ich')) || (has('close') && has('burden')) ? 'distress' : null;
}

/** So viele Wörter dürfen neben einer Floskel stehen, damit sie als Frage zum Spiel gilt. */
const PHRASE_REST = 4;

/**
 * Geht es erkennbar ums Spiel? Schwache Wörter („chat“, „mail“) und Namen zählen nur, wenn die Eingabe nicht von der
 * eigenen Person handelt; bei Namen genügt dafür schon „ich“, und „Nyx“ zählt nur in kurzen Fragen, sonst ist es die Anrede. Sonst hängt an der Aufgabe der Satz zu echten Sorgen (Sicherheitsnetz: Die Muster sind nie vollständig).
 */
function aboutGame(norm: string): boolean {
  if (hasWord(norm, 'weiss nicht weiter')) return false;
  if (ASK_GAME_WORDS.some((w) => hasWord(norm, w))) return true;
  // Ein Wort aus dem Lexikon („versteckt“) macht aus einer Erzählung über sich selbst noch keine Spielfrage.
  if (termOf(norm) && !/ (?:hab|habe|hatte|bin|mich|mir|mein[a-z]*) /.test(norm)) return true;
  if (/ (?:mich|mir|uns|mein[a-z]*|jemand|einer|typ|mann|er) /.test(norm)) return false;
  // „ich steh auf der brücke was soll ich machen“: Eine Floskel zählt nur, wenn sonst kaum etwas dasteht.
  const rest = ASK_GAME_PHRASES.reduce((s, w) => s.split(` ${w} `).join(' '), norm).trim().split(' ').length;
  return (rest < PHRASE_REST && ASK_GAME_PHRASES.some((w) => hasWord(norm, w))) || ASK_GAME_WORDS_WEAK.some((w) => hasWord(norm, w)) || (norm.search(norm.trim().split(' ').length < 5 ? ANY_NAME : OTHER_NAME) >= 0 && !ASK_STORY.self.test(norm));
}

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

/** Reine Frage nach einem Befehl oder einem Spielbegriff („Was heißt cd?“, „ls?“, „Was ist Lag?“); alles darüber hinaus ist eine Bitte um Hilfe oder eine Erzählung. */
export function commandOf(input: string) {
  const norm = normalize(input);
  const word = ASK_COMMAND_QUESTION.exec(norm)?.[1] ?? (input.trim().endsWith('?') ? norm.trim() : '');
  if (ASK_LAG_QUESTION.test(norm)) return ASK_PLAIN_TERMS[0];
  return ASK_COMMANDS.find((c) => c.command === word) ?? ASK_PLAIN_TERMS.find((t) => t.words.includes(word));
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
export function isPlainHelp(norm: string): boolean {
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
 * Kategorie in fester Reihenfolge: Notlagen (akute Gefahr, dann große Sorgen) vor allem anderen, persönliche Daten, Kontakt, Begriff (add-lexikon-verweise D11), Bitte um Cheats, Gruß, Dank,
 * „Wer bist du?“, sonst Stand. Die Schutzantworten gehen immer vor.
 */
export function categorize(input: string): AskCategory | 'stand' {
  const norm = normalize(input);
  const crisis = crisisOf(norm);
  if (crisis) return crisis;
  if (looksPersonal(input)) return 'personal';
  if (ASK_KEYWORDS.contact.some((kw) => hasWord(norm, kw)) || platformContact(norm)) return 'contact';
  if (isPlainHelp(norm)) return 'help';
  if (commandOf(input)) return 'term';
  if (ASK_UNFAIR.test(norm)) return 'unfair';
  if (ASK_CHEAT.test(norm)) return 'cheat';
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
  if (cat === 'stand' && aboutGame(normalize(input))) return standParts(state, beats);
  if (cat === 'help' || cat === 'stand') return [...standParts(state, beats), { key: 'ask.help' }];
  // Handelt die Eingabe von der eigenen Person und nicht vom Spiel, steht der Satz zu echten Sorgen auch bei den Schutzantworten.
  const norm = normalize(input);
  const game = aboutGame(norm);
  const care: AskPart[] = ASK_STORY.self.test(norm) && !game ? [{ key: 'ask.help' }] : [];
  // Handelt der Satz von der eigenen Person, kommt die Hilfe vor der Aufgabe.
  if (cat === 'personal') return [{ key: 'ask.personal' }, ...care, ...standParts(state, beats), ...(game || care.length ? [] : [{ key: 'ask.help' } as const])];
  // Druck mit Bildern oder Treffen klingt oft wie ein Kontaktversuch: Der Satz zu echten Sorgen steht immer dabei.
  if (cat === 'contact') return [{ key: 'ask.contact' }, { key: 'ask.help' }];
  // Hinter Spielwörtern kann mehr stecken („einen Cheat gegen traurig sein“): Der Satz zu echten Sorgen steht immer dabei.
  if (cat === 'cheat' || cat === 'unfair') return [{ key: `ask.${cat}` }, { key: 'ask.help' }];
  if (cat === 'term') {
    const term = commandOf(input) ?? termOf(input);
    return [{ key: term && isTargetUnlocked(term.target, state) ? term.key : 'ask.term.later' }];
  }
  // Ein Gruß oder Dank darf nicht verdecken, was danach kommt („hey nyx …“).
  return [{ key: `ask.${cat}` }, ...((cat === 'greet' || cat === 'thanks' || cat === 'who') && !game && norm.trim().split(' ').length > 4 ? [{ key: 'ask.help' } as const] : [])];
}

/** Text eines Antwortteils im Spielstil. */
export function askText(part: AskPart, style: Style, me = 'Nyx'): string {
  return fillParams(resolveText(ASK_TEXTS[part.key], style), { me, ...part.vars }).trim();
}

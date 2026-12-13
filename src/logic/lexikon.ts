/**
 * Lexikon-Verweise in Spieltexten (add-lexikon-verweise, design.md D1/D5/D7). Reine Funktionen, kein Zustand.
 *
 * Markup im Inhalt: `[[ziel|Linktext]]`, Ziel `artikel` oder `artikel#begriff`. Der Linktext ist genau das Wort, das
 * ohne Verweis im Satz steht. Die Funktionen laufen auf dem Text nach `resolveText`/`fillParams`. Unvollständiges oder
 * ungültiges Markup bleibt sichtbarer Text; nichts davon wird je als HTML gedeutet.
 */
import { findArticle, findTerm, searchArticles, type EncyclopediaArticle, type EncyclopediaTerm } from '../content/de/encyclopedia';
import { HANDBOOK } from '../content/de/handbook';
import { COMMAND_TERMS, LEX_GATES } from '../content/de/lexikon-verweise';

export type LexPart = string | { target: string; label: string };

/** Gültige Ziel-Schreibweise: kebab-case, optional mit `#begriff`. */
const TARGET = /^[a-z0-9]+(?:-[a-z0-9]+)*(?:#[a-z0-9]+(?:-[a-z0-9]+)*)?$/;
/** Ein Verweis: Ziel und Linktext ohne eckige Klammern, senkrechte Striche oder Zeilenumbrüche. */
const LINK = /\[\[([^[\]|\n]+)\|([^[\]|\n]+)\]\]/g;

/** Zerlegt einen Text in Klartext und Verweise. Ungültige Ziele bleiben unverändert als Text stehen. */
export function parseLexLinks(text: string): LexPart[] {
  const parts: LexPart[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK)) {
    const [whole, target, label] = m;
    if (!TARGET.test(target) || !label.trim()) continue;
    const at = m.index ?? 0;
    if (at > last) parts.push(text.slice(last, at));
    parts.push({ target, label });
    last = at + whole.length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return parts;
}

/** Text ohne Auszeichnung: jeder Verweis wird zu seinem Linktext (für Vorschau, Ansage, Titel, Wortzählung). */
export function plainText(text: string): string {
  return parseLexLinks(text)
    .map((p) => (typeof p === 'string' ? p : p.label))
    .join('');
}

/** Alle Verweise eines Textes (für Inhaltstests). */
export function lexLinks(text: string): Array<{ target: string; label: string }> {
  return parseLexLinks(text).filter((p): p is { target: string; label: string } => typeof p !== 'string');
}

export interface ResolvedTarget {
  article: EncyclopediaArticle;
  term?: EncyclopediaTerm;
}

/** Artikel und Begriff zu einem Ziel, sonst `undefined` (auch für Prototyp-Namen wie `__proto__`). */
export function resolveTarget(target: string): ResolvedTarget | undefined {
  if (!TARGET.test(target)) return undefined;
  const [articleId, termId] = target.split('#');
  const article = findArticle(articleId);
  if (!article) return undefined;
  if (termId === undefined) return { article };
  const term = findTerm(articleId, termId);
  return term ? { article, term } : undefined;
}

/** Überschrift des Ziels: Titel des Begriffs, sonst des Artikels. */
export function targetTitle(target: string): string | undefined {
  const r = resolveTarget(target);
  return r ? (r.term?.title ?? r.article.title) : undefined;
}

/**
 * Handbuch-Eintrag, ab dem ein Verweis auf das Ziel aktiv ist (design.md D5): eigener Eintrag in `LEX_GATES`, bei
 * Begriffen ohne Eintrag keiner; bei ganzen Artikeln sonst `article.handbook[0]`, sonst der erste Handbuch-Eintrag, der
 * auf den Artikel zeigt. Kein Eintrag → sofort frei.
 */
export function targetGate(target: string): string | undefined {
  if (Object.hasOwn(LEX_GATES, target)) return LEX_GATES[target];
  const r = resolveTarget(target);
  if (!r || r.term) return undefined;
  return r.article.handbook?.[0] ?? HANDBOOK.find((e) => e.encyclopedia === r.article.id)?.id;
}

/** Ist der Verweis im Spielstand aktiv? Das Ziel muss existieren und sein Handbuch-Eintrag freigeschaltet sein. */
export function isTargetUnlocked(target: string, state: { handbook: readonly string[] }): boolean {
  if (!resolveTarget(target)) return false;
  const gate = targetGate(target);
  return gate === undefined || state.handbook.includes(gate);
}

/** Was `lexikon <wort>` bzw. `man <wort>` öffnet (design.md D7): ein Ziel oder die Übersicht mit Suchwort. */
export type LexikonRequest = { kind: 'target'; target: string } | { kind: 'search'; query: string };

/** Höchstlänge des Suchworts, das in der Terminal-Zeile und im Suchfeld landet. */
export const LEXIKON_QUERY_MAX = 40;

/**
 * Auflösung für das Terminal: zuerst der Befehl (`COMMAND_TERMS`), dann genau ein Treffer der Suche (Begriff oder
 * Artikel). Ohne Wort, bei keinem oder mehreren Treffern und bei gesperrtem Ziel öffnet die Übersicht mit dem Suchwort.
 */
export function lexikonRequest(args: readonly string[], state: { handbook: readonly string[] }): LexikonRequest {
  const query = args.join(' ').trim().slice(0, LEXIKON_QUERY_MAX);
  if (!query) return { kind: 'search', query: '' };
  const key = query.toLowerCase();
  const direct = Object.hasOwn(COMMAND_TERMS, key) ? COMMAND_TERMS[key] : undefined;
  const hits = direct ? [] : searchArticles(query);
  const target = direct ?? (hits.length === 1 ? (hits[0].termId ? `${hits[0].id}#${hits[0].termId}` : hits[0].id) : undefined);
  return target && isTargetUnlocked(target, state) ? { kind: 'target', target } : { kind: 'search', query };
}

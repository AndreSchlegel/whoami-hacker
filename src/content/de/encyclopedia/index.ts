import type { UiKey } from '../ui';
import type { ArticleBlock, EncyclopediaArticle, EncyclopediaTerm } from './types';
import { datenWerbung } from './daten-werbung';
import { cybergrooming } from './cybergrooming';
import { cybermobbing } from './cybermobbing';
import { betriebssystem } from './betriebssystem';
import { dateienOrdner } from './dateien-ordner';
import { ethikRecht } from './ethik-recht';
import { feedsEmpfehlungen } from './feeds-empfehlungen';
import { hashesPruefsummen } from './hashes-pruefsummen';
import { ipDns } from './ip-dns';
import { netzwerkInternet } from './netzwerk-internet';
import { onlineSpiele } from './online-spiele';
import { osint } from './osint';
import { passwoerter } from './passwoerter';
import { passwortManagerFernzugriff } from './passwort-manager-fernzugriff';
import { phishingSocialEngineering } from './phishing-social-engineering';
import { portsDienste } from './ports-dienste';
import { wlanHeimnetz } from './wlan-heimnetz';
import { programmieren } from './programmieren';
import { prozesse } from './prozesse';
import { terminal } from './terminal';
import { verschluesselung } from './verschluesselung';

export type { ArticleBlock, EncyclopediaArticle, EncyclopediaTerm, ExternalLink, LinkAudience } from './types';

/** Themenblöcke in Anzeigereihenfolge, mit dem UI-Schlüssel ihrer Überschrift. */
export const ENCYCLOPEDIA_BLOCKS: ReadonlyArray<{ id: ArticleBlock; title: UiKey }> = [
  { id: 'system', title: 'enc.block.system' },
  { id: 'netz', title: 'enc.block.netz' },
  { id: 'krypto', title: 'enc.block.krypto' },
  { id: 'gesellschaft', title: 'enc.block.gesellschaft' },
  { id: 'sicher', title: 'enc.block.sicher' },
];

/** Alle Artikel des Lexikons; innerhalb eines Themenblocks in dieser Reihenfolge angezeigt. */
export const ENCYCLOPEDIA: readonly EncyclopediaArticle[] = [
  betriebssystem,
  dateienOrdner,
  prozesse,
  terminal,
  programmieren,
  netzwerkInternet,
  ipDns,
  portsDienste,
  wlanHeimnetz,
  onlineSpiele,
  feedsEmpfehlungen,
  passwoerter,
  passwortManagerFernzugriff,
  verschluesselung,
  hashesPruefsummen,
  phishingSocialEngineering,
  cybermobbing,
  cybergrooming,
  osint,
  datenWerbung,
  ethikRecht,
];

export function findArticle(id: string): EncyclopediaArticle | undefined {
  return ENCYCLOPEDIA.find((a) => a.id === id);
}

/** Begriff eines Artikels oder `undefined` (kein Zugriff über Prototyp-Namen, nur echte Einträge). */
export function findTerm(articleId: string, termId: string): EncyclopediaTerm | undefined {
  return findArticle(articleId)?.terms?.find((t) => t.id === termId);
}

/** Normalisierung für Suche und Spoiler-Test (D3): Kleinschreibung, ä→ae, ö→oe, ü→ue, ß→ss. */
export function normalize(text: string): string {
  return text
    .toLowerCase()
    .replace(/ä/g, 'ae')
    .replace(/ö/g, 'oe')
    .replace(/ü/g, 'ue')
    .replace(/ß/g, 'ss');
}

/** Treffer der Suche: der Artikel, bei einem Treffer nur über einen Begriff zusätzlich dessen ID (design.md D6). */
export type SearchHit = EncyclopediaArticle & { termId?: string };

/**
 * Filtert nach Titel und Stichwörtern der Artikel und ihrer Begriffe (Teilwort-Suche, normalisiert). Passt der Artikel
 * selbst, ist er ein einfacher Treffer; passt nur ein Begriff, trägt der Treffer dessen ID. Leere Suche liefert alle Artikel.
 */
export function searchArticles(query: string, articles: readonly EncyclopediaArticle[] = ENCYCLOPEDIA): SearchHit[] {
  const q = normalize(query.trim());
  if (!q) return [...articles];
  const hit = (texts: readonly string[]) => texts.some((t) => normalize(t).includes(q));
  return articles.flatMap((a): SearchHit[] => {
    if (hit([a.title, ...a.keywords])) return [a];
    const term = a.terms?.find((t) => hit([t.title, ...t.keywords]));
    return term ? [{ ...a, termId: term.id }] : [];
  });
}

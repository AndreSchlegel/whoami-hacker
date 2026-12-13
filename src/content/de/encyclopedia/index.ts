import type { UiKey } from '../ui';
import type { ArticleBlock, EncyclopediaArticle } from './types';
import { betriebssystem } from './betriebssystem';
import { dateienOrdner } from './dateien-ordner';
import { ethikRecht } from './ethik-recht';
import { hashesPruefsummen } from './hashes-pruefsummen';
import { ipDns } from './ip-dns';
import { netzwerkInternet } from './netzwerk-internet';
import { osint } from './osint';
import { passwoerter } from './passwoerter';
import { passwortManagerFernzugriff } from './passwort-manager-fernzugriff';
import { phishingSocialEngineering } from './phishing-social-engineering';
import { portsDienste } from './ports-dienste';
import { wlanHeimnetz } from './wlan-heimnetz';
import { prozesse } from './prozesse';
import { terminal } from './terminal';
import { verschluesselung } from './verschluesselung';

export type { ArticleBlock, EncyclopediaArticle, ExternalLink, LinkAudience } from './types';

/** Themenblöcke in Anzeigereihenfolge, mit dem UI-Schlüssel ihrer Überschrift. */
export const ENCYCLOPEDIA_BLOCKS: ReadonlyArray<{ id: ArticleBlock; title: UiKey }> = [
  { id: 'system', title: 'enc.block.system' },
  { id: 'netz', title: 'enc.block.netz' },
  { id: 'krypto', title: 'enc.block.krypto' },
  { id: 'gesellschaft', title: 'enc.block.gesellschaft' },
];

/** Alle Artikel des Lexikons; innerhalb eines Themenblocks in dieser Reihenfolge angezeigt. */
export const ENCYCLOPEDIA: readonly EncyclopediaArticle[] = [
  betriebssystem,
  dateienOrdner,
  prozesse,
  terminal,
  netzwerkInternet,
  ipDns,
  portsDienste,
  wlanHeimnetz,
  passwoerter,
  passwortManagerFernzugriff,
  verschluesselung,
  hashesPruefsummen,
  phishingSocialEngineering,
  osint,
  ethikRecht,
];

export function findArticle(id: string): EncyclopediaArticle | undefined {
  return ENCYCLOPEDIA.find((a) => a.id === id);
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

/** Filtert nach Titel und Stichwörtern (Teilwort-Suche, normalisiert). Leere Suche liefert alle Artikel. */
export function searchArticles(query: string, articles: readonly EncyclopediaArticle[] = ENCYCLOPEDIA): EncyclopediaArticle[] {
  const q = normalize(query.trim());
  if (!q) return [...articles];
  return articles.filter((a) => [a.title, ...a.keywords].some((t) => normalize(t).includes(q)));
}

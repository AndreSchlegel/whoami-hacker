/**
 * Lexikon (Capability `encyclopedia`, sichtbarer Name „Lexikon“): Datentypen der Artikel.
 * Siehe openspec/changes/add-enzyklopaedie/design.md, D1.
 */

import type { HeadPictureId } from '../headPictures';

/** Themenblöcke aus KONZEPT.md: Dateien & Betriebssystem, Netzwerke & Internet, Passwörter & Kryptografie, Gesellschaft & Ethik. */
export type ArticleBlock = 'system' | 'netz' | 'krypto' | 'gesellschaft' | 'sicher';

/** Zielgruppe einer externen Quelle, wird am Link angezeigt („für Kinder“ …). */
export type LinkAudience = 'kinder' | 'jugendliche' | 'erwachsene';

export interface ExternalLink {
  /** Nur `https`, Host auf der Whitelist (`links.ts`), ohne Query-Parameter. */
  url: string;
  /** Linktext (Titel der Zielseite). */
  label: string;
  /** Name der Quelle, z. B. „Klexikon“, „Wikipedia“. */
  source: string;
  audience: LinkAudience;
  /** ISO-Datum (JJJJ-MM-TT) der letzten manuellen Prüfung. */
  checkedAt: string;
}

/**
 * Begriff innerhalb eines Artikels (add-lexikon-verweise, design.md D6): Sprungziel für Verweise aus dem Spiel.
 * Spielunabhängig wie der Artikel: keine Spielbefehle als Anleitung, keine Lösungen.
 */
export interface EncyclopediaTerm {
  /** kebab-case, eindeutig im Artikel; Sprungziel `artikel#begriff`. */
  id: string;
  /** Überschrift, z. B. „Ping“. */
  title: string;
  /** Stichwörter für die Suche (ohne Spoiler-Token). */
  keywords: string[];
  /** Erklärung: 50–100 Wörter, kurze Sätze. */
  text: string;
}

export interface EncyclopediaArticle {
  /** kebab-case, z. B. `passwoerter`. */
  id: string;
  title: string;
  block: ArticleBlock;
  /** Stichwörter für die Suche (zusätzlich zum Titel). */
  keywords: string[];
  /** Kernsatz. */
  core: string;
  /** Kopfbild unter dem Kernsatz; bewusst keins bei Schutzthemen. */
  picture?: HeadPictureId;
  /** Kurzerklärung: 80–150 Wörter, kurze Sätze (Stil user). Absätze aus zwei bis drei Sätzen, durch Leerzeilen getrennt. */
  short: string;
  /** Vertiefung (admin/root). Absätze durch Leerzeilen getrennt. */
  deep: string;
  /** Abschnitt „Im echten Leben“. */
  realLife: string[];
  /** Zwei bis vier geprüfte Links zum Weiterlesen. */
  links: ExternalLink[];
  /** Verwandte Handbuch-Einträge; angezeigt nur, wenn im Spielstand freigeschaltet. */
  handbook?: string[];
  /** Abschnitt „Begriffe“ (nach der Vertiefung, immer aufgeklappt). */
  terms?: EncyclopediaTerm[];
}

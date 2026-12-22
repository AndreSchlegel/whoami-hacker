/** Gemeinsame Zähl- und Sammelhelfer für die Inhaltstests der heiklen Missionen 7 und 8. */
import { BILDER_REGEL_ABSAETZE } from '../content/de/schutz';
import { TEXTS, type TextKey } from '../content/de/texts';
import type { MissionId, Style, TextDef } from '../engine/types';
import { resolveText } from '../logic/text';
import { words } from './budget';
import { beatsOf } from './story';

export const STYLES: Style[] = ['user', 'admin', 'root'];
export const say = (key: TextKey, style: Style = 'admin') => resolveText(TEXTS[key] as TextDef, style);
export const sum = (texts: string[]) => texts.reduce((n, t) => n + words(t), 0);
export const sentences = (s: string) => s.split(/(?<=[.!?][“]?)\s+/).filter((x) => /[\p{L}\p{N}]/u.test(x)).length;

/** Chat-Nachrichten einer Mission in Story-Reihenfolge. */
export const messageKeys = (mission: MissionId): TextKey[] =>
  beatsOf(mission).flatMap((b) => b.enter.flatMap((e) => (e.type === 'message' ? [e.textId] : [])));

/** Verboten in heiklen Missionen: Vorwurf, Beschämung, Bewertung (Mission 7 D5.6, Mission 8 D5). */
export const BLAME = [/hättest/i, /selbst schuld/i, /leichtsinnig/i, /warum hast du nicht/i, /petz(?<!kein Petz)/i, /dein(e|er)? Fehler/i, /\bPunkte\b/, /\bfalsch gemacht\b(?<!Robin hat nichts falsch gemacht)/];

/** Rat zum Sichern ohne die Ausnahme für intime Bilder im selben Text. */
export const evidenceWithoutException = (text: string) =>
  /Screenshots? (?:mit|vom)|[Ss]ichert|sichern Sam|zusammen sichern|Texte sichern/.test(text) && !text.includes('fast nackt');
export const EXCEPTION = BILDER_REGEL_ABSAETZE.join('\n');

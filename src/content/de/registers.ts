import type { DialDef, DialId, MarkTaskDef, TaskId } from '../../engine/types';
import { M5_DIALS, M5_MARK_TASKS } from './feed';
import { M6_DIALS, M6_MARK_TASKS } from './planino';
import { M9_DIALS, M9_MARK_TASKS } from './arcade';
import {
  ANSWERS, CARD_COUNT, CARD_LINES, FEATURES, GREETING_A, GREETING_B, HELPERS, LOG_LINES, NOTE_ORDER, SAM_OPTIONS, SECRETS, SIGNS, SORT_GROUPS, SWITCHES,
} from './uebungsraum';

/**
 * Register der Aufgaben und Regler ab Mission 5 (prepare-social-missionen D4). Der Spielstand nimmt nur, was hier steht;
 * eine neue Mission trägt ihre Kennungen ein und braucht keine neue Spielstandversion. Einträge nie entfernen oder enger
 * fassen, sonst lädt ein älterer Stand nicht mehr.
 *
 * Kennungen: `<mission>-<aufgabe>` für Aufgaben, `<mission>-<aufgabe>-<teil>` für Regler.
 */
export const MARK_TASKS: Record<TaskId, MarkTaskDef> = {
  ...M5_MARK_TASKS,
  ...M6_MARK_TASKS,
  ...M9_MARK_TASKS,

  // ── Mission 7 und 8: stehen nur im laufenden Stand des Tabs (sensitive-missions), nie im Export-Code ──
  'm7-filter': { items: ['gelaufen'], max: 1 },
  'm7-gruppen': { items: SORT_GROUPS.flatMap((g) => ANSWERS.map((a) => `${g}-${a}`)), max: 9 },
  'm7-merkmale': { items: [...FEATURES], max: 4 },
  // Letzter Lauf der Regel: `lauf` und die Merkmale dabei; `gefunden`, sobald eine Regel gepasst hat.
  'm7-regel': { items: ['lauf', 'gefunden', ...FEATURES], max: 6 },
  'm7-sam': { items: [...SAM_OPTIONS], max: 7 },
  'm7-zeilen': { items: [...LOG_LINES], max: 5 },
  // Letzte Testmeldung: `eins` oder `zwei` und die dabei eingeschalteten Schalter.
  'm7-meldung': { items: ['eins', 'zwei', ...SWITCHES], max: 5 },
  'm8-vergleich': { items: ['gesehen'], max: 1 },
  'm8-zettel': { items: NOTE_ORDER.flatMap((n) => SIGNS.map((s) => `${n}-${s}`)), max: 6 },
  'm8-geheimnis': { items: [...SECRETS], max: 3 },
  'm8-weg': { items: ['zeigen', ...HELPERS, 'sichern', 'schuld'], max: 6 },
  'm8-karte': { items: [...CARD_LINES], max: CARD_COUNT },
};

export const DIALS: Record<DialId, DialDef> = {
  ...M5_DIALS,
  ...M6_DIALS,
  ...M9_DIALS,

  // ── Mission 7: Schalter der Meldestelle (1 = an) und gewählte Zeilen des Begrüßungstexts (0 = noch keine) ──
  ...Object.fromEntries(SWITCHES.map((s) => [`m7-leck-${s}`, { min: 0, max: 1, start: 1 }])),
  'm7-text-a': { min: 0, max: GREETING_A, start: 0 },
  'm7-text-b': { min: 0, max: GREETING_B, start: 0 },
};

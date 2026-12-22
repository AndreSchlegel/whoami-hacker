import type { DialDef, DialId, MarkTaskDef, TaskId } from '../../engine/types';
import { M5_DIALS, M5_MARK_TASKS } from './feed';
import { M6_DIALS, M6_MARK_TASKS } from './planino';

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
};

export const DIALS: Record<DialId, DialDef> = {
  ...M5_DIALS,
  ...M6_DIALS,
};

import type { MissionEndDef, MissionId } from '../../engine/types';

/**
 * Abschluss je Mission ab Mission 5 (prepare-social-missionen D1). Jede Mission mit dem Effekt `missionEnd` braucht hier
 * einen Eintrag (`parts.content.test.ts`). Export-Code, Pausensatz und Knopf ergänzt die Oberfläche.
 */
export const MISSION_ENDS: Partial<Record<MissionId, MissionEndDef>> = {};

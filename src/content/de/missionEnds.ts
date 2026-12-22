import type { MissionEndDef, MissionId } from '../../engine/types';

/**
 * Abschluss je Mission ab Mission 5 (prepare-social-missionen D1). Jede Mission mit dem Effekt `missionEnd` braucht hier
 * einen Eintrag (`parts.content.test.ts`). Export-Code, Pausensatz und Knopf ergänzt die Oberfläche.
 */
export const MISSION_ENDS: Partial<Record<MissionId, MissionEndDef>> = {
  m7: {
    title: 'end.m7.title',
    recap: ['end.m7.lagen.betroffen', 'end.m7.lagen.mitgemacht', 'end.m7.lagen.zugeschaut', 'end.m7.pause'],
  },
  m8: { title: 'end.m8.title', recap: ['end.m8.text'] },
};

import type { MissionEndDef, MissionId } from '../../engine/types';

/**
 * Abschluss je Mission ab Mission 5 (prepare-social-missionen D1). Jede Mission mit dem Effekt `missionEnd` braucht hier
 * einen Eintrag (`parts.content.test.ts`). Export-Code, Pausensatz und Knopf ergänzt die Oberfläche.
 */
export const MISSION_ENDS: Partial<Record<MissionId, MissionEndDef>> = {
  m5: {
    title: 'end.m5.title',
    recap: [
      'end.m5.woche',
      { text: 'lena.an', if: { flag: 'm5.serie.an' } },
      { text: 'lena.aus', if: { flag: 'm5.serie.aus' } },
      { text: 'lena.wahl', if: { flag: 'm5.serie.wahl' } },
    ],
    takeaway: { texts: ['end.m5.fragen', 'end.m5.schluss', 'end.m5.mappe'] },
    folder: 'end.m5.folder',
  },

  m6: {
    title: 'end.m6.title',
    recap: ['end.m6.recap'],
    takeaway: {
      title: 'end.m6.eigenes.titel',
      collapsed: true,
      texts: ['end.m6.eigenes.start', 'end.m6.eigenes.1', 'end.m6.eigenes.2', 'end.m6.eigenes.3', 'end.m6.eigenes.4', 'end.m6.eigenes.schluss'],
    },
    folder: 'end.m6.folder',
  },
};

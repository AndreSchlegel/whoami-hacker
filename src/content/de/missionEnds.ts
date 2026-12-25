import type { Conditional, MissionEndDef, MissionId } from '../../engine/types';
import type { TakeawayId } from '../../ui/art/TakeawayArt';
import type { UiKey } from './ui';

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

  m7: {
    title: 'end.m7.title',
    recap: ['end.m7.lagen.betroffen', 'end.m7.lagen.mitgemacht', 'end.m7.lagen.zugeschaut', 'end.m7.pause'],
  },
  m8: { title: 'end.m8.title', recap: ['end.m8.text'] },

  m9: {
    title: 'end.m9.title',
    recap: [
      'end.m9.recap',
      { text: 'end.m9.loeschen', if: { flag: 'choice:m9-loeschen' } },
      { text: 'end.m9.neu', if: { flag: 'choice:m9-neu' } },
      { text: 'end.m9.abstimmen', if: { flag: 'choice:m9-abstimmen' } },
      // Nur nach dem Direkteinstieg: Diese Kinder spielen oft online mit Fremden und kennen die Prüfung im Prolog nicht.
      { text: 'end.m9.prolog', if: { flag: 'start.direct:m9' } },
    ],
    takeaway: { title: 'end.m9.fragen.titel', texts: ['end.m9.fragen', 'end.m9.werkstatt'] },
    folder: 'end.m9.folder',
  },
};

export interface RankEndDef {
  mission: MissionId;
  /** Ein Satz mit der eigenen Entscheidung: der erste, dessen Flag gesetzt ist. Er nennt nur, wofür man sich am Ende entschieden hat. */
  decisions: readonly (Conditional & { text: UiKey })[];
  /** Drei Merkbilder „Das nimmst du mit“, je höchstens zehn Wörter und ein Handbuch-Eintrag zum Nachlesen. */
  takeaways: readonly { picture: TakeawayId; text: UiKey; handbook: string }[];
}

/** Missionsende mit Rangaufstieg (Mission 1 bis 4), Schlüssel ist der Rang. */
export const RANK_ENDS: Partial<Record<number, RankEndDef>> = {
  1: {
    mission: 'm1',
    decisions: [{ text: 'rankEnd.m1.nyx', if: { flag: 'report.sent' } }],
    takeaways: [
      { picture: 'erratbar', text: 'rankEnd.m1.erratbar', handbook: 'osint' },
      { picture: 'passphrase', text: 'rankEnd.m1.passphrase', handbook: 'passwoerter' },
      { picture: 'fragen', text: 'rankEnd.m1.erlaubnis', handbook: 'kodex' },
    ],
  },
  2: {
    mission: 'm2',
    decisions: [
      { text: 'rankEnd.m2.fragen', if: { flag: 'grenze.fragen' } },
      { text: 'rankEnd.m2.melden', if: { flag: 'grenze.melden' } },
    ],
    takeaways: [
      { picture: 'punkt', text: 'rankEnd.m2.punkt', handbook: 'versteckte-dateien' },
      { picture: 'ort', text: 'rankEnd.m2.ort', handbook: 'prozesse' },
      { picture: 'beendet', text: 'rankEnd.m2.beendet', handbook: 'prozesse' },
    ],
  },
  3: {
    mission: 'm3',
    decisions: [
      { text: 'rankEnd.m3.aushang', if: { flag: 'm3.grenze.aushang' } },
      { text: 'rankEnd.m3.melden', if: { flag: 'm3.grenze.melden' } },
    ],
    takeaways: [
      { picture: 'port', text: 'rankEnd.m3.port', handbook: 'ports' },
      { picture: 'telefonbuch', text: 'rankEnd.m3.dns', handbook: 'dns' },
      { picture: 'auftrag', text: 'rankEnd.m3.auftrag', handbook: 'scannen' },
    ],
  },
  4: {
    mission: 'm4',
    decisions: [
      { text: 'rankEnd.m4.melden', if: { flag: 'm4.grenze.melden' } },
      { text: 'rankEnd.m4.warnen', if: { flag: 'm4.grenze.warnen' } },
    ],
    takeaways: [
      { picture: 'abdruck', text: 'rankEnd.m4.abdruck', handbook: 'pruefsummen' },
      { picture: 'wege', text: 'rankEnd.m4.schluessel', handbook: 'schluessel' },
      { picture: 'linkziel', text: 'rankEnd.m4.adresse', handbook: 'phishing' },
    ],
  },
};

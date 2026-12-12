import type { ReportDef } from '../../engine/types';

/**
 * Berichte als Inhaltsdaten (design.md A7). Die Bericht-App liest die aktive Definition (Effekt `report`,
 * Flag `report.def:<id>`; ohne Flag gilt der Bericht von Mission 1).
 *
 * Prüfreihenfolge beim Senden: Haltungsfragen (`stance`, kein Fehlversuch) vor Wissensfragen (`distractor`,
 * Fehlversuch) vor fehlenden Pflichtangaben (`required`, Fehlversuch).
 */
export const REPORTS: Record<string, ReportDef> = {
  // Mission 1: unverändertes Verhalten (Empfänger:in wird im Bericht gewählt, „Mika direkt anschreiben“ ist eine Ethik-Wahl, E5).
  mika: {
    id: 'mika',
    recipient: null,
    sections: [
      {
        id: 'findings',
        legend: 'bericht.legend.findings',
        multiple: true,
        options: [
          { id: 'weak', label: 'bericht.finding.weak', kind: 'required' },
          { id: 'public', label: 'bericht.finding.public', kind: 'required' },
          { id: 'pizza', label: 'bericht.finding.pizza', kind: 'distractor', feedback: 'bericht.fail.pizza' },
        ],
      },
      {
        id: 'to',
        legend: 'bericht.legend.to',
        multiple: false,
        options: [
          { id: 'nyx', label: 'bericht.to.nyx', kind: 'required' },
          { id: 'group', label: 'bericht.to.group', kind: 'stance', feedback: 'nyx.bericht.group', event: 'report.group' },
        ],
      },
    ],
    sentEvent: 'report.sent',
    missing: 'bericht.fail.missing',
    done: 'bericht.done',
  },

  // Mission 2: Bericht an Frau Demir (design.md D8). Die Ethik liegt in Beat 4; Folgen der Wahl stehen vorbelegt drin.
  ag: {
    id: 'ag',
    recipient: 'bericht.to.demir',
    sections: [
      {
        id: 'findings',
        legend: 'bericht.legend.findings',
        multiple: true,
        options: [
          { id: 'prozess', label: 'bericht.ag.prozess', kind: 'required' },
          { id: 'ordner', label: 'bericht.ag.ordner', kind: 'required' },
          { id: 'logins', label: 'bericht.ag.logins', kind: 'required' },
          { id: 'kopie', label: 'bericht.ag.kopie', kind: 'ok', flag: 'grenze.kopie' },
          { id: 'melden', label: 'bericht.ag.melden', kind: 'ok', flag: 'grenze.melden' },
          { id: 'autostart', label: 'bericht.ag.autostart', kind: 'ok', flag: 'challenge.autostart' },
          { id: 'musik', label: 'bericht.ag.musik', kind: 'distractor', feedback: 'bericht.ag.fb.musik' },
          { id: 'einstellungen', label: 'bericht.ag.einstellungen', kind: 'distractor', feedback: 'bericht.ag.fb.einstellungen' },
          { id: 'alt', label: 'bericht.ag.alt', kind: 'distractor', feedback: 'bericht.ag.fb.alt' },
        ],
      },
      {
        id: 'recommend',
        legend: 'bericht.legend.recommend',
        multiple: true,
        options: [
          { id: 'passwoerter', label: 'bericht.ag.passwoerter', kind: 'required' },
          { id: 'entfernen', label: 'bericht.ag.entfernen', kind: 'required' },
          { id: 'gratis', label: 'bericht.ag.gratis', kind: 'required' },
          { id: 'laptop', label: 'bericht.ag.laptop', kind: 'distractor', feedback: 'bericht.ag.fb.laptop' },
          // Verlockend, aber kodexwidrig (O9): Haltungsfrage, kein Fehlversuch.
          { id: 'loeschen', label: 'bericht.ag.loeschen', kind: 'stance', feedback: 'bericht.ag.fb.loeschen' },
        ],
      },
    ],
    sentEvent: 'report.sent:ag',
    missing: 'bericht.ag.missing',
    done: 'bericht.ag.done',
    reply: 'bericht.ag.reply',
    checkEvent: 'check.closed:ag',
  },
};

/** Aktive Bericht-Definition: die zuletzt per Effekt `report` aktivierte, sonst die von Mission 1. */
export function activeReport(flags: readonly string[]): ReportDef {
  const last = [...flags].reverse().find((f) => f.startsWith('report.def:'));
  return REPORTS[last?.slice('report.def:'.length) ?? 'mika'] ?? REPORTS.mika;
}

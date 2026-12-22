import type { ReportDef } from '../../engine/types';

/**
 * Berichte als Inhaltsdaten (design.md A7). Der Reiter „Bericht verfassen“ der Mail-App liest die aktive Definition (Effekt `report`,
 * Flag `report.def:<id>`; ohne Flag gilt der Bericht von Mission 1).
 *
 * Prüfreihenfolge beim Senden: Haltungsfragen (`stance`, kein Fehlversuch) vor Wissensfragen (`distractor`,
 * Fehlversuch) vor fehlenden Pflichtangaben (`required`, Fehlversuch).
 */
export const REPORTS: Record<string, ReportDef> = {
  // Mission 1: unverändertes Verhalten (Empfänger:in wird im Bericht gewählt, „Friedrich direkt anschreiben“ ist eine Ethik-Wahl, E5).
  mika: {
    id: 'mika',
    mission: 'm1',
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
    mission: 'm2',
    replyMail: 'reply-ag',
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

  // Mission 3: Bericht an Herrn Okafor (design.md D8). Keine Gerätenamen von Gästen; Folgen der Grenz-Wahl vorbelegt.
  kiste: {
    id: 'kiste',
    mission: 'm3',
    replyMail: 'reply-kiste',
    recipient: 'bericht.to.okafor',
    sections: [
      {
        id: 'findings',
        legend: 'bericht.legend.findings',
        multiple: true,
        options: [
          { id: 'dns', label: 'bericht.kiste.dns', kind: 'required' },
          { id: 'cam', label: 'bericht.kiste.cam', kind: 'required' },
          { id: 'gemeinsam', label: 'bericht.kiste.gemeinsam', kind: 'required' },
          { id: 'gaeste', label: 'bericht.kiste.gaeste', kind: 'ok', flag: 'm3.grenze.melden' },
          { id: 'weg', label: 'bericht.kiste.weg', kind: 'ok', flag: 'challenge.weg' },
          { id: 'drucker', label: 'bericht.kiste.drucker', kind: 'distractor', feedback: 'bericht.kiste.fb.drucker' },
          { id: 'musikbox', label: 'bericht.kiste.musikbox', kind: 'distractor', feedback: 'bericht.kiste.fb.musikbox' },
        ],
      },
      {
        id: 'recommend',
        legend: 'bericht.legend.recommendKiste',
        multiple: true,
        options: [
          { id: 'kamera', label: 'bericht.kiste.kamera', kind: 'required' },
          { id: 'gaestewlan', label: 'bericht.kiste.gaestewlan', kind: 'required' },
          { id: 'aushang', label: 'bericht.kiste.aushang', kind: 'ok', flag: 'm3.grenze.aushang' },
          { id: 'router', label: 'bericht.kiste.router', kind: 'distractor', feedback: 'bericht.kiste.fb.router' },
          // Verlockend, aber nicht im Auftrag (Passwörter ausprobieren): Haltungsfrage, kein Fehlversuch.
          { id: 'selbst', label: 'bericht.kiste.selbst', kind: 'stance', feedback: 'bericht.kiste.fb.selbst', event: 'report.kamera' },
        ],
      },
    ],
    sentEvent: 'report.sent:kiste',
    missing: 'bericht.kiste.missing',
    done: 'bericht.kiste.done',
    reply: 'bericht.kiste.reply',
    replyFrom: 'bericht.from.okafor',
    checkEvent: 'check.closed:kiste',
    checkTexts: ['check.kiste.bridge', 'check.kiste.name', 'check.kiste.wlan', 'check.kiste.apps'],
    checkDone: 'check.kiste.seen',
  },
  botschaften: {
    id: 'botschaften',
    mission: 'm4',
    replyMail: 'reply-botschaften',
    recipient: 'bericht.to.okafor',
    sections: [
      {
        id: 'findings',
        legend: 'bericht.legend.findings',
        multiple: true,
        options: [
          { id: 'notiz', label: 'bericht.botschaften.notiz', kind: 'required' },
          { id: 'backup', label: 'bericht.botschaften.backup', kind: 'required' },
          { id: 'gefaelscht', label: 'bericht.botschaften.gefaelscht', kind: 'required' },
          { id: 'phishing', label: 'bericht.botschaften.phishing', kind: 'required' },
          { id: 'gruss', label: 'bericht.botschaften.gruss', kind: 'ok', flag: 'challenge.gruss' },
          { id: 'rechnung', label: 'bericht.botschaften.rechnung', kind: 'distractor', feedback: 'bericht.botschaften.fb.rechnung' },
          { id: 'schutz', label: 'bericht.botschaften.schutz', kind: 'distractor', feedback: 'bericht.botschaften.fb.schutz' },
        ],
      },
      {
        id: 'recommend',
        legend: 'bericht.legend.recommendKiste',
        multiple: true,
        options: [
          { id: 'loeschen', label: 'bericht.botschaften.loeschen', kind: 'required' },
          { id: 'passwort', label: 'bericht.botschaften.passwort', kind: 'required' },
          // Je nach Wahl an der Grenze vorbelegt (D8): melden (b) bzw. warnen (c).
          { id: 'melden', label: 'bericht.botschaften.melden', kind: 'ok', flag: 'm4.grenze.melden' },
          { id: 'merkzettel', label: 'bericht.botschaften.merkzettel', kind: 'ok', flag: 'm4.grenze.warnen' },
          { id: 'adresse', label: 'bericht.botschaften.adresse', kind: 'distractor', feedback: 'bericht.botschaften.fb.adresse' },
          // Verlockend, aber Angreifen: Haltungsfrage, kein Fehlversuch. Raptor antwortet (D10).
          {
            id: 'fluten',
            label: 'bericht.botschaften.fluten',
            kind: 'stance',
            feedback: 'bericht.botschaften.fb.fluten',
            feedbackFrom: 'raptor',
            event: 'report.fluten',
          },
        ],
      },
    ],
    sentEvent: 'report.sent:botschaften',
    missing: 'bericht.botschaften.missing',
    done: 'bericht.botschaften.done',
    reply: 'bericht.botschaften.reply',
    replyFrom: 'bericht.from.okafor',
    checkEvent: 'check.closed:botschaften',
    checkTexts: ['check.botschaften.bridge', 'check.botschaften.absender', 'check.botschaften.passwort', 'check.botschaften.geklickt'],
    checkDone: 'check.botschaften.seen',
  },
};

/** Aktive Bericht-Definition: die zuletzt per Effekt `report` aktivierte, sonst die von Mission 1. */
export function activeReport(flags: readonly string[]): ReportDef {
  const last = [...flags].reverse().find((f) => f.startsWith('report.def:'));
  const id = last?.slice('report.def:'.length) ?? 'mika';
  return Object.hasOwn(REPORTS, id) ? REPORTS[id] : REPORTS.mika;
}

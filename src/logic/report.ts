import { BEATS } from '../content/de/story';
import { MISSIONS } from '../content/de/missions';
import { REPORTS } from '../content/de/reports';
import { SENT_MAIL } from '../content/de/mails';
import { TEXTS } from '../content/de/texts';
import type { Beat, GameState, ReportDef, Style } from '../engine/types';
import { fillParams, resolveText } from './text';

/** Index des Beats, der das Formular freigibt (Effekt `report`), oder -1. */
function reportBeat(id: string, beats: readonly Beat[]): number {
  return beats.findIndex((b) => b.enter.some((e) => e.type === 'report' && e.id === id));
}

/**
 * Aktives Bericht-Formular (report-mail, design.md D17) oder `null`: das zuletzt freigegebene, solange seine Mission
 * läuft (vom Bericht-Beat bis zum Beginn der nächsten Mission). Nach dem Senden bleibt es mit Bestätigung und Check.
 * Hängt nur am Beat, nicht am Flag: Auch migrierte Stände ohne `report.def:mika` finden das Formular von Mission 1.
 */
export function reportFormActive(state: Pick<GameState, 'flags' | 'beat'>, beats: readonly Beat[] = BEATS): ReportDef | null {
  for (const def of Object.values(REPORTS)) {
    const start = reportBeat(def.id, beats);
    if (start < 0 || state.beat < start) continue;
    const mi = MISSIONS.findIndex((m) => m.id === def.mission);
    const next = MISSIONS.slice(mi + 1)
      .map((m) => beats.findIndex((b) => b.id === m.firstBeat))
      .find((i) => i >= 0);
    if (next === undefined || state.beat < next) return def;
  }
  return null;
}

/** Gesendete Bericht-Mail als reiner Text (Reiter „Gesendet“): Betreff, An, Anrede, Abschnitte, Gruß. Kein Freitext. */
export function sentReportMail(report: ReportDef, options: readonly string[], name: string, style: Style) {
  const id = report.id as keyof typeof SENT_MAIL.subject;
  const label = (k: keyof typeof TEXTS) => fillParams(resolveText(TEXTS[k], style), { name });
  const sections = report.sections
    .map((s) => ({ legend: label(s.legend), items: s.options.filter((o) => options.includes(o.id)).map((o) => label(o.label)) }))
    .filter((s) => s.items.length > 0);
  return {
    to: SENT_MAIL.to[id],
    subject: SENT_MAIL.subject[id],
    greeting: SENT_MAIL.greeting[id],
    sections,
    closing: fillParams(SENT_MAIL.closing, { name: name || 'Gast' }),
  };
}

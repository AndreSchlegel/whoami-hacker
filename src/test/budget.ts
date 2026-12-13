/**
 * Gemeinsame Zählregel der Lesebudgets (design.md D13): Wörter mit Buchstaben oder Ziffern, Texte im Stil admin mit
 * eingesetzten Weltdaten. Alle Tipps auf dem Pflichtweg zählen mit. Die Anmelde-Zeilen im Terminal (Verbinden, Konto,
 * Zugang eingefügt, Gruß, Abmelden) sind eine Vorlage: Sie zählen in Mission 2, wo sie neu sind; in Mission 3 und 4
 * zählen sie nicht, solange sie zusammen höchstens 60 Wörter haben (geprüft in `mission1.content.test.ts`).
 */
import { plainText } from '../logic/lexikon';
import type { GameState, Style, TermLine, TextDef } from '../engine/types';
import { fillParams, resolveText } from '../logic/text';
import { renderTermLine } from '../logic/terminal';
import { WORLD_PARAMS } from '../content/de/world';
import { BEATS } from '../content/de/story';
import { MAILS } from '../content/de/mails';
import { TEXTS, type TextKey } from '../content/de/texts';
import { UI, type UiKey } from '../content/de/ui';
import { HANDBOOK } from '../content/de/handbook';
import { REPORTS } from '../content/de/reports';
import { rankOverlayItems } from '../ui/Overlays';
import { accessById } from '../content/de/zugaenge';

export const say = (def: TextDef, style: Style = 'admin') => fillParams(plainText(resolveText(def, style)), { ...WORLD_PARAMS, name: 'Nova-Fuchs' });
export const words = (s: string) => s.split(/\s+/).filter((w) => /[\p{L}\p{N}]/u.test(w)).length;

/** Terminal-Zeilen der Anmelde-Vorlage (remote-login). */
export const LOGIN_TEMPLATE_KEYS: readonly string[] = ['login.connecting', 'login.account', 'login.inserted', 'login.greet', 'logout.done'];
export const isLoginTemplate = (l: TermLine) => LOGIN_TEMPLATE_KEYS.includes(l.key);
/** Grenze, bis zu der die Vorlage in Mission 3 und 4 nicht zählt. */
export const LOGIN_TEMPLATE_MAX_WORDS = 60;

/** Ausgaben im Terminal ohne Eingaben, Begrüßung und (optional) Anmelde-Vorlage. */
export function terminalOutputs(end: GameState, opts: { withLoginTemplate: boolean }): string[] {
  return end.terminal.lines
    .filter((l) => l.kind !== 'in' && l.key !== 'welcome' && (opts.withLoginTemplate || !isLoginTemplate(l)))
    .map(renderTermLine);
}

/** Text der Anmelde-Vorlage in einem Durchspiel (für den Grenzwert-Test). */
export const loginTemplateText = (end: GameState) => end.terminal.lines.filter(isLoginTemplate).map(renderTermLine).join(' ');

/**
 * Was der Passwort-Manager beim Anmelden zeigt. Mission 2 zählt alles (Hinweis, Feldnamen, Eintrag); in Mission 3 und
 * 4 ist das Fenster bekannt, dort zählen nur die neuen Angaben des Eintrags (wer teilt, wofür).
 */
export function managerText(accessId: string, opts: { known: boolean } = { known: false }): string {
  const a = accessById(accessId)!;
  if (opts.known) return [a.sharedBy, a.purpose].join(' ');
  return [UI['pw.hint'], a.host, UI['pw.active'], UI['pw.account'], a.account, UI['pw.secret'], UI['pw.sharedBy'], a.sharedBy, UI['pw.purpose'], a.purpose, UI['pw.login']].join(' ');
}

/**
 * Pflichttexte von Mission 1 im Stil admin, nach derselben Regel wie Mission 2 bis 4 (Task 5.4): Tipps, Mail mit
 * Erlaubnis, Chat ab dem Notebook samt Antwort-Knöpfen, Overlays nach dem Hack, Werkstatt, Passwort-Manager (Karten, Hinweis, leer), Handbuch „Passwörter“, Bericht an Nyx,
 * Check, Abschluss-Overlay. Früher zählte der Vergleich auch die Berichtstexte späterer Missionen mit (`bericht.*`).
 */
export function mission1Mandatory(): { part: string; text: string }[] {
  const m1 = BEATS.slice(BEATS.findIndex((b) => b.id === 'm1-desktop'), BEATS.findIndex((b) => b.id === 'm2-post'));
  const effects = m1.flatMap((b) => [...b.enter, ...Object.values(b.on ?? {}).flat()]);
  // Wie in Mission 2 bis 4: jede Nachricht mit ihren Antwort-Knöpfen; bedingte Nachrichten zählen vorsichtshalber mit.
  const msgs = effects.flatMap((e) => (e.type === 'message' ? [[say(TEXTS[e.textId]), ...(e.choices ?? []).map((c) => say(TEXTS[`choice.${c}` as TextKey]))].join(' ')] : []));
  const tips = effects.flatMap((e) => (e.type === 'tip' ? [say(TEXTS[e.textId])] : []));
  const mail = MAILS.auftrag;
  const mika = REPORTS.mika;
  const pw = HANDBOOK.find((h) => h.id === 'passwoerter')!;
  const uiText = (re: RegExp) => (Object.keys(UI) as UiKey[]).filter((k) => re.test(k)).map((k) => UI[k]);
  const reallife = (Object.keys(TEXTS) as TextKey[]).filter((k) => k.startsWith('reallife.hack')).map((k) => say(TEXTS[k]));
  const reportLabels = mika.sections.flatMap((s) => [s.legend, ...s.options.map((o) => o.label)]);
  return [
    { part: 'Tipps', text: tips.join(' ') },
    { part: 'Mail', text: [mail.subject, say(mail.body), mail.permission ?? '', mail.action?.label ?? ''].join(' ') },
    { part: 'Chat', text: msgs.join(' ') },
    { part: 'Hack', text: [...uiText(/^hack\./), ...reallife].join(' ') },
    // Werkstatt: alle Pflichttexte, ohne die optionale root-Challenge (Review Anmeldung S2).
    { part: 'Werkstatt', text: uiText(/^werk\.(?!root\.)/).join(' ') },
    { part: 'Passwort-Manager', text: [...uiText(/^pw\.setup\./), UI['pw.hint'], UI['pw.empty']].join(' ') },
    { part: 'Handbuch Passwörter', text: [pw.title, pw.core, pw.short].join(' ') },
    { part: 'Bericht', text: [...reportLabels.map((k) => say(TEXTS[k])), say(TEXTS[mika.done]), say(TEXTS['bericht.send'])].join(' ') },
    { part: 'Check', text: uiText(/^check\.(title|intro|q\d|tipYes|skip)/).join(' ') },
    {
      part: 'Overlay',
      text: [UI['end.title'], 'Spark', UI['rank.text.1'], UI['rank.new'], ...rankOverlayItems(1), UI['exportOverlay.title'], UI['exportOverlay.text'], UI['end.pause'], UI['end.back']].join(' '),
    },
  ];
}

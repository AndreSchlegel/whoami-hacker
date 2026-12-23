import type { EncyclopediaArticle } from './types';

/**
 * Lexikon-Artikel „Daten und Werbung“ (add-mission-6-preis-von-gratis, design.md D16). Links, Finanzierung und Rechtsstand
 * am 22.12.2026 geprüft. Vorsichtig formuliert: Datenhandel gibt es zusätzlich, Bezahlen schützt nicht von allein.
 */
export const datenWerbung: EncyclopediaArticle = {
  id: 'daten-werbung',
  title: 'Daten und Werbung',
  block: 'gesellschaft',
  keywords: ['Werbung', 'Werbeplatz', 'Datenschutz', 'gratis', 'kostenlos', 'App', 'Tracking', 'Cookies', 'Standort', 'Datenhandel', 'DSGVO'],
  core: 'Viele Gratis-Angebote leben von Werbeplätzen. Ein Werbeplatz ist wie eine Plakatwand, die eine Firma mietet.',
  short:
    'Viele Apps und Webseiten kosten kein Geld. Bezahlt werden sie trotzdem.\n\nHäufig kaufen Firmen dort Werbeplätze. Für Plätze vor einer passenden Gruppe zahlen sie oft mehr. Deshalb sammeln manche Anbieter Daten: was du eintippst, was nebenbei entsteht, und was ein Programm daraus vermutet.\n\nEine Liste mit Namen bekommt die werbende Firma normalerweise nicht. Es gibt aber auch Firmen, die mit Daten handeln. Und wer bezahlt, ist nicht automatisch geschützt.\n\nNicht alles, was gratis ist, lebt von Werbung. Wikipedia wird vor allem durch Spenden bezahlt. Am Klexikon, einem freien Lexikon für Kinder, schreiben Menschen ehrenamtlich mit.\n\nDu darfst fragen, was über dich gespeichert ist.',
  deep:
    'Aus vielen kleinen Angaben entsteht ein Werbeprofil. Das ist ein Steckbrief, den andere über dich schreiben. Er kann falsch sein, denn vieles darin ist nur vermutet. Meistens erfährst du davon nichts.\n\nIn der EU regelt die Datenschutz-Grundverordnung (DSGVO), was Firmen mit persönlichen Daten tun dürfen. Du hast ein Recht auf Auskunft: Eine Firma muss dir sagen, was sie über dich gespeichert hat. Du darfst auch verlangen, dass sie Daten löscht. Manches darf oder muss sie aber behalten, zum Beispiel wegen anderer Gesetze.\n\nFür Kinder gelten strengere Regeln. Braucht ein Online-Dienst eine Einwilligung, müssen in Deutschland bei Kindern unter 16 meist Eltern oder Sorgeberechtigte zustimmen (Stand: 22.12.2026).\n\nCookies sind kleine Dateien, die eine Webseite in deinem Browser ablegt. Manche braucht die Seite, damit sie funktioniert. Andere helfen dabei, dich wiederzuerkennen.',
  realLife: [
    'Schau in den Einstellungen nach, welche Apps deinen Standort und deine Kontakte sehen dürfen. Was eine App nicht braucht, kannst du ausschalten.',
    'In Fenstern mit „Alle akzeptieren“ gibt es oft auch „Ablehnen“ oder „Einstellungen“. Das ist erlaubt.',
    'Du willst wissen, was eine Firma über dich gespeichert hat? Frag zusammen mit einer erwachsenen Person nach.',
  ],
  links: [
    { url: 'https://klexikon.zum.de/wiki/Datenschutz', label: 'Datenschutz', source: 'Klexikon', audience: 'kinder', checkedAt: '2026-12-22' },
    { url: 'https://klexikon.zum.de/wiki/Werbung', label: 'Werbung', source: 'Klexikon', audience: 'kinder', checkedAt: '2026-12-22' },
    { url: 'https://www.internet-abc.de/kinder/lexikon/d/datenschutz/', label: 'Datenschutz – einfach erklärt', source: 'Internet-ABC', audience: 'kinder', checkedAt: '2026-12-22' },
    { url: 'https://www.internet-abc.de/kinder/lexikon/c/cookies/', label: 'Cookies', source: 'Internet-ABC', audience: 'kinder', checkedAt: '2026-12-22' },
  ],
  handbook: ['datenspuren', 'gratis-geld', 'app-check'],
};

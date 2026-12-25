/**
 * Ein Bild je Begriff (design.md D15): Diese Liste hält Einführungskarten, Handbuch, Lexikon, Hinweise, Eltern-Seite und
 * (ab Schritt 2) die Erklärvideos einheitlich. Ein Test (`metaphern.content.test.ts`) sucht Sätze, die einen Begriff
 * neben eines seiner ausgeschlossenen Bilder stellen.
 */

export type MetaphorId =
  | 'netz'
  | 'ip-adresse'
  | 'router'
  | 'datenpaket'
  | 'ping'
  | 'port'
  | 'dns'
  | 'ordner'
  | 'pfad'
  | 'hash'
  | 'verschluesselung'
  | 'schluessel'
  | 'terminal'
  | 'passwort-manager'
  | 'profil'
  | 'werbeplatz'
  | 'server'
  | 'variable';

export interface MetaphorDef {
  /** Fachbegriff, wie er im Spiel heißt. */
  begriff: string;
  /** Woran der Begriff im Text erkannt wird (Wortanfänge, Groß- und Kleinschreibung egal). */
  erkennen: string[];
  /** Das Bild, das im ganzen Spiel für den Begriff steht. */
  bild: string;
  /** Verbindlicher Satzbaustein oder Hinweis, wo das Bild leicht schief wird. */
  formel?: string;
  /** Bilder, die für diesen Begriff nicht verwendet werden (ganze Wörter, auch in der Mehrzahl). */
  fremd: string[];
}

export const METAPHERN: Record<MetaphorId, MetaphorDef> = {
  netz: { begriff: 'Netz', erkennen: ['Netz'], bild: 'Postsystem', fremd: [] },
  'ip-adresse': {
    begriff: 'IP-Adresse',
    erkennen: ['IP-Adresse'],
    bild: 'Hausnummer eines Geräts',
    formel: 'Das Fachwort steht neben dem Bild: „eine IP-Adresse, wie eine Hausnummer“.',
    fremd: ['Briefkasten', 'Telefonnummer'],
  },
  router: {
    begriff: 'Router',
    erkennen: ['Router', 'Gateway'],
    bild: 'Postamt',
    formel: 'das Postamt deines Netzes: Alles nach draußen geht über ihn',
    // Türen stehen im Spiel für Ports.
    fremd: ['Tür', 'Tor'],
  },
  datenpaket: { begriff: 'Datenpaket', erkennen: ['Paket', 'Datenpaket'], bild: 'nummerierte Postkarte', fremd: ['Brief'] },
  ping: { begriff: 'ping', erkennen: ['ping'], bild: 'Antwortkarte', formel: '„Echo“ nur als Fachwort oder in der Merkhilfe zum Namen (Echolot), nicht als Bild.', fremd: [] },
  port: { begriff: 'Port', erkennen: ['Port'], bild: 'nummerierte Tür eines Hauses', formel: 'Nicht „Wohnungstür“.', fremd: ['Wohnungstür', 'Briefkasten'] },
  dns: {
    begriff: 'DNS',
    erkennen: ['DNS'],
    bild: 'Telefonbuch (wie die Kontakte im Handy)',
    formel: 'schlägt zum Namen die Nummer nach, hier die Adresse des Geräts (nie „Telefonnummer“)',
    fremd: ['Adressbuch', 'Telefonnummer'],
  },
  ordner: { begriff: 'Ordner', erkennen: ['Ordner'], bild: 'Schublade', formel: 'Den Baum zeigt nur das Video, nicht die Karte.', fremd: [] },
  pfad: { begriff: 'Pfad', erkennen: ['Pfad'], bild: 'Wegbeschreibung', fremd: [] },
  hash: {
    begriff: 'Prüfsumme/Hash',
    erkennen: ['Hash', 'Prüfsumme'],
    bild: 'Fingerabdruck',
    formel: 'Aus einem Fingerabdruck kann man keinen Menschen nachbauen, aus einem Hash nicht die Daten.',
    // Die Einbahnstraße ist kein zweites Bild, sondern die Eigenschaft des Fingerabdrucks.
    fremd: ['Einbahnstraße'],
  },
  verschluesselung: {
    begriff: 'Verschlüsselung',
    erkennen: ['verschlüssel', 'unverschlüssel', 'entschlüssel'],
    bild: 'Postkarte in Geheimschrift',
    formel: 'Die Adresse ist lesbar, den Text kann nur die Empfänger:in lesen.',
    // Grooming-Leitplanke (Didaktik-Review, Muss 4): nie das Geheimnis einer Gruppe.
    fremd: ['Geheimbund', 'Geheimsprache', 'unter Freund:innen'],
  },
  schluessel: { begriff: 'Schlüssel', erkennen: ['Schlüssel'], bild: 'Schlüssel', formel: 'kennen nur Absender:in und Empfänger:in', fremd: ['Eingeweihte', 'Eingeweihten'] },
  terminal: {
    begriff: 'Terminal/Befehl',
    erkennen: ['Terminal', 'Befehl'],
    bild: 'Bestellen an der Eisdiele',
    formel: 'help ist die Eiskarte, eine Option ist ein Extrawunsch.',
    // Kollidiert mit dem Postamt.
    fremd: ['Schalter'],
  },
  'passwort-manager': {
    begriff: 'Passwort-Manager',
    erkennen: ['Passwort-Manager'],
    bild: 'Tresor',
    formel: 'Im Kinder-Playtest beobachten: „Tresor“ ist auch ein Rätselwort in Mission 4.',
    fremd: [],
  },
  profil: {
    begriff: 'Profil',
    erkennen: ['Werbeprofil'],
    bild: 'Steckbrief, den andere über dich schreiben',
    formel: 'Ein Profil ist ein Steckbrief, den andere über dich schreiben: Es kann falsch sein. Nicht das eigene Chat- oder Kontoprofil.',
    fremd: ['Fingerabdruck', 'Ausweis'],
  },
  werbeplatz: {
    begriff: 'Werbeplatz',
    erkennen: ['Werbeplatz', 'Werbeplätze'],
    bild: 'Plakatwand, die man mietet',
    formel: 'Firmen mieten einen Werbeplatz wie eine Plakatwand. Verkauft wird Platz und Aufmerksamkeit, nie ein Mensch.',
    fremd: ['Ware', 'Produkt'],
  },
  server: {
    begriff: 'Server',
    erkennen: ['Server', 'Spielserver', 'Übungsserver'],
    bild: 'Spielleitung am Brettspieltisch',
    formel: 'Er merkt sich für alle, was gilt. Wo es hinkt: Er ist ein Programm und betreut sehr viele Tische zugleich.',
    // „Kellner“ (von „bedienen“) kollidiert mit der Eisdiele des Terminals; der Server sucht auch keine Schuldigen.
    fremd: ['Kellner', 'Polizei', 'Schiedsgericht'],
  },
  variable: {
    begriff: 'Variable',
    erkennen: ['Variable'],
    bild: 'Zettel mit Namen',
    formel: 'Ein neuer Wert ersetzt den alten, der Name bleibt.',
    // Die Schublade steht für Ordner.
    fremd: ['Schublade', 'Schachtel', 'Behälter'],
  },
};

/** Ausnahmen von der Satzsuche: Begriff, ausgeschlossenes Bild, eine Textstelle im geprüften Satzpaar und die Begründung. */
export const METAPHER_AUSNAHMEN: ReadonlyArray<{ begriff: MetaphorId; fremd: string; stelle: string; grund: string }> = [
  {
    begriff: 'router',
    fremd: 'Tor',
    stelle: 'Gateway',
    grund: 'Das Fachwort „Gateway“ heißt wörtlich „Tor“ und darf so erklärt werden (Handbuch „IP-Adressen und Router“).',
  },
];

const escape = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Erkennt einen Begriff am Wortanfang, auch in Zusammensetzungen („Portnummer“, nicht „Report“). */
export const begriffMuster = (id: MetaphorId): RegExp => new RegExp(`(?<![\\p{L}])(${METAPHERN[id].erkennen.map(escape).join('|')})`, 'iu');

/** Erkennt ein ausgeschlossenes Bild als ganzes Wort, auch in der Mehrzahl („Tür“, „Türen“; nicht „Türkis“). */
export const fremdMuster = (f: string): RegExp => new RegExp(`(?<![\\p{L}])${escape(f)}(e|en|n|s)?(?![\\p{L}])`, 'u');

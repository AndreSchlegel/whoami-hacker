import type { TextDef } from '../../engine/types';
import type { MetaphorId } from './metaphern';
import { UI } from './ui';

/**
 * Erklärvideos im Handbuch (explainer-videos, design.md D10–D16). Ein Video besteht aus Szenen mit Untertitel, Dauer
 * und einer Bildbeschreibung; der Player (`ui/explainer/Player.tsx`) zeichnet sie mit SVG und CSS, ohne Ton.
 *
 * Aufbau (D16): zuerst das allgemeine Konzept mit einer durchgehenden Metapher aus `metaphern.ts` (Bild und Fachwort
 * nebeneinander), dann genau eine Szene „Wo der Vergleich hinkt“, der Bezug zum Spiel höchstens am Ende. Keine Figur
 * des Spiels, getippt wird von einem namenlosen Cursor. Untertitel ohne Lexikon-Verweise, mit Lesezeit
 * (≥ 1500 + 600 × Wörter ms, `videos.content.test.ts`).
 *
 * Bildarten kommen mit ihren Videos dazu (D14): Schritt 2 bringt `terminal` und `board`, später folgen `tree`,
 * `packets`, `book`, `house` und `wheel`.
 */
export type VideoId = 'terminal' | 'dateien' | 'internet' | 'dns' | 'ports' | 'geheimschrift';

export type SceneRole = 'konzept' | 'hinkt' | 'spiel';

/** Eine Zeile im Terminal-Bild: Eingabe (Zeichen für Zeichen), Ergänzung per Tab, per Pfeil hoch zurückgeholt, Ausgabe. */
export interface TerminalLine {
  /** Getippter Teil der Eingabe (bei `recall` der zurückgeholte Befehl). */
  input?: string;
  /** Rest, den Tab ergänzt („wh“ + „oami“). */
  complete?: string;
  /** Die Eingabe kommt mit der Pfeiltaste nach oben zurück, statt getippt zu werden. */
  recall?: boolean;
  /** Ordner im Prompt (Vorgabe „~“), etwa „~/Schule“ nach `cd Schule`. */
  cwd?: string;
  output?: string[];
}

export interface TerminalPicture {
  kind: 'terminal';
  lines: TerminalLine[];
}

/** Ruhige Text-Tafel (Konzept-Szenen, „Wo der Vergleich hinkt“); die erste Zeile ist die Überschrift. */
export interface BoardPicture {
  kind: 'board';
  lines: string[];
  /** Kleines Symbol neben der Tafel. */
  icon?: 'eis';
}

/** Ein Eintrag im Dateisystem: mit `children` ein Ordner (auch leer), ohne eine Datei. */
export interface TreeNode {
  name: string;
  children?: TreeNode[];
}

/**
 * Ordner als Schubladen in Schubladen oder als Baum (Video „Dateien“). Pfade der Knoten ergeben sich aus den Namen
 * („/“ als Wurzel, darunter „/home“, „/home/kim“ …).
 */
export interface TreePicture {
  kind: 'tree';
  /** `schubladen`: verschachtelte Kästen, der innerste zeigt seinen Inhalt als Schubladen; `baum`: eingerückt mit Linien. */
  view: 'schubladen' | 'baum';
  nodes: TreeNode[];
  /** Pfade der Ordner, deren Inhalt zu sehen ist. */
  open: string[];
  /** Pfad, der als Wegbeschreibung ruhig leuchtet; seine Teile leuchten nacheinander auf. */
  highlight?: string;
}

/** Ein Haus (Gerät mit Hausnummer) oder ein Postamt (Router) im Post-Netz; Lage in Bühnen-Einheiten (400 × 225). */
export interface NetHost {
  id: string;
  kind: 'haus' | 'postamt';
  /** Unter dem Symbol: die Hausnummer (IP-Adresse) bzw. das Fachwort. */
  label: string;
  x: number;
  y: number;
}

/** Eine beschriftete Postkarte, die vom ersten bis zum letzten Ort ihres Wegs reist. */
export interface PacketCard {
  label: string;
  path: string[];
}

/**
 * Post-Netz mit Datenpaketen (Video „Internet“): Häuser und Postämter mit Wegen, nummerierte Postkarten reisen
 * nacheinander los, jede auf ihrem Weg, und warten am Ziel in Ankunftsreihenfolge.
 */
export interface PacketPicture {
  kind: 'packets';
  hosts: NetHost[];
  links: [string, string][];
  cards: PacketCard[];
  /** Am Ziel werden die Karten zum Schluss nach ihrer Beschriftung sortiert. */
  sort?: boolean;
  /** Beschriftung einer Antwortkarte, die nach der Ankunft auf dem umgekehrten Weg der ersten Karte zurückkommt. */
  reply?: string;
}

/**
 * Telefonbuch bzw. Kontaktliste (Video „DNS“): Namen mit Adressen. Mit `lookup` wird ein Name nachgeschlagen: Die
 * Frage erscheint, die Suche geht Zeile für Zeile bis zum Eintrag, dann steht die Adresse als Antwort darunter.
 */
export interface BookPicture {
  kind: 'book';
  /** Überschrift über der Liste (Bild und Fachwort). */
  title: string;
  entries: { name: string; address: string }[];
  lookup?: string;
}

/**
 * Haus mit nummerierten Türen (Video „Ports“): Eine Tür mit `label` ist offen, dahinter wartet ein Dienst; ohne `label`
 * ist sie zu. Mit `knock` kommt eine Anfrage an die Tür mit dieser Nummer.
 */
export interface HousePicture {
  kind: 'house';
  /** Hausnummer am Dach (IP-Adresse). */
  address?: string;
  doors: { nr: number; label?: string }[];
  knock?: number;
}

/**
 * Geheimschrift (Video „Geheimschrift“): Ansicht `karte` ist eine Postkarte, deren Adresse lesbar bleibt, während der
 * Text Buchstabe für Buchstabe zur Geheimschrift wird. Ansicht `scheibe` ist die Caesar-Scheibe: Der äußere Ring dreht
 * sich um `shift` Stellen, dann wird `text` daneben verschlüsselt. Mit `showKey` steht die Verschiebung als Schlüssel
 * daneben und die Scheibe ist schon gedreht.
 */
export interface WheelPicture {
  kind: 'wheel';
  view: 'karte' | 'scheibe';
  /** Verschiebung nach vorn (1–25). */
  shift: number;
  /** Klartext in Großbuchstaben A–Z mit Leerzeichen. */
  text: string;
  /** Adresszeilen der Postkarte (nur Ansicht `karte`). */
  address?: string[];
  showKey?: boolean;
}

export type ScenePicture = TerminalPicture | BoardPicture | TreePicture | PacketPicture | BookPicture | HousePicture | WheelPicture;

export interface Scene {
  id: string;
  role: SceneRole;
  caption: TextDef;
  durationMs: number;
  picture: ScenePicture;
}

export interface VideoDef {
  id: VideoId;
  title: string;
  /** Handbuch-Eintrag, an dem das Video hängt. */
  handbook: string;
  /** Allgemeines Informatik-Konzept des Videos. */
  concept: string;
  /** Bilder aus der Bilderliste (D15), die das Video trägt. */
  metaphors: MetaphorId[];
  scenes: Scene[];
}

const fill = (s: string, p: Record<string, string>) => s.replace(/\{(\w+)\}/g, (_, k: string) => p[k] ?? '');

/** Meldung des Spiels zu einem unbekannten Befehl mit Vorschlag, auf zwei Zeilen (passt auf die Bühne). */
const unknownSuggest = fill(UI['term.unknownSuggest'], { input: 'whoamu', suggestion: 'whoami' }).split(/(?<=\.) /);

/**
 * Beispielordner des Videos „Dateien“ (D5): /home/kim mit Musik, Schule und Spiele, ohne die Ordnernamen des ag-pc und
 * ohne Namen mit Punkt am Anfang.
 */
const KIM: TreeNode = {
  name: 'kim',
  children: [
    { name: 'Musik', children: [{ name: 'lied.mp3' }] },
    { name: 'Schule', children: [{ name: 'stundenplan.txt' }] },
    { name: 'Spiele', children: [] },
    { name: 'witze.txt' },
  ],
};
/** Der ganze Baum von der Wurzel bis zu kim. */
export const DATEIEN_BAUM: TreeNode[] = [{ name: '/', children: [{ name: 'home', children: [KIM] }] }];
/** Nur die Schublade kim mit ihrem Inhalt (auch Bild der Einführungskarte, ohne Baum). */
export const DATEIEN_SCHUBLADE: TreeNode[] = [KIM];
const kimLs = (KIM.children ?? []).map((n) => (n.children ? `${n.name}/` : n.name));

/**
 * Post-Netz der Videos „Internet“ (D5): Hausnummern nur aus 198.51.100.0/24 und 203.0.113.0/24, keine Spieladresse,
 * keine Zahl, die eine Verschiebung aus Mission 4 oder ein Port der Kiste ist (Inhaltstest).
 */
export const NETZ_HOSTS: NetHost[] = [
  { id: 'a', kind: 'haus', label: '198.51.100.10', x: 50, y: 100 },
  { id: 'r1', kind: 'postamt', label: 'Router', x: 145, y: 58 },
  { id: 'r2', kind: 'postamt', label: 'Router', x: 255, y: 58 },
  { id: 'r3', kind: 'postamt', label: 'Router', x: 200, y: 148 },
  { id: 'b', kind: 'haus', label: '203.0.113.20', x: 350, y: 100 },
];
export const NETZ_LINKS: [string, string][] = [
  ['a', 'r1'],
  ['r1', 'r2'],
  ['r2', 'b'],
  ['r1', 'r3'],
  ['r3', 'r2'],
];
const DIREKT = ['a', 'r1', 'r2', 'b'];
const UMWEG = ['a', 'r1', 'r3', 'r2', 'b'];
/** Drei nummerierte Postkarten, die zweite auf einem Umweg; am Ziel sortiert (auch Bild der Netzwerk-Karte). */
export const NETZ_PAKETE: PacketPicture = {
  kind: 'packets',
  hosts: NETZ_HOSTS,
  links: NETZ_LINKS,
  cards: [
    { label: '1', path: DIREKT },
    { label: '2', path: UMWEG },
    { label: '3', path: DIREKT },
  ],
  sort: true,
};
/**
 * Telefonbuch des Videos „DNS“ (D5): Namen nur aus `.example`, Adressen aus den reservierten Bereichen, kein falscher
 * oder veränderter Eintrag. Der DNS-Server im Spielteil ist der Router des Post-Netzes.
 */
const DNS_EINTRAEGE = [
  { name: 'musik.example', address: '203.0.113.40' },
  { name: 'schule.example', address: '203.0.113.20' },
  { name: 'spiele.example', address: '198.51.100.30' },
];
const DNS_SERVER = '198.51.100.1';
const dnsAnswer = fill(UI['term.dns.answer'], { server: DNS_SERVER, name: 'schule.example', ip: '203.0.113.20' }).split(/(?<=:) /);

/**
 * Haus des Videos „Ports“ (D5, D13): Türnummern ohne Port eines Geräts aus Mission 3 und ohne Zahl, die eine Verschiebung
 * aus Mission 4 ist; Dienste allgemein (Mail, Webseite), keine Kamera, kein Drucker.
 */
const PORT_ADRESSE = '203.0.113.20';
const PORT_DIENSTE: HousePicture['doors'] = [{ nr: 25, label: 'Mail' }, { nr: 443, label: 'Webseite' }, { nr: 8080 }];
const portRow = (nr: number, service: string, meaning: string) => `  ${`${nr}/${service}`.padEnd(10)} ${meaning}`;

/** Schiebt die Buchstaben A–Z um `shift` Stellen nach vorn (wie `caesarShift` im Spiel); alles andere bleibt. */
export function caesarText(text: string, shift: number): string {
  const k = ((shift % 26) + 26) % 26;
  return text.replace(/[A-Z]/g, (c) => String.fromCharCode(((c.charCodeAt(0) - 65 + k) % 26) + 65));
}

/** Beschriftungen der Caesar-Scheibe (auch für Tests und Bildtexte). */
export const wheelKeyLabel = (shift: number) => `Schlüssel: ${shift}`;
export const wheelMapLabel = (shift: number) => `A wird zu ${caesarText('A', shift)}`;

/**
 * Geheimschrift-Beispiel (D5, D13): eigenes Wort, Verschiebung 4 (nicht 7, 11, 15, 19 aus Mission 4 und kein Port aus
 * Mission 3); Adresse ohne echte Person.
 */
const GEHEIM_SHIFT = 4;
const GEHEIM_TEXT = 'HALLO WELT';
const GEHEIM_ADRESSE = ['An die Empfänger:in', 'Sonnenweg 5', '12345 Musterstadt'];
const GEHEIM_DATEI = 'karte.txt';

/** Postkarte in Geheimschrift (auch Bild der Verschlüsselungs-Karte). */
export const GEHEIM_KARTE: WheelPicture = { kind: 'wheel', view: 'karte', shift: GEHEIM_SHIFT, text: GEHEIM_TEXT, address: GEHEIM_ADRESSE };
/** Caesar-Scheibe (auch Bild der Verschlüsselungs-Karte). */
export const GEHEIM_SCHEIBE: WheelPicture = { kind: 'wheel', view: 'scheibe', shift: GEHEIM_SHIFT, text: GEHEIM_TEXT };

/** Nur Häuser und Postämter, ohne Post (auch Bild der Netzwerk-Karte). */
export const NETZ_LEER: PacketPicture = { kind: 'packets', hosts: NETZ_HOSTS, links: NETZ_LINKS, cards: [] };

export const VIDEOS: Record<VideoId, VideoDef> = {
  terminal: {
    id: 'terminal',
    title: 'Terminal: Mit dem Computer in Befehlen sprechen',
    handbook: 'terminal',
    concept: 'Kommandozeile: Befehl, Option und Hilfe',
    metaphors: ['terminal'],
    scenes: [
      {
        id: 'eisdiele',
        role: 'konzept',
        durationMs: 9000,
        caption: 'An der Eisdiele bestellst du kurz und genau: „Eine Kugel Erdbeere, bitte.“',
        picture: { kind: 'board', lines: ['An der Eisdiele', '„Eine Kugel Erdbeere,', 'bitte.“'], icon: 'eis' },
      },
      {
        id: 'befehl',
        role: 'konzept',
        durationMs: 9000,
        caption: 'Im Terminal heißt die Bestellung Befehl: Du tippst ihn und drückst Enter.',
        picture: { kind: 'terminal', lines: [{ input: 'whoami', output: ['gast'] }] },
      },
      {
        id: 'eiskarte',
        role: 'konzept',
        durationMs: 9500,
        caption: 'Die Eiskarte zeigt, was es gibt. Im Terminal ist das help.',
        picture: {
          kind: 'terminal',
          lines: [
            {
              input: 'help',
              output: ['help      zeigt deine Befehle', 'whoami    zeigt, wer du bist', 'clear     leert das Terminal'],
            },
          ],
        },
      },
      {
        id: 'extrawunsch',
        role: 'konzept',
        durationMs: 10000,
        caption: 'Ein Extrawunsch wie „mit Sahne“ heißt bei Befehlen Option: ein Minus und ein Buchstabe.',
        picture: { kind: 'board', lines: ['Extrawunsch = Option', '„… mit Sahne, bitte.“', '<befehl> -<buchstabe>'], icon: 'eis' },
      },
      {
        id: 'hinkt',
        role: 'hinkt',
        durationMs: 13500,
        caption: 'An der Eisdiele versteht man auch „Erdbeer, eine Kugel“. Der Computer führt nur aus, was genau dasteht, und rät nicht.',
        picture: { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Der Computer rät nicht.'] },
      },
      {
        id: 'hilfe',
        role: 'spiel',
        durationMs: 7500,
        caption: 'help whoami erklärt dir einen einzelnen Befehl genauer.',
        picture: { kind: 'terminal', lines: [{ input: 'help whoami', output: [UI['term.detail.whoami'], UI['term.example.whoami']] }] },
      },
      {
        id: 'tab',
        role: 'spiel',
        durationMs: 9500,
        caption: 'Tab ergänzt angefangene Namen. Die Pfeiltaste nach oben holt deinen letzten Befehl zurück.',
        picture: {
          kind: 'terminal',
          lines: [
            { input: 'wh', complete: 'oami', output: ['gast'] },
            { input: 'whoami', recall: true, output: ['gast'] },
          ],
        },
      },
      {
        id: 'unbekannt',
        role: 'spiel',
        durationMs: 10500,
        caption: 'Ein unbekannter Befehl macht nichts kaputt. Das Terminal macht einen Vorschlag, führt aber nichts aus.',
        picture: { kind: 'terminal', lines: [{ input: 'whoamu', output: unknownSuggest }] },
      },
    ],
  },
  dateien: {
    id: 'dateien',
    title: 'Wie Dateien und Ordner aufgebaut sind',
    handbook: 'dateien-pfade',
    concept: 'Dateisystem: Ordner, Baum und Pfad',
    metaphors: ['ordner', 'pfad'],
    scenes: [
      {
        id: 'schublade',
        role: 'konzept',
        durationMs: 13500,
        caption: 'Ein Ordner ist wie eine Schublade. In der Schublade kim liegen die Datei witze.txt und weitere Schubladen: Musik, Schule, Spiele.',
        picture: { kind: 'tree', view: 'schubladen', nodes: DATEIEN_SCHUBLADE, open: ['/kim'] },
      },
      {
        id: 'baum',
        role: 'konzept',
        durationMs: 14500,
        caption: 'Alle Schubladen zusammen bilden das Dateisystem. Gezeichnet sieht es aus wie ein umgedrehter Baum: oben die Wurzel /, darunter home und kim.',
        picture: { kind: 'tree', view: 'baum', nodes: DATEIEN_BAUM, open: ['/', '/home', '/home/kim'] },
      },
      {
        id: 'pfad',
        role: 'konzept',
        durationMs: 13500,
        caption: 'Ein Pfad ist die Wegbeschreibung: /home/kim/Musik heißt ab der Wurzel nach home, dann kim, dann Musik. Schrägstriche trennen die Schritte.',
        picture: { kind: 'tree', view: 'baum', nodes: DATEIEN_BAUM, open: ['/', '/home', '/home/kim', '/home/kim/Musik'], highlight: '/home/kim/Musik' },
      },
      {
        id: 'hinkt',
        role: 'hinkt',
        durationMs: 15000,
        caption: 'Eine Schublade wird irgendwann voll, ein Ordner kaum. Er ist nur eine Liste von Namen, die Daten liegen woanders auf dem Speicher.',
        picture: { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Ein Ordner ist nur', 'eine Liste von Namen.'] },
      },
      {
        id: 'pwd-ls',
        role: 'spiel',
        durationMs: 11500,
        caption: 'pwd („print working directory“) zeigt, in welchem Ordner du bist. ls („list“) zeigt, was darin liegt.',
        picture: {
          kind: 'terminal',
          lines: [
            { input: 'pwd', output: ['/home/kim'] },
            { input: 'ls', output: kimLs },
          ],
        },
      },
      {
        id: 'cd-cat',
        role: 'spiel',
        durationMs: 10500,
        caption: 'cd („change directory“) wechselt in einen Ordner, und cat zeigt, was in einer Datei steht.',
        picture: {
          kind: 'terminal',
          lines: [
            { input: 'cd Schule' },
            { input: 'cat stundenplan.txt', cwd: '~/Schule', output: ['Montag: Mathe, Deutsch, Sport'] },
          ],
        },
      },
    ],
  },
  internet: {
    id: 'internet',
    title: 'Wie das Internet Nachrichten zustellt',
    handbook: 'ip-router',
    concept: 'Netz: IP-Adresse, Router, Datenpakete und ping',
    metaphors: ['netz', 'ip-adresse', 'router', 'datenpaket', 'ping'],
    scenes: [
      {
        id: 'hausnummer',
        role: 'konzept',
        durationMs: 12000,
        caption: 'Das Netz ist wie ein Postsystem. Jedes Gerät hat eine Hausnummer, die IP-Adresse, zum Beispiel 198.51.100.10.',
        picture: NETZ_LEER,
      },
      {
        id: 'router',
        role: 'konzept',
        durationMs: 11500,
        caption: 'Eine Nachricht geht nicht direkt ans Ziel, sondern über Postämter. Im Netz heißt das Postamt Router.',
        picture: { kind: 'packets', hosts: NETZ_HOSTS, links: NETZ_LINKS, cards: [{ label: 'Hallo', path: DIREKT }] },
      },
      {
        id: 'pakete',
        role: 'konzept',
        durationMs: 15000,
        caption: 'Große Daten werden auf viele nummerierte Postkarten verteilt, die Datenpakete. Jede kann einen anderen Weg nehmen. Am Ziel wird nach Nummer sortiert.',
        picture: NETZ_PAKETE,
      },
      {
        id: 'antwortkarte',
        role: 'konzept',
        durationMs: 12500,
        caption: 'Eine kurze Karte hin, eine Antwortkarte zurück: So prüft man, ob ein Gerät erreichbar ist. Das heißt ping.',
        picture: { kind: 'packets', hosts: NETZ_HOSTS, links: NETZ_LINKS, cards: [{ label: 'ping', path: DIREKT }], reply: 'Antwort' },
      },
      {
        id: 'hinkt',
        role: 'hinkt',
        durationMs: 12000,
        caption: 'Datenpakete brauchen Millisekunden statt Tage. Und wie Postkarten können sie unterwegs mitgelesen werden, darum gibt es Verschlüsselung.',
        picture: { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Millisekunden statt Tage', 'Mitlesbar wie Postkarten'] },
      },
      {
        id: 'ipconfig',
        role: 'spiel',
        durationMs: 10000,
        caption: 'Im Spiel zeigt ipconfig deine IP-Adresse und deinen Router, in der Ausgabe Gateway genannt.',
        picture: {
          kind: 'terminal',
          lines: [
            {
              input: 'ipconfig',
              output: [
                fill(UI['term.ipconfig.head'], { name: 'laptop' }),
                fill(UI['term.ipconfig.addr'], { ip: '198.51.100.10' }),
                fill(UI['term.ipconfig.gw'], { ip: '198.51.100.1', name: 'router' }),
              ],
            },
          ],
        },
      },
      {
        id: 'ping',
        role: 'spiel',
        durationMs: 13500,
        caption: 'ping fragt ein Gerät, ob es antwortet. Frag nur Geräte aus deinem Auftrag. Ohne Erlaubnis sind fremde Geräte tabu.',
        picture: {
          kind: 'terminal',
          lines: [
            {
              input: 'ping 203.0.113.20',
              output: [
                fill(UI['term.ping.head'], { name: 'server', ip: '203.0.113.20' }),
                ...['12', '14', '13'].map((ms) => fill(UI['term.ping.reply'], { ip: '203.0.113.20', ms })),
                fill(UI['term.ping.ok'], { name: 'server' }),
              ],
            },
          ],
        },
      },
    ],
  },
  dns: {
    id: 'dns',
    title: 'DNS: Das Telefonbuch des Internets',
    handbook: 'dns',
    concept: 'Namensauflösung: zum Namen die Adresse',
    metaphors: ['dns'],
    scenes: [
      {
        id: 'namen',
        role: 'konzept',
        durationMs: 11500,
        caption: 'Menschen merken sich Namen wie schule.example. Geräte im Netz finden sich aber über Adressen aus Zahlen.',
        picture: { kind: 'board', lines: ['Name oder Adresse?', 'schule.example', '203.0.113.20'] },
      },
      {
        id: 'telefonbuch',
        role: 'konzept',
        durationMs: 15000,
        caption: 'DNS ist wie ein Telefonbuch oder die Kontakte im Handy: Es schlägt zum Namen die Nummer nach, hier die Adresse des Geräts.',
        picture: { kind: 'book', title: 'Telefonbuch = DNS', entries: DNS_EINTRAEGE },
      },
      {
        id: 'nachschlagen',
        role: 'konzept',
        durationMs: 13000,
        caption: 'Fragt dein Gerät nach schule.example, sucht ein DNS-Server den Eintrag und antwortet mit 203.0.113.20. Dann geht die Nachricht los.',
        picture: { kind: 'book', title: 'Telefonbuch = DNS', entries: DNS_EINTRAEGE, lookup: 'schule.example' },
      },
      {
        id: 'hinkt',
        role: 'hinkt',
        durationMs: 12500,
        caption: 'Es gibt nicht ein Telefonbuch, sondern viele DNS-Server. Sie merken sich Antworten eine Weile, damit es schneller geht.',
        picture: { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Viele DNS-Server', 'merken sich Antworten.'] },
      },
      {
        id: 'nslookup',
        role: 'spiel',
        durationMs: 9500,
        caption: 'Im Spiel fragt nslookup mit einem Namen den DNS-Server nach der Adresse.',
        picture: {
          kind: 'terminal',
          lines: [{ input: 'nslookup schule.example', output: [fill(UI['term.dns.ask'], { ip: DNS_SERVER }), ...dnsAnswer] }],
        },
      },
    ],
  },
  ports: {
    id: 'ports',
    title: 'Ports: Die Türen eines Geräts',
    handbook: 'ports',
    concept: 'Dienste hinter Ports',
    metaphors: ['port'],
    scenes: [
      {
        id: 'haus',
        role: 'konzept',
        durationMs: 11500,
        caption: 'Ein Gerät im Netz ist wie ein Haus mit vielen nummerierten Türen. Diese Türen heißen Ports.',
        picture: { kind: 'house', address: PORT_ADRESSE, doors: PORT_DIENSTE.map((d) => ({ nr: d.nr })) },
      },
      {
        id: 'dienste',
        role: 'konzept',
        durationMs: 13000,
        caption: 'Hinter einer offenen Tür wartet ein Dienst: hinter 443 eine Webseite, hinter 25 der Mail-Dienst. Tür 8080 ist zu.',
        picture: { kind: 'house', address: PORT_ADRESSE, doors: PORT_DIENSTE },
      },
      {
        id: 'anfrage',
        role: 'konzept',
        durationMs: 14500,
        caption: 'Eine Anfrage kommt mit Hausnummer und Türnummer an, also mit IP-Adresse und Port, hier 443. So landet sie beim richtigen Dienst.',
        picture: { kind: 'house', address: PORT_ADRESSE, doors: PORT_DIENSTE, knock: 443 },
      },
      {
        id: 'hinkt',
        role: 'hinkt',
        durationMs: 13000,
        caption: 'Ein Haus hat wenige Türen, ein Gerät über 65.000 Ports. Offen heißt nur: Dahinter wartet ein Programm auf Anfragen.',
        picture: { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Über 65.000 Ports', 'Offen: Ein Programm wartet.'] },
      },
      {
        id: 'scan',
        role: 'spiel',
        durationMs: 13000,
        caption: 'scan zeigt die offenen Ports eines Geräts, nur mit Erlaubnis. Wie bei echten Türen: offen heißt nicht eingeladen.',
        picture: {
          kind: 'terminal',
          lines: [
            {
              input: `scan ${PORT_ADRESSE}`,
              output: [fill(UI['term.scan.head'], { name: 'server', ip: PORT_ADRESSE }), portRow(25, 'smtp', 'Mail'), portRow(443, 'https', 'Webseite (verschlüsselt)')],
            },
          ],
        },
      },
    ],
  },
  geheimschrift: {
    id: 'geheimschrift',
    title: 'Geheimschrift und Schlüssel',
    handbook: 'caesar',
    concept: 'Verschlüsselung mit Schlüssel',
    metaphors: ['verschluesselung', 'schluessel'],
    scenes: [
      {
        id: 'postkarte',
        role: 'konzept',
        durationMs: 12500,
        caption: 'Verschlüsselung ist wie eine Postkarte in Geheimschrift: Die Adresse ist lesbar, den Text kann nur die Empfänger:in lesen.',
        picture: GEHEIM_KARTE,
      },
      {
        id: 'scheibe',
        role: 'konzept',
        durationMs: 14500,
        caption: `Eine alte Geheimschrift heißt Caesar: Jeder Buchstabe rückt um gleich viele Stellen weiter. Bei ${GEHEIM_SHIFT} wird aus A ein ${caesarText('A', GEHEIM_SHIFT)}.`,
        picture: GEHEIM_SCHEIBE,
      },
      {
        id: 'schluessel',
        role: 'konzept',
        durationMs: 14000,
        caption: `Die Zahl ${GEHEIM_SHIFT} ist hier der Schlüssel. Ihn kennen nur Absender:in und Empfänger:in. So schützt Verschlüsselung vor Fremden, die mitlesen.`,
        picture: { ...GEHEIM_SCHEIBE, showKey: true },
      },
      {
        id: 'hinkt',
        role: 'hinkt',
        durationMs: 11500,
        caption: 'Caesar ist in Sekunden geknackt, es gibt nur 25 Verschiebungen. Heute rechnen Computer mit riesigen Schlüsseln.',
        picture: { kind: 'board', lines: ['Wo der Vergleich hinkt', 'Caesar: nur 25 Verschiebungen', 'Heute: riesige Schlüssel'] },
      },
      {
        id: 'labor',
        role: 'spiel',
        durationMs: 14500,
        caption: 'Im Kryptolabor oder mit caesar schiebst du die Buchstaben einer Datei zurück. Eigene Wörter probierst du am besten auf Papier aus.',
        picture: {
          kind: 'terminal',
          lines: [
            { input: `cat ${GEHEIM_DATEI}`, output: [caesarText(GEHEIM_TEXT, GEHEIM_SHIFT)] },
            { input: `caesar ${GEHEIM_SHIFT} ${GEHEIM_DATEI}`, output: [UI['term.caesar.head'].replace('{shift}', String(GEHEIM_SHIFT)), GEHEIM_TEXT] },
          ],
        },
      },
    ],
  },
};

const treeNames = (nodes: readonly TreeNode[]): string[] => nodes.flatMap((n) => [n.name, ...treeNames(n.children ?? [])]);

/** Alle Texte, die im Bild einer Szene stehen (für Inhaltstests: Spoiler, Bilderliste). */
export function pictureTexts(p: ScenePicture): string[] {
  switch (p.kind) {
    case 'terminal':
      return p.lines.flatMap((l) => [l.input ?? '', l.complete ? `${l.input ?? ''}${l.complete}` : '', ...(l.output ?? [])]).filter(Boolean);
    case 'board':
      return p.lines;
    case 'tree':
      return [...treeNames(p.nodes), p.highlight ?? ''].filter(Boolean);
    case 'packets':
      return [...p.hosts.map((h) => h.label), ...p.cards.map((c) => c.label), p.reply ?? ''].filter(Boolean);
    case 'book':
      return [p.title, ...p.entries.flatMap((e) => [e.name, e.address]), p.lookup ?? ''].filter(Boolean);
    case 'house':
      return [p.address ?? '', ...p.doors.flatMap((d) => [String(d.nr), d.label ?? '']), p.knock === undefined ? '' : `Port ${p.knock}`].filter(Boolean);
    case 'wheel':
      return [
        p.text,
        caesarText(p.text, p.shift),
        ...(p.address ?? []),
        ...(p.view === 'scheibe' ? [wheelMapLabel(p.shift), ...(p.showKey ? [wheelKeyLabel(p.shift)] : [])] : []),
      ];
  }
}

/** Gesamtdauer eines Videos in Millisekunden. */
export const videoDuration = (v: VideoDef) => v.scenes.reduce((sum, s) => sum + s.durationMs, 0);

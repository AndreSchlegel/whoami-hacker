import type { FsNode } from '../../engine/types';

/**
 * Übungskiste (Gremium 23.12.2026, Spielspaß 1, Stufe 1): freiwillige Knobeleien auf dem eigenen Laptop. Nichts davon
 * ist ein Auftrag. Es gibt keinen Zähler, kein „gelöst“ und keine Fehlversuche; die Belohnung ist die Pointe im Text.
 * Wann ein Ordner da ist, leitet `logic/uebungskiste.ts` aus dem Beat und den freigeschalteten Befehlen ab. Die Namen in
 * `flag` stehen nie im Spielstand. Namen nur ASCII, Texte unabhängig vom Stil.
 */
export const BOX_DIR = 'uebungskiste';
/** Sichtbar nach Mission 2 bzw. nach Mission 4 (abgeleitet, nie gespeichert). */
export const BOX_M2 = 'uebungskiste.m2';
export const BOX_M4 = 'uebungskiste.m4';

const file = (name: string, lines: readonly string[]): FsNode => ({ name, lines: lines.map((text) => ({ text })) });
const dir = (name: string, children: FsNode[], flag?: string): FsNode => ({ name, children, ...(flag ? { flag } : {}) });

// ── Nach Mission 2: Wer hat den letzten Keks? ──

/**
 * Lösungsweg: `grep dose` zeigt, dass der letzte Keks zwischen 16:39 und 16:45 verschwindet. `grep 16:4` zeigt, wer da
 * in der Küche war: niemand, außer dem Wind und Brumm. `ls -a` führt zu den Verdächtigen in `.verdacht`.
 */
export const KEKS_LOG: readonly string[] = [
  '14:00 licht   an',
  '14:01 tuer    Kiwi rein',
  '14:02 dose    frisch gefüllt, 9 Kekse',
  '14:03 zettel  „Kekse sind für alle da!“ (klebt am Kühlschrank)',
  '14:04 dose    Deckel auf und zu, noch 8 Kekse',
  '14:05 tuer    Kiwi raus',
  '14:17 tuer    Raptor rein',
  '14:18 dose    Deckel auf und zu, noch 7 Kekse',
  '14:19 kessel  Wasser kocht',
  '14:21 tuer    Raptor raus',
  '14:22 kessel  Wasser kocht immer noch',
  '14:30 brumm   Akku voll. Fahre los.',
  '14:34 brumm   Hindernis: Stuhlbein. Fahre drum herum.',
  '14:41 brumm   Hindernis: anderes Stuhlbein. Fahre drum herum.',
  '14:52 brumm   Fertig. Boden sauber. Lade auf.',
  '15:02 tuer    Pixel rein',
  '15:03 dose    Deckel auf und zu, noch 6 Kekse',
  '15:03 dose    Deckel auf und zu, noch 5 Kekse',
  '15:04 tuer    Pixel raus',
  '15:10 wasser  Hahn tropft',
  '15:11 wasser  Hahn tropft',
  '15:12 wasser  Hahn tropft',
  '15:20 tuer    Nyx rein',
  '15:21 wasser  Hahn zu',
  '15:22 dose    Deckel auf und zu, noch 4 Kekse',
  '15:23 tuer    Nyx raus',
  '15:36 tuer    Kiwi rein',
  '15:37 kessel  Wasser kocht',
  '15:38 dose    Deckel auf und zu, noch 3 Kekse',
  '15:40 tuer    Kiwi raus',
  '15:41 licht   aus',
  '15:58 licht   an',
  '15:58 tuer    Raptor rein',
  '15:59 toaster zwei Scheiben rein',
  '16:02 toaster zwei Scheiben raus, eine davon schwarz',
  '16:03 fenster auf, wegen Rauch',
  '16:04 tuer    Raptor raus',
  '16:15 tuer    Pixel rein',
  '16:16 dose    Deckel auf und zu, noch 2 Kekse',
  '16:17 tuer    Pixel raus',
  '16:30 brumm   Akku voll. Fahre los.',
  '16:33 brumm   Hindernis: Stuhlbein. Fahre drum herum.',
  '16:38 tuer    Raptor rein',
  '16:39 dose    Deckel auf, noch 1 Keks',
  '16:40 tuer    Raptor raus',
  '16:42 fenster klappert, starker Wind',
  '16:43 tuer    auf und zu, Pixel guckt nur, geht nicht rein',
  '16:44 fenster Windstoß',
  '16:44 dose    umgekippt',
  '16:45 dose    leer',
  '16:45 brumm   Hindernis: klein, rund. Fahre NICHT drum herum.',
  '16:46 brumm   Hindernis weg. Geräusch: knack.',
  '16:49 tuer    Kiwi rein',
  '16:50 dose    aufgestellt, Deckel auf und zu, leer',
  '16:51 tuer    Kiwi raus, sehr langsam',
  '16:58 brumm   Fertig. Boden sauber. Lade auf.',
  '17:05 licht   aus',
];

const KUECHE = dir('kueche', [
  file('fall.txt', [
    'Der letzte Keks ist weg! keks.log schreibt mit, was in der Küche passiert.',
    'Leider schreibt es ALLES mit. Lies nicht jede Zeile, filtere.',
    'Ich war es nicht. Als ich ging, war noch einer in der Dose.',
    'Hast du einen Verdacht? Dann such die Verdächtigen.',
    'Sie verstecken sich in diesem Ordner. – Raptor',
  ]),
  file('keks.log', KEKS_LOG),
  file('.nicht-lesen.txt', [
    'Da steht „nicht lesen“, und du liest es. Sehr gut.',
    'Merk dir: Ein Punkt vor dem Namen versteckt eine Datei. Er schützt sie nicht.',
  ]),
  dir('.verdacht', [
    file('brumm.txt', [
      'Erwischt! Brumm ist der Saugroboter.',
      'Der Wind wirft die Dose um, der Keks rollt los, Brumm saugt ihn ein.',
      'Im Protokoll heißt das „Hindernis weg“. Brumm nennt es: Boden sauber.',
      'Strafe: keine. Brumm hat danach sogar die Brösel weggemacht.',
    ]),
    file('fenster.txt', ['Heiße Spur! Der Wind hat die Dose umgeworfen.', 'Aber Wind isst keine Kekse. Wo rollt der Keks hin?']),
    file('kiwi.txt', ['Kiwi kam erst um 16:49. Da war die Dose schon leer.', 'Unschuldig. Und sehr, sehr traurig.']),
    file('pixel.txt', ['Pixel hat um 16:43 nur geguckt und ging nicht rein.', 'Unschuldig. Gucken kostet keine Kekse.']),
    file('raptor.txt', ['Als Raptor ging, war noch ein Keks da. Steht im Protokoll.', 'Unschuldig. Aber wer hat den Deckel offen gelassen? Eben.']),
  ]),
]);

// ── Nach Mission 4: drei Zettel, jeder verrät den Weg zum nächsten ──

/** Verschiebung je Zettel. Zettel 2 steht dazu rückwärts, Zettel 3 kommt ohne E aus. */
export const ZETTEL_SHIFTS = { 'zettel-1.txt': 5, 'zettel-2.txt': 8, 'zettel-3.txt': 17 } as const;

/** Nur Geheimtext, wie bei der Notiz aus Mission 4; die Klartexte prüft `uebungskiste.content.test.ts`. */
const ZETTEL = dir(
  'zettel',
  [
    file('zettel-1.txt', [
      'LZY LJRFHMY. IJW JWXYJ EJYYJQ BFW EZR BFWRBJWIJS.',
      'KZJW EJYYJQ EBJN EFJMQXY IZ INJ GJNSJ JNSJW XUNSSJ.',
      'XT BJNY NXY JW AJWXHMTGJS. IFSFHM QNJX NMS ATS MNSYJS.',
      'PNBN',
    ]),
    // Die erste Zeile hat keine Buchstaben: `caesar alle` zeigt nur sie und hilft hier nicht.
    file('zettel-2.txt', [
      '--- 2 ---',
      '.BSMXAMZ .VMAMT ABZMIESKMCZ IR BAVVIS CL',
      '.M AIL :MJIBAPKCJ VQM BTPMN QMZL TMBBMH VQ',
      '.PKIV TPMIH .MVZWD HVIO I AIL BAQ ZMCNIL',
    ]),
    file('zettel-3.txt', [
      '--- 3 ---',
      'ERTYKJ ZD WCLI: BERTB, BERTB.',
      'NRJ NRI URJ? NRJ BERTBK UR?',
      'BZNZ DRDGWK BERTBSIFK.',
      'UL BERTBJK AR RLTY XREQ XLK. URJ NRI JKRIB.',
    ]),
  ],
  BOX_M4,
);

// ── Nach Mission 4: drei fast gleiche Rezepte ──

/** Prüfsumme des echten Rezepts (das mit der Gurke). */
export const WAFFEL_CHECKSUM = 'E146-2442';
export const WAFFEL_ORIGINAL = 'rezept-2.txt';
const waffeln = (name: string, last: string) => file(name, ['Waffeln nach Art der NEON-Küche', '250 g Mehl, 2 Eier, 2 Löffel Zucker', 'ein Viertelliter Milch, etwas Butter', last, 'Rühren, backen, sofort aufessen.']);

const WAFFELN = dir(
  'waffeln',
  [
    file('original-gesucht.txt', [
      'Drei Rezepte, nur eins ist echt. In den anderen steht eine falsche Zeile.',
      `Prüfsumme vom echten Rezept: ${WAFFEL_CHECKSUM}`,
      'Rate erst mit den Augen, dann prüf nach.',
      'Und wenn du dich wunderst: Der Ordner hat noch ein Versteck. – Kiwi',
    ]),
    waffeln('rezept-1.txt', '1 Prise Salz'),
    waffeln(WAFFEL_ORIGINAL, '1 saure Gurke, fein gerieben'),
    waffeln('rezept-3.txt', '1 Prise Zimt'),
    file('.gurke.txt', [
      'Ja, wirklich: Das Rezept mit der Gurke ist das echte.',
      'Was normal aussieht, kann gefälscht sein. Was komisch aussieht, kann echt sein.',
      'Eine Prüfsumme sagt nicht, ob etwas gut ist. Sie sagt nur, ob es unverändert ist.',
      'Ob es schmeckt? Dafür gibt es keinen Befehl.',
    ]),
  ],
  BOX_M4,
);

export const UEBUNGSKISTE: FsNode = dir(
  BOX_DIR,
  [
    file('liesmich.txt', ['Das hier ist kein Auftrag. Es ist zum Knobeln, wenn du Lust hast.', 'Niemand zählt mit, und kaputt geht auch nichts.', 'In kueche wartet ein Krimi. Er riecht nach Schokolade. – Raptor']),
    KUECHE,
    ZETTEL,
    WAFFELN,
  ],
  BOX_M2,
);

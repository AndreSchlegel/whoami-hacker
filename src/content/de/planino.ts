import type { DialDef, FileLine, FsNode, HostDef, MarkTaskDef, TaskId } from '../../engine/types';

/**
 * Mission 6 „Der Preis von gratis“ (design.md D4 bis D8, D12): Mitschnitt, Unterlagen, Schalter und Karten der erfundenen
 * App „Planino“. Alle Aufgaben rechnen auf diesen Daten (`logic/pruefstand.ts`); Beschriftungen stehen in `ui/m6.ts`.
 * Adressen nur aus 203.0.113.0/24, Namen nur mit `.example`.
 */

export const IP = { planino: '203.0.113.10', glanzwerbung: '203.0.113.66', zeit: '203.0.113.5' } as const;
export type Empfaenger = keyof typeof IP;

/** Art einer Zeile. Sie bestimmt, wann der Probelauf die Zeile zeigt (D7), und was sie im Profil belegen kann (D5). */
export type LogKind = 'zeit' | 'plan' | 'erinnerung' | 'schirm-abend' | 'nacht' | 'schirm-nacht' | 'ort-oeffnen' | 'ort-unterwegs' | 'kontakte';

export interface LogLine {
  /** `z01` … `z27`, in der Reihenfolge der Datei. */
  id: string;
  day: 'Mo' | 'Di' | 'Mi' | 'Do' | 'Fr';
  time: string;
  to: Empfaenger;
  text: string;
  kind: LogKind;
  /** Nur bei Orten: der Name des Orts. */
  place?: string;
  /** Kurzname der Pinnwand-Karte; nur sammelbare Zeilen haben einen. */
  card?: string;
}

type Raw = [LogLine['day'], string, Empfaenger, string, LogKind, card?: string];
const RAW: Raw[] = [
  ['Mo', '07:02', 'zeit', 'Uhrzeit holen', 'zeit'],
  ['Mo', '07:41', 'planino', 'Stundenplan laden', 'plan'],
  ['Mo', '07:41', 'glanzwerbung', 'Ort: Haltestelle', 'ort-oeffnen'],
  ['Mo', '16:10', 'glanzwerbung', 'Ort: Sporthalle', 'ort-unterwegs', 'Sporthalle'],
  ['Mo', '18:00', 'planino', 'Erinnerung holen: Mathe', 'erinnerung'],
  ['Mo', '18:00', 'glanzwerbung', 'Bildschirm an', 'schirm-abend'],
  ['Mo', '21:30', 'glanzwerbung', 'Ort: Lindenweg', 'ort-unterwegs', 'Lindenweg'],
  ['Di', '03:12', 'planino', 'Mitteilung: Dein Plan vermisst dich!', 'nacht', 'Mitteilung von Planino'],
  ['Di', '03:12', 'glanzwerbung', 'Bildschirm an', 'schirm-nacht', 'Bildschirm an'],
  ['Di', '07:40', 'planino', 'Stundenplan laden', 'plan'],
  ['Di', '07:40', 'glanzwerbung', 'Ort: Haltestelle', 'ort-oeffnen'],
  ['Di', '18:00', 'planino', 'Erinnerung holen: Englisch', 'erinnerung'],
  ['Di', '18:00', 'glanzwerbung', 'Bildschirm an', 'schirm-abend'],
  ['Mi', '16:05', 'glanzwerbung', 'Ort: Sporthalle', 'ort-unterwegs', 'Sporthalle'],
  ['Mi', '19:05', 'planino', 'Kontakte hochladen (84)', 'kontakte'],
  ['Mi', '22:05', 'glanzwerbung', 'Ort: Lindenweg', 'ort-unterwegs', 'Lindenweg'],
  ['Do', '02:58', 'planino', 'Mitteilung: Dein Plan vermisst dich!', 'nacht', 'Mitteilung von Planino'],
  ['Do', '02:58', 'glanzwerbung', 'Bildschirm an', 'schirm-nacht', 'Bildschirm an'],
  ['Do', '07:39', 'planino', 'Stundenplan laden', 'plan'],
  ['Do', '07:39', 'glanzwerbung', 'Ort: Haltestelle', 'ort-oeffnen'],
  ['Do', '15:45', 'glanzwerbung', 'Ort: Eisdiele', 'ort-unterwegs', 'Eisdiele'],
  ['Do', '18:00', 'planino', 'Erinnerung holen: Bio', 'erinnerung'],
  ['Do', '18:00', 'glanzwerbung', 'Bildschirm an', 'schirm-abend'],
  ['Fr', '17:10', 'glanzwerbung', 'Ort: Bahnhof', 'ort-unterwegs', 'Bahnhof'],
  ['Fr', '20:15', 'glanzwerbung', 'Ort: Eisdiele', 'ort-unterwegs', 'Eisdiele'],
  ['Fr', '20:16', 'zeit', 'Uhrzeit holen', 'zeit'],
  ['Fr', '21:10', 'glanzwerbung', 'Ort: Bahnhof', 'ort-unterwegs', 'Bahnhof'],
];

export const MITSCHNITT: readonly LogLine[] = RAW.map(([day, time, to, text, kind, card], i) => ({
  id: `z${String(i + 1).padStart(2, '0')}`,
  day,
  time,
  to,
  text,
  kind,
  ...(text.startsWith('Ort: ') ? { place: text.slice(5) } : {}),
  ...(card ? { card } : {}),
}));

/** Die zwölf sammelbaren Zeilen. */
export const SAMMELBAR: readonly LogLine[] = MITSCHNITT.filter((l) => l.card);
export const lineById = (id: string | undefined): LogLine | undefined => MITSCHNITT.find((l) => l.id === id);
/** Zeile, wie sie in der Datei steht. */
export const logText = (l: LogLine): string => `${l.day}  ${l.time}  ${IP[l.to]}  ${l.text}`;
/** Beschriftung der Karte, etwa „Mo 21:30 Lindenweg“. */
export const cardLabel = (l: LogLine): string => `${l.day} ${l.time} ${l.card ?? l.text}`;
/** Kennung der Pinnwand-Karte zu einer Zeile. */
export const clueOf = (lineId: string): string => `m6-${lineId}`;

// ── Profil (D5) ──

export type Vermutung = 'wohnort' | 'hobby' | 'schlaf';
export const VERMUTUNGEN: readonly Vermutung[] = ['wohnort', 'hobby', 'schlaf'];

/** Regeln der Werbefirma aus `regeln.txt`: Art der Zeile und Zeitfenster in Stunden (über Mitternacht erlaubt). */
export const REGELN: Record<Vermutung, { sagt: 'ort' | 'schirm'; von: number; bis: number }> = {
  wohnort: { sagt: 'ort', von: 21, bis: 7 },
  hobby: { sagt: 'ort', von: 14, bis: 18 },
  schlaf: { sagt: 'schirm', von: 0, bis: 5 },
};

/** Im Stil user liegt je Vermutung der erste Beleg schon da (D11). */
export const VORGABE_USER: Record<Vermutung, string> = { wohnort: 'z07', hobby: 'z04', schlaf: 'z09' };

export type Herkunft = 'getippt' | 'nebenbei' | 'vermutet';
export const HERKUNFT: readonly Herkunft[] = ['getippt', 'nebenbei', 'vermutet'];
/** Vier Karten und woher sie kommen. */
export const HERKUNFT_KARTEN = { klasse: 'getippt', ort: 'nebenbei', schirm: 'nebenbei', sport: 'vermutet' } as const satisfies Record<string, Herkunft>;
export type HerkunftKarte = keyof typeof HERKUNFT_KARTEN;

// ── Geldweg (D6) ──

/** Preise in Euro. `anteilApp`: Von je 10 Euro gehen so viele an die App. */
export const GELD = { anzeigen: 10_000, preisGruppe: 5, preisAlle: 2, anteilApp: 7, monatAnzeigen: 800_000, monatKosten: 2_500 } as const;

export const BETRAGSKARTEN = ['50', '35', '20', '15', '14'] as const;
export const BETRAGSPLAETZE = ['kringel', 'behaelt', 'planino', 'ohne'] as const;
export type Betragsplatz = (typeof BETRAGSPLAETZE)[number];

export const LEISTUNGSKARTEN = ['werbeplaetze', 'platz', 'aufmerksamkeit', 'namen'] as const;
export type Leistung = (typeof LEISTUNGSKARTEN)[number];
/** Wer wofür zahlt oder was gibt. */
export const LEISTUNGEN = { 'kringel-wofuer': 'werbeplaetze', 'planino-wofuer': 'platz', 'toni-gibt': 'aufmerksamkeit' } as const satisfies Record<string, Leistung>;
export type Leistungsplatz = keyof typeof LEISTUNGEN;

// ── Schalter (D7) ──

export type Schalter = 'mitteilungen' | 'standort' | 'kontakte' | 'hintergrund' | 'teilen' | 'mikrofon';
/** 0 heißt „aus“; 1 heißt „an“, bei Mitteilungen „tagsüber“ und beim Standort „beim Benutzen“; 2 heißt „immer“. */
export const SCHALTER: Record<Schalter, { max: 1 | 2; start: number }> = {
  mitteilungen: { max: 2, start: 2 },
  standort: { max: 2, start: 2 },
  kontakte: { max: 1, start: 1 },
  hintergrund: { max: 1, start: 1 },
  teilen: { max: 1, start: 1 },
  mikrofon: { max: 1, start: 1 },
};
export const SCHALTER_IDS = Object.keys(SCHALTER) as Schalter[];
export type Stellung = Record<Schalter, number>;
export const dialId = (s: Schalter) => `m6-${s}`;

export const ZIELE = ['plan', 'erinnerung', 'nacht', 'werbung', 'kontakte', 'unnoetig'] as const;
export type Ziel = (typeof ZIELE)[number];

// ── Prüfbogen und Empfehlung (D8) ──

export const BOGEN_KARTEN = ['nacht', 'mail', 'sterne', 'kostet'] as const;
export type BogenKarte = (typeof BOGEN_KARTEN)[number];
export const BOGEN = { aufhoeren: 'nacht', loeschen: 'mail' } as const satisfies Record<string, BogenKarte>;
export type BogenFrage = keyof typeof BOGEN;

export const EMPFEHLUNGEN = ['planino', 'stundenfix', 'offenplan'] as const;
export type Empfehlung = (typeof EMPFEHLUNGEN)[number];

// ── Freiwillig: Umfrage ohne Namen (D12) ──

export const UMFRAGE: ReadonlyArray<{ strasse: string; tage: string; text: string }> = [
  { strasse: 'Lindenweg', tage: 'Di+Do', text: 'zufrieden' },
  { strasse: 'Marktplatz', tage: 'Mo+Mi', text: 'zufrieden' },
  { strasse: 'Lindenweg', tage: 'Mo+Mi', text: 'Angst vor Mathe' },
  { strasse: 'Seestraße', tage: 'Mo+Mi', text: 'zu viel Hausaufgaben' },
  { strasse: 'Lindenweg', tage: 'keiner', text: 'zufrieden' },
  { strasse: 'Marktplatz', tage: 'Di+Do', text: 'Pause zu kurz' },
  { strasse: 'Seestraße', tage: 'keiner', text: 'zufrieden' },
  { strasse: 'Marktplatz', tage: 'Fr', text: 'zufrieden' },
];

// ── Flags ──

/** Gelöste Schritte. Aus ihnen folgt auch, welche Ansicht und welche Datei schon da ist; dafür gibt es keine eigenen Flags. */
export const M6 = {
  ort: 'choice:m6-ort-glanzwerbung',
  profil: 'm6.profil.ok',
  irrtum: 'm6.irrtum.ok',
  herkunft: 'm6.herkunft.ok',
  geldweg: 'm6.geldweg.ok',
  probelauf: 'm6.probelauf',
  abfluss: 'm6.abfluss.ok',
  bogen: 'm6.bogen.ok',
  wahl: 'm6.gewaehlt',
  angemeldet: 'm6.angemeldet',
  abgemeldet: 'm6.abgemeldet',
  antwort: 'm6.antwort.gelesen',
} as const;
export const wahlEvent = (e: Empfehlung) => `choice:m6-wahl-${e}`;

// ── Register für den Spielstand (D13): Kennungen `platz:karte` ──

const slots = (plaetze: readonly string[], karten: readonly string[]) => plaetze.flatMap((p) => karten.map((k) => `${p}:${k}`));
const ids = SAMMELBAR.map((l) => l.id);

export const PROFIL_PLAETZE: readonly string[] = VERMUTUNGEN.flatMap((v) => [`${v}1`, `${v}2`]);

export const M6_MARK_TASKS = {
  'm6-profil': { items: slots(PROFIL_PLAETZE, ids), max: 6 },
  'm6-irrtum': { items: slots(VERMUTUNGEN, ids), max: 1 },
  'm6-herkunft': { items: slots(Object.keys(HERKUNFT_KARTEN), HERKUNFT), max: 4 },
  'm6-geldweg': { items: [...slots(BETRAGSPLAETZE, BETRAGSKARTEN), ...slots(Object.keys(LEISTUNGEN), LEISTUNGSKARTEN)], max: 7 },
  'm6-bogen': { items: slots(Object.keys(BOGEN), BOGEN_KARTEN), max: 2 },
} as const satisfies Record<TaskId, MarkTaskDef>;
export type M6Task = keyof typeof M6_MARK_TASKS;

export const M6_DIALS: Record<string, DialDef> = Object.fromEntries(SCHALTER_IDS.map((s) => [dialId(s), { min: 0, max: SCHALTER[s].max, start: SCHALTER[s].start }]));

// ── Das Test-Handy ──

const line = (text: string): FileLine => ({ text });
const file = (name: string, texts: readonly string[], flag?: string): FsNode => ({ name, lines: texts.map(line), ...(flag ? { flag } : {}) });

export const PLANINO_FILES = {
  adressen: [`${IP.planino}  planino.example`, `${IP.glanzwerbung}  glanzwerbung.example`, `${IP.zeit}  zeit.example`],
  regeln: [
    'So bilden wir Gruppen.',
    'Wohnort: derselbe Ort an zwei Tagen zwischen 21 und 7 Uhr.',
    'Hobby: derselbe Ort an zwei Tagen zwischen 14 und 18 Uhr.',
    'Schlaf: Bildschirm in zwei Nächten zwischen 0 und 5 Uhr an.',
  ],
  rechnung: ['Glanzwerbung an Sportladen Kringel:', '10.000 gezeigte Anzeigen, Gruppe „macht Sport“.', '50 Euro.'],
  preisliste: ['1.000 Anzeigen vor allen: 2 Euro.', 'Vor einer passenden Gruppe: 5 Euro.', 'Von je 10 Euro gehen 7 an die App, 3 an uns.', 'Namen geben wir nicht heraus.'],
  antwort: [
    'Wir sind zu dritt. Server und Arbeit kosten im Monat 2.500 Euro.',
    'Werbung für Gruppen bringt uns 2.800 Euro, Werbung für alle nur 1.120 Euro.',
    'Auskunft und Löschung gehen per Mail an uns.',
  ],
  umfrage: UMFRAGE.map((r, i) => `${i + 1}  ${r.strasse.padEnd(10)}  ${r.tage.padEnd(6)}  ${r.text}`),
} as const;

export const TEST_HOME = '/home/test';
export const MITSCHNITT_PATH = `${TEST_HOME}/mitschnitt.log`;

const ROOT: FsNode = {
  name: '',
  children: [
    {
      name: 'home',
      children: [
        {
          name: 'test',
          children: [
            file('adressen.txt', PLANINO_FILES.adressen),
            {
              name: 'mitschnitt.log',
              lines: MITSCHNITT.map((l) => (l.card ? { text: logText(l), marks: [{ clue: clueOf(l.id), mark: l.text }] } : { text: logText(l) })),
            },
            file('regeln.txt', PLANINO_FILES.regeln),
            {
              name: 'Geldweg',
              flag: M6.herkunft,
              children: [file('rechnung.txt', PLANINO_FILES.rechnung), file('preisliste.txt', PLANINO_FILES.preisliste), file('antwort-planino.txt', PLANINO_FILES.antwort)],
            },
            // Freiwillige Aufgabe „Ohne Namen“, erst nach dem Hack-Moment.
            file('umfrage-anonym.txt', PLANINO_FILES.umfrage, M6.abfluss),
          ],
        },
      ],
    },
  ],
};

/** Das Test-Handy der Schule: kein eigenes Übungsnetz, keine Prozesse. Toni Test gibt es nicht. */
export const TEST_HANDY: HostDef = {
  id: 'test-handy',
  home: TEST_HOME,
  account: 'test',
  greeting: ['login.greet.test-handy.1', 'login.greet.test-handy.2'],
  root: ROOT,
  processes: [],
};

/** Lösungen aus D13: Sie dürfen in Startzuständen späterer Missionen nicht vorkommen. */
export const PLANINO_SOLUTION_MARKERS: string[] = ['Glanzwerbung bekommt den Ort', 'Lindenweg', 'Sporthalle', IP.glanzwerbung, 'schläft schlecht', 'Mitteilungen tagsüber'];

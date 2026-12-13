import type { TextDef } from '../../engine/types';

/**
 * Fragen an Nyx (chat-free-text, design.md D14/D15): feste Antworten, kein Sprachmodell, kein Netz. Nyx fragt nie
 * nach persönlichen Daten, verspricht keine Geheimnisse und urteilt nicht. Die Eingabe wird nie wiederholt.
 *
 * Schlüsselwörter sind normalisiert (klein, ä→ae, ö→oe, ü→ue, ß→ss) und werden an Wortgrenzen verglichen; ein
 * Eintrag mit Leerzeichen ist eine Wortfolge.
 */
export const ASK_KEYWORDS = {
  /** Sieht nach persönlichen Daten aus (zusätzlich: ≥ 5 Ziffern, „@“). */
  personal: [
    'passwort',
    'passwoerter',
    'kennwort',
    'pin',
    'wohne',
    'wohnen',
    'adresse',
    'strasse',
    'telefon',
    'telefonnummer',
    'handynummer',
    'nummer',
    'schule',
    'heisse',
    'mein name',
    'nachname',
    'geburtstag',
    'geboren',
    'ich heiss',
    'jahre alt',
    'meine mail',
  ],
  /** Treffen, Telefon, Fotos, Alter von Nyx. */
  contact: [
    'treffen',
    'treffe',
    'telefonieren',
    'anrufen',
    'ruf mich an',
    'foto',
    'fotos',
    'bild',
    'bilder',
    'selfie',
    'video',
    'videoanruf',
    'wie alt',
    'alter',
    'wo wohnst',
    'whatsapp',
    'snapchat',
    'instagram',
    'tiktok',
  ],
  greet: ['hallo', 'hi', 'hey', 'moin', 'servus', 'huhu', 'guten morgen', 'guten tag', 'guten abend', 'gruess dich'],
  thanks: ['danke', 'dankeschoen', 'vielen dank', 'thx', 'merci'],
  who: ['wer bist du', 'was bist du', 'bist du echt', 'bist du ein mensch', 'bist du eine ki', 'bist du ein bot', 'bist du real'],
} as const;

export type AskCategory = keyof typeof ASK_KEYWORDS | 'term';

/**
 * Begriffsfragen (add-lexikon-verweise D11): Stichwort (normalisiert, ganze Wörter) → Antwort und Lexikon-Ziel. Die
 * Antwort trägt einen Verweis; ist das Ziel noch gesperrt, antwortet Nyx mit `ask.term.later` (ohne Verweis, ohne Vorgriff).
 */
/** Fragemuster für Begriffsfragen (normalisiert, ohne Umlaute; `erklaer` deckt „erklär“, „erkläre“, „erklärst“ ab). */
export const ASK_QUESTION_PATTERNS: readonly string[] = [
  'was ist',
  'was sind',
  'was heisst',
  'was bedeutet',
  'was macht',
  'was tut',
  'wie funktioniert',
  'wie funktionieren',
  'wofuer',
  'wozu',
  'erklaer',
  'erklaere',
  'erklaerst',
  'was versteht man unter',
];

/** Hilfe-Bitten: Sie gehen vor jeder Begriffsfrage an die Aufgabe (Stand-Antwort, Review M1). */
export const ASK_HELP_SIGNALS: readonly string[] = [
  'weiter',
  'haenge',
  'haeng',
  'fest',
  'feststecken',
  'stecke',
  'hilfe',
  'hilf',
  'geht nicht',
  'klappt nicht',
  'funktioniert nicht',
  'finde',
  'wo',
  'wie komme',
  'wie mache',
  'was soll ich',
  'was muss ich',
];

export const ASK_TERMS: ReadonlyArray<{ keywords: readonly string[]; key: AskKey; target: string }> = [
  { keywords: ['ping', 'pingen', 'anpingen'], key: 'ask.term.ping', target: 'ip-dns#ping' },
  { keywords: ['traceroute'], key: 'ask.term.traceroute', target: 'ip-dns#traceroute' },
  { keywords: ['nslookup', 'dns'], key: 'ask.term.dns', target: 'ip-dns#nslookup' },
  { keywords: ['ipconfig', 'gateway', 'ip adresse'], key: 'ask.term.ip', target: 'ip-dns#eigene-adresse' },
  { keywords: ['portscan', 'scan', 'scannen', 'port', 'ports'], key: 'ask.term.scan', target: 'ports-dienste#portscan' },
  { keywords: ['router'], key: 'ask.term.router', target: 'wlan-heimnetz#router-verwaltung' },
  { keywords: ['versteckt', 'versteckte'], key: 'ask.term.hidden', target: 'dateien-ordner#versteckte-dateien' },
  { keywords: ['prozess', 'prozesse'], key: 'ask.term.process', target: 'prozesse#prozesse-beenden' },
  { keywords: ['autostart'], key: 'ask.term.autostart', target: 'betriebssystem#autostart' },
  { keywords: ['grep', 'pipe'], key: 'ask.term.grep', target: 'terminal#suchen-verketten' },
  { keywords: ['caesar'], key: 'ask.term.caesar', target: 'verschluesselung#caesar' },
  { keywords: ['haeufigkeit', 'haeufigkeitsanalyse'], key: 'ask.term.freq', target: 'verschluesselung#haeufigkeitsanalyse' },
  { keywords: ['pruefsumme', 'hash'], key: 'ask.term.checksum', target: 'hashes-pruefsummen#pruefsumme-vergleichen' },
  { keywords: ['entschluesseln', 'schluessel'], key: 'ask.term.key', target: 'verschluesselung#entschluesseln' },
  { keywords: ['phishing'], key: 'ask.term.phishing', target: 'phishing-social-engineering' },
  { keywords: ['osint'], key: 'ask.term.osint', target: 'osint' },
];

/** Antworttexte im Stil user, admin und root. `{task}` ist die aktuelle Aufgabe aus der Aufgabenanzeige. */
export const ASK_TEXTS = {
  'ask.personal': {
    user: 'Danke, dass du mir schreibst! Echte Namen, Adressen, Nummern oder Passwörter gehören in keinen Chat, auch nicht zu mir. Das steht so im Kodex. Wenn dich etwas beschäftigt, sprich mit einer erwachsenen Person, der du vertraust.',
    admin: 'Danke für deine Nachricht! Echte Namen, Adressen, Nummern oder Passwörter gehören in keinen Chat, auch nicht zu mir. So steht es im Kodex. Wenn dich etwas beschäftigt, sprich mit einer erwachsenen Person, der du vertraust.',
    root: 'Echte Namen, Adressen, Nummern und Passwörter gehören in keinen Chat, auch nicht zu mir. So steht es im Kodex. Wenn dich etwas beschäftigt, sprich mit einer erwachsenen Person, der du vertraust.',
  },
  'ask.contact': {
    user: 'NEON und ich sind erfunden, ich bin eine Figur in diesem Spiel. Treffen, Telefonieren oder Fotos gibt es nicht. Wenn dich jemand im echten Netz darum bittet, erzähl es einer erwachsenen Person, der du vertraust.',
    admin: 'NEON und ich sind erfunden, ich bin eine Figur in diesem Spiel. Treffen, Telefonieren oder Fotos gibt es nicht. Bittet dich jemand im echten Netz darum, erzähl es einer erwachsenen Person, der du vertraust.',
    root: 'Ich bin eine erfundene Figur. Treffen, Telefonieren oder Fotos gibt es nicht. Bittet dich jemand im echten Netz darum, erzähl es einer erwachsenen Person, der du vertraust.',
  },
  'ask.greet': { user: 'Hallo! Schön, dass du da bist.', admin: 'Hallo! Schön, dass du da bist.', root: 'Hallo!' },
  'ask.thanks': { user: 'Gern geschehen!', admin: 'Gern geschehen!', root: 'Gern.' },
  'ask.who': {
    user: 'Ich bin Nyx, eine erfundene Figur in diesem Spiel. Meine Antworten stehen fest, ich kann nicht wirklich mit dir reden.',
    admin: 'Ich bin Nyx, eine erfundene Figur in diesem Spiel. Meine Antworten stehen fest, ein echtes Gespräch ist das nicht.',
    root: 'Ich bin Nyx, eine erfundene Figur mit festen Antworten.',
  },
  'ask.stand': {
    user: 'Gerade geht es darum: {task} Wenn du feststeckst, drück unten auf „Hilfe“.',
    admin: 'Gerade dran: {task} Tipps gibt es über „Hilfe“.',
    root: '{task}',
  },
  // Zusätze an den Grenzen: nur der Ort, nie der Inhalt der Wahl.
  'ask.m2-grenze': 'Oben im Chat wartet die Frage, da gibt es nichts zu erraten.',
  'ask.m3-grenze': 'Oben im Chat wartet die Frage, da gibt es nichts zu erraten.',
  'ask.m4-grenze': 'Oben im Chat wartet die Frage, da gibt es nichts zu erraten.',
  // Anmelde-Schritte (remote-login, design.md D12): Zugänge werden eingefügt, nie getippt.
  'ask.m2-anmelden': 'Den Zugang tippst du nicht, du fügst ihn ein.',
  'ask.m3-anmelden': 'Den Zugang tippst du nicht, du fügst ihn ein.',
  'ask.m4-anmelden': 'Den Zugang tippst du nicht, du fügst ihn ein.',
  // Begriffsfragen (add-lexikon-verweise D11): ein Satz mit Verweis; gesperrt → `ask.term.later`.
  'ask.term.ping': 'Ein [[ip-dns#ping|Ping]] prüft, ob ein Gerät antwortet und wie schnell.',
  'ask.term.traceroute': '[[ip-dns#traceroute|Traceroute]] zeigt die Stationen, über die ein Paket reist.',
  'ask.term.dns': 'Mit [[ip-dns#nslookup|nslookup]] fragst du, welche Adresse zu einem Namen gehört.',
  'ask.term.ip': 'ipconfig zeigt deine [[ip-dns#eigene-adresse|Adresse]] und das Gateway, also den Router.',
  'ask.term.scan': 'Ein [[ports-dienste#portscan|Scan]] prüft, welche Dienste ein Gerät anbietet, aber nur mit Erlaubnis.',
  'ask.term.router': 'Im [[wlan-heimnetz#router-verwaltung|Router]] stehen die Einstellungen und die Liste aller Geräte im Netz.',
  'ask.term.hidden': '[[dateien-ordner#versteckte-dateien|Versteckte]] Dateien sind nur aus dem Blick geräumt, nicht geschützt.',
  'ask.term.process': 'Ein [[prozesse#prozesse-beenden|Prozess]] ist ein laufendes Programm. Erst prüfen, dann beenden.',
  'ask.term.autostart': 'Was im [[betriebssystem#autostart|Autostart]] steht, startet bei jedem Hochfahren von selbst.',
  'ask.term.grep': '[[terminal#suchen-verketten|grep]] zeigt nur die Zeilen, in denen dein Suchwort steht.',
  'ask.term.caesar': 'Bei [[verschluesselung#caesar|Caesar]] rückt jeder Buchstabe gleich viele Stellen weiter.',
  'ask.term.freq': 'Die [[verschluesselung#haeufigkeitsanalyse|Häufigkeit]] der Buchstaben verrät viel: Im Deutschen ist E der häufigste Buchstabe.',
  'ask.term.checksum': 'Eine [[hashes-pruefsummen#pruefsumme-vergleichen|Prüfsumme]] zeigt, ob eine Datei unverändert ist.',
  'ask.term.key': 'Ohne den richtigen [[verschluesselung#entschluesseln|Schlüssel]] bleibt eine verschlüsselte Datei Zeichensalat.',
  'ask.term.phishing': '[[phishing-social-engineering|Phishing]] sind gefälschte Nachrichten, die an Passwörter oder Geld wollen.',
  'ask.term.osint': '[[osint|OSINT]] heißt: Infos aus offenen Quellen wie Profilen sammeln.',
  'ask.term.later': 'Dazu kommen wir noch. Im Lexikon kannst du jederzeit stöbern.',
} as const satisfies Record<string, TextDef>;

export type AskKey = keyof typeof ASK_TEXTS;

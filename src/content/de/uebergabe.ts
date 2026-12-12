import type { FileLine, FileMark, FsNode } from '../../engine/types';

/**
 * Die Übergabe der Technik-AG auf dem kiste-pc (Mission 4, design.md D6). Dateien, Prüfsummen und Schlüssel sind in
 * allen Stilen gleich. Gespeichert ist nur der Geheimtext der Notiz und von Kiwis Gruß; die Klartexte entstehen erst
 * durch `caesar`. Die `.kiste`-Dateien sind erfunden: Ihre Übungs-Prüfsumme steht fest hier, ihr Inhalt nur als Liste.
 * Alle Namen sind ASCII, Lösungsdateien haben höchstens fünf Zeilen, nirgends steht ein Klartext-Passwort.
 */

const line = (text: string): FileLine => ({ text });
const file = (name: string, lines: string[], extra: Partial<FsNode> = {}): FsNode => ({ name, lines: lines.map(line), ...extra });

/** Flag, ab dem Ordner „Uebergabe“ und „Downloads“ sichtbar sind (Beat `m4-auftrag`). */
export const UEBERGABE_FLAG = 'm4.uebergabe';
/** Flag, ab dem Kiwis Gruß sichtbar ist (Beat `m4-bericht`). */
export const CHALLENGE_FLAG = 'm4.challenge';
/** Ab diesem Flag vergleicht `pruefsumme` mit einem Wert (Beat `m4-pruefsumme`). */
export const HASH_OPEN_FLAG = 'm4.hash.open';
/** Ab diesem Flag entschlüsselt `entschluessele` (Beat `m4-schluessel`). */
export const KEY_OPEN_FLAG = 'm4.key.open';

/** Platzhalter für den Schlüssel: in Verlauf und Zeilen und als „Schlüssel von der Pinnwand“ (Kryptolabor, Chips). */
export const SECRET_MASK = '•••';
/** Caesar-Verschiebung der Notiz bzw. von Kiwis Gruß. */
export const NOTE_SHIFT = 7;
export const GRUSS_SHIFT = 11;

/** Prüfsumme des echten Backups; die Notiz nennt genau diesen Wert. */
export const NOTE_CHECKSUM = '4B7D-2E90';

/** Der Schlüssel aus Herrn Okafors Tresor: ein erfundener Wortschlüssel, nur hier (design.md D6). */
export const BACKUP_KEY = 'MOND-KICKER-TEE-42';

/** Hinweis-IDs der Pinnwand (Quelle: Notiz bzw. Telefonat). */
export const CLUE_CHECKSUM = 'pruefsumme-notiz';
export const CLUE_TRESOR = 'tresor';
export const CLUE_KEY = 'schluessel';

/** Pfade der Übergabe. */
export const UEBERGABE_PATHS = {
  dir: '/home/kiste/Uebergabe',
  liesmich: '/home/kiste/Uebergabe/LIESMICH.txt',
  notiz: '/home/kiste/Uebergabe/notiz-technik-ag.txt',
  logins: '/home/kiste/Uebergabe/login-liste.txt',
  backup: '/home/kiste/Uebergabe/webseite-backup.kiste',
  backupAlt: '/home/kiste/Uebergabe/webseite-backup-alt.kiste',
  gruss: '/home/kiste/Uebergabe/gruss-von-kiwi.txt',
  downloads: '/home/kiste/Downloads',
  backupNeu: '/home/kiste/Downloads/webseite-backup-neu.kiste',
} as const;

/** Dieselben Dateien als Terminal-Argument, gültig aus jedem Ordner (Hinweise, Chips, Kryptolabor). */
export const UEBERGABE_ARG = {
  notiz: '~/Uebergabe/notiz-technik-ag.txt',
  backup: '~/Uebergabe/webseite-backup.kiste',
  gruss: '~/Uebergabe/gruss-von-kiwi.txt',
  backupNeu: '~/Downloads/webseite-backup-neu.kiste',
} as const;

/** Inhalt des Backups nach dem Entschlüsseln (nur als Liste, Bilder werden nicht gezeigt). */
export const BACKUP_CONTENTS = ['index.html', 'programm.txt', 'fotos/ (12 Bilder)'];

/** Notiz der Technik-AG, Caesar mit Verschiebung 7 (Klartext siehe Inhaltstest). */
const NOTIZ_CIPHER = [
  'OHSSV UHJOMVSNLY:PUULU!',
  'KHZ IHJRBW KLY DLIZLPAL SPLNA PU BLILYNHIL.',
  'LJOA PZA UBY KPL KHALP TPA KLY WYBLMZBTTL 4I7K-2L90.',
  'KLU ZJOSBLZZLS OHA OLYY VRHMVY PT AYLZVY.',
  'LBYL ALJOUPR-HN',
];

/** Kiwis Gruß, Caesar mit Verschiebung 11 (root-Challenge). */
const GRUSS_CIPHER = ['HPC OLD WTPDE, SLE NLPDLC OFCNSDNSLFE.', 'HTWWVZXXPY MPT OPY DNSWFPDDPWY.', 'VTHT'];

/**
 * Dateien, mit denen Krypto-Befehle Ereignisse auslösen: ID (Spielstand, Ereignisse) → Pfad, Verschiebung bzw.
 * sammelbare Stellen im Klartext. Nachschlagen nur über `Map` (kein `__proto__`).
 */
export interface CryptoFileDef {
  id: string;
  path: string;
  /** Caesar-Verschiebung des Geheimtexts. */
  shift?: number;
  /** Sammelbare Stellen im Klartext: Zeile → Markierungen (erscheinen nur bei der richtigen Verschiebung). */
  marks?: Record<number, FileMark[]>;
  /** Flag, ohne das das Lesen keine Reaktion auslöst (Kontextbindung der Challenge). */
  readFlag?: string;
  /** Flag, ab dem das Lesen keine Reaktion mehr auslöst (Challenge nach dem Abschicken des Berichts). */
  closedFlag?: string;
}

export const CRYPTO_FILES: readonly CryptoFileDef[] = [
  {
    id: 'notiz',
    path: UEBERGABE_PATHS.notiz,
    shift: NOTE_SHIFT,
    marks: {
      2: [{ clue: CLUE_CHECKSUM, mark: NOTE_CHECKSUM }],
      3: [{ clue: CLUE_TRESOR, mark: 'HERR OKAFOR IM TRESOR' }],
    },
  },
  { id: 'gruss', path: UEBERGABE_PATHS.gruss, shift: GRUSS_SHIFT, readFlag: CHALLENGE_FLAG, closedFlag: 'report.sent:botschaften' },
  { id: 'liesmich', path: UEBERGABE_PATHS.liesmich },
  { id: 'logins', path: UEBERGABE_PATHS.logins },
  { id: 'backup', path: UEBERGABE_PATHS.backup },
  { id: 'backup-alt', path: UEBERGABE_PATHS.backupAlt },
  { id: 'backup-neu', path: UEBERGABE_PATHS.backupNeu },
];

const BY_ID = new Map(CRYPTO_FILES.map((f) => [f.id, f]));
const BY_PATH = new Map(CRYPTO_FILES.map((f) => [f.path, f]));

/** Krypto-Datei zu einer ID (nur eigene Einträge). */
export const cryptoFileById = (id: string): CryptoFileDef | undefined => BY_ID.get(id);
/** Krypto-Datei zu einem kanonischen Pfad (nur eigene Einträge). */
export const cryptoFileByPath = (path: string): CryptoFileDef | undefined => BY_PATH.get(path);
/** IDs aller Krypto-Dateien (Ladeprüfung). */
export const CRYPTO_FILE_IDS: readonly string[] = CRYPTO_FILES.map((f) => f.id);

const blob = (checksum: string, contents?: string[]): Pick<FsNode, 'blob'> => ({ blob: contents ? { checksum, encrypted: { contents } } : { checksum } });

/** Ordner „Uebergabe“ (sichtbar mit `m4.uebergabe`). */
export const UEBERGABE_DIR: FsNode = {
  name: 'Uebergabe',
  flag: UEBERGABE_FLAG,
  children: [
    file('LIESMICH.txt', ['Für Herrn Okafor. Die Notiz ist wie bei Caesar verschlüsselt.', 'Den Schlüssel findet, wer zählt.', '– Technik-AG']),
    file('notiz-technik-ag.txt', NOTIZ_CIPHER),
    // Optional lesbar, keine Lösung: gespeicherte Fingerabdrücke, keine Passwörter (D6/D7).
    file('login-liste.txt', ['Benutzer: okafor, gespeichert: 3F9A-0C21', 'Benutzer: theke, gespeichert: B07E-5D18', 'Benutzer: webseite, gespeichert: 62C4-A9F3']),
    file('webseite-backup.kiste', ['KISTE-BACKUP (verschluesselt)', 'q8#Lm2!vX0@pR7&tZ4%kW9$'], blob(NOTE_CHECKSUM, BACKUP_CONTENTS)),
    file('webseite-backup-alt.kiste', ['KISTE-BACKUP (verschluesselt, alte Fassung)', 'b3!Tz8#Qm1@xV6&hN2%rJ5$'], blob('9C21-6F0A', BACKUP_CONTENTS)),
    file('gruss-von-kiwi.txt', GRUSS_CIPHER, { flag: CHALLENGE_FLAG }),
  ],
};

/** Ordner „Downloads“ mit der Datei aus der Mail `speicher` (gefälscht). */
export const DOWNLOADS_DIR: FsNode = {
  name: 'Downloads',
  flag: UEBERGABE_FLAG,
  children: [file('webseite-backup-neu.kiste', ['KISTE-BACKUP (neu!!)', 'w5@Fd0#Ys3!nC8&gU1%oP6$'], blob('E1A6-0D53'))],
};

/** Lösungsdaten von Mission 4 (Missionsauswahl, Spoiler-Test im Lexikon), aus den Inhalten abgeleitet. */
export const UEBERGABE_SOLUTION_MARKERS: string[] = [NOTE_CHECKSUM, BACKUP_KEY, UEBERGABE_PATHS.backupNeu.split('/').pop()!, `caesar ${BY_ID.get('notiz')!.shift}`];

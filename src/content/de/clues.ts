import { BACKUP_KEY, CLUE_CHECKSUM, CLUE_KEY, CLUE_TRESOR, NOTE_CHECKSUM } from './uebergabe';

export interface ClueDef {
  id: string;
  /** Beschriftung der Karte auf der Pinnwand. */
  label: string;
  /** Was die Karte im Baukasten beisteuert. */
  token: string;
  /** Woher der Hinweis stammt. */
  source: string;
}

/** Hinweise in Mikas Profil. Lösungsrelevant: kruemel, einzug. Alle anderen sind Ablenker. */
export const CLUES: Record<string, ClueDef> = {
  kruemel: { id: 'kruemel', label: 'Hund: Krümel', token: 'Krümel', source: 'Post „Mein Krümel pennt schon wieder“' },
  einzug: {
    id: 'einzug',
    label: 'Krümel kam „vor 10 Jahren“ (Post vom 14.03.2024)',
    token: '2024',
    source: 'Post vom 14.03.2024',
  },
  verein: { id: 'verein', label: 'Verein: FC Neonstadt', token: 'FCNeonstadt', source: 'Profil-Bio' },
  schule: { id: 'schule', label: 'Schule: Lichtenberg-Schule', token: 'Lichtenberg', source: 'Profil-Bio' },
  pizza: { id: 'pizza', label: 'Mag Pizza', token: 'Pizza', source: 'Post „Pizza-Freitag“' },
  geburtstag: {
    id: 'geburtstag',
    label: '15. Geburtstag am 02.09.2024',
    token: '0209',
    source: 'Post vom 02.09.2024',
  },

  // ── Mission 2: Hinweise aus Dateien des ag-pc (Quelle: Dateipfad). Ablenker: redaktionsschluss. ──
  'skingen-pro': { id: 'skingen-pro', label: 'Programm: SkinGen PRO', token: 'SkinGen PRO', source: '~/Dokumente/AG-Orga/Probleme.txt' },
  'seit-dienstag': { id: 'seit-dienstag', label: 'Langsam seit Dienstag', token: 'Dienstag', source: '~/Dokumente/AG-Orga/Probleme.txt' },
  systemhelper: { id: 'systemhelper', label: 'Tarnname: systemhelper', token: 'systemhelper', source: '~/.skingen/config.txt' },
  'skingen-pfad': { id: 'skingen-pfad', label: 'Pfad: ~/.skingen', token: '~/.skingen', source: '~/.skingen/config.txt' },
  logins: { id: 'logins', label: '3 Logins gemerkt', token: '3 Logins', source: '~/.skingen/log.txt' },
  redaktionsschluss: { id: 'redaktionsschluss', label: 'Redaktionsschluss Freitag', token: 'Freitag', source: '~/Dokumente/AG-Orga/Termine.txt' },

  // ── Mission 3: Netzwerkkarte, Router-Ausgabe und Dateien des kiste-pc ──
  'cam-port23': { id: 'cam-port23', label: 'cam-werkstatt: Port 23 offen', token: 'Port 23', source: 'Netzwerkkarte' },
  gemeinsam: { id: 'gemeinsam', label: 'Büro und Gäste im selben Netz', token: 'gemeinsames Netz', source: 'router' },
  'dns-abgebaut': { id: 'dns-abgebaut', label: '10.0.0.53 abgebaut', token: '10.0.0.53', source: '~/Notizen/technik-ag.txt' },
  'anbieter-dns': { id: 'anbieter-dns', label: 'DNS des Anbieters: 192.0.2.53', token: '192.0.2.53', source: '~/Notizen/anbieter.txt' },

  // ── Mission 4: entschlüsselte Notiz und Telefonat (Schlüssel getrennt von der Datei) ──
  [CLUE_CHECKSUM]: { id: CLUE_CHECKSUM, label: `Prüfsumme des echten Backups: ${NOTE_CHECKSUM}`, token: NOTE_CHECKSUM, source: '~/Uebergabe/notiz-technik-ag.txt (entschlüsselt)' },
  [CLUE_TRESOR]: { id: CLUE_TRESOR, label: 'Schlüssel: bei Herrn Okafor im Tresor', token: 'Tresor', source: '~/Uebergabe/notiz-technik-ag.txt (entschlüsselt)' },
  [CLUE_KEY]: { id: CLUE_KEY, label: `Schlüssel (per Telefon): ${BACKUP_KEY}`, token: BACKUP_KEY, source: 'Telefonat von Herrn Okafor mit Nyx' },
};

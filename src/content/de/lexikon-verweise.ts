/**
 * Brücke vom Spiel ins Lexikon (add-lexikon-verweise, design.md D5/D6). Spielbezogen und deshalb außerhalb der Artikel:
 * Hier dürfen Befehlsnamen stehen, die Artikel selbst bleiben spielunabhängig (Spoiler-Test der Artikel unverändert).
 *
 * - `LEX_GATES`: Handbuch-Eintrag, ab dem ein Verweis auf das Ziel aktiv ist. Ziele ohne Eintrag sind sofort frei.
 *   Ganze Artikel ohne eigenen Eintrag hier nutzen das erste Element von `article.handbook`, sonst den ersten
 *   Handbuch-Eintrag, der auf den Artikel zeigt (`HandbookEntry.encyclopedia`).
 * - `COMMAND_TERMS`: Spielbefehl → Ziel für `lexikon <befehl>`, `man <befehl>` und die Zeile bei `help <befehl>`.
 *
 * Passwort-Manager und Fernzugriff haben keine eigenen Begriffe (design.md D13): Verweise zeigen auf den Artikel
 * `passwort-manager-fernzugriff` und werden über den Handbuch-Eintrag `passwort-manager` (Ende Mission 1) aktiv.
 */

export const LEX_GATES: Readonly<Record<string, string>> = {
  // Netz (Mission 3)
  'ip-dns#ping': 'ip-router',
  'ip-dns#traceroute': 'ip-router',
  'ip-dns#nslookup': 'dns',
  'ip-dns#eigene-adresse': 'ip-router',
  'ports-dienste#portscan': 'scannen',
  'wlan-heimnetz#router-verwaltung': 'ip-router',
  'wlan-heimnetz': 'ip-router',
  // System (Mission 2)
  'dateien-ordner#ordner-ansehen': 'dateien-pfade',
  'dateien-ordner#versteckte-dateien': 'versteckte-dateien',
  'prozesse#prozesse-beenden': 'prozesse',
  'terminal#suchen-verketten': 'prozesse',
  'betriebssystem#autostart': 'gratis-cheats',
  // Krypto (Mission 4)
  'verschluesselung#caesar': 'caesar',
  'verschluesselung#haeufigkeitsanalyse': 'caesar',
  'verschluesselung#entschluesseln': 'schluessel',
  'hashes-pruefsummen#pruefsumme-vergleichen': 'pruefsummen',
  // Feeds (Mission 5)
  'feeds-empfehlungen#algorithmus': 'feed-sortiert',
  'feeds-empfehlungen#empfehlung': 'feed-sortiert',
  'feeds-empfehlungen#endloses-scrollen': 'feed-sortiert',
  'feeds-empfehlungen#automatisches-abspielen': 'feed-sortiert',
  'feeds-empfehlungen#serie': 'feed-sortiert',
};

const PASSWORT_MANAGER = 'passwort-manager-fernzugriff';

/** Jeder Befehl aus `GAME_COMMANDS` und seine Aliasse; dazu `lexikon` und `man` selbst. */
export const COMMAND_TERMS: Readonly<Record<string, string>> = {
  help: 'terminal#hilfe',
  lexikon: 'terminal#hilfe',
  man: 'terminal#hilfe',
  clear: 'terminal#hilfe',
  whoami: 'terminal',
  verbinde: PASSWORT_MANAGER,
  login: PASSWORT_MANAGER,
  anmelden: PASSWORT_MANAGER,
  connect: PASSWORT_MANAGER,
  trennen: PASSWORT_MANAGER,
  exit: PASSWORT_MANAGER,
  logout: PASSWORT_MANAGER,
  abmelden: PASSWORT_MANAGER,
  pwd: 'dateien-ordner#ordner-ansehen',
  ls: 'dateien-ordner#ordner-ansehen',
  cd: 'dateien-ordner#ordner-ansehen',
  cat: 'dateien-ordner#ordner-ansehen',
  ps: 'prozesse#prozesse-beenden',
  kill: 'prozesse#prozesse-beenden',
  grep: 'terminal#suchen-verketten',
  ipconfig: 'ip-dns#eigene-adresse',
  ip: 'ip-dns#eigene-adresse',
  ifconfig: 'ip-dns#eigene-adresse',
  ping: 'ip-dns#ping',
  router: 'wlan-heimnetz#router-verwaltung',
  scan: 'ports-dienste#portscan',
  nslookup: 'ip-dns#nslookup',
  traceroute: 'ip-dns#traceroute',
  caesar: 'verschluesselung#caesar',
  haeufigkeit: 'verschluesselung#haeufigkeitsanalyse',
  pruefsumme: 'hashes-pruefsummen#pruefsumme-vergleichen',
  entschluessele: 'verschluesselung#entschluesseln',
};

/** Lexikon-Knöpfe im Kryptolabor (Reiter → Ziel, design.md D8). */
export const CRYPTO_TAB_TERMS = {
  caesar: 'verschluesselung#caesar',
  freq: 'verschluesselung#haeufigkeitsanalyse',
  hash: 'hashes-pruefsummen#pruefsumme-vergleichen',
  key: 'verschluesselung#entschluesseln',
} as const;

/** Lexikon-Knöpfe in der Netzwerkkarte (Aktion → Ziel, design.md D8). */
export const MAP_ACTION_TERMS = {
  ping: 'ip-dns#ping',
  scan: 'ports-dienste#portscan',
  settings: 'wlan-heimnetz#router-verwaltung',
  dns: 'wlan-heimnetz#router-verwaltung',
} as const;

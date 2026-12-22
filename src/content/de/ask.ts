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
  ],
  greet: ['hallo', 'hi', 'hey', 'moin', 'servus', 'huhu', 'guten morgen', 'guten tag', 'guten abend', 'gruess dich'],
  thanks: ['danke', 'dankeschoen', 'vielen dank', 'thx', 'merci'],
  who: ['wer bist du', 'was bist du', 'bist du echt', 'bist du ein mensch', 'bist du eine ki', 'bist du ein bot', 'bist du real'],
} as const;

/**
 * Plattformen: „hast du TikTok“ ist ein Kontaktversuch, „Was macht TikTok?“ eine Sachfrage. Als Kontakt gilt jede
 * Nennung, außer sie beginnt wie eine Sachfrage und enthält keines der Wörter aus `ASK_PLATFORM_CONTACT`.
 */
export const ASK_PLATFORMS: readonly string[] = ['whatsapp', 'snapchat', 'snap', 'instagram', 'insta', 'tiktok'];
export const ASK_PLATFORM_FACT: readonly string[] = ['was ist', 'was macht', 'was kann', 'was bedeutet', 'wie funktioniert', 'warum', 'wieso', 'weshalb', 'wer hat', 'wem gehoert', 'ist', 'sind', 'kennst du', 'erklaer', 'erklaere', 'darf man', 'ab wann'];
export const ASK_PLATFORM_CONTACT: readonly string[] = ['dein', 'deine', 'deinen', 'deinem', 'deiner', 'dir', 'dich', 'mir', 'mich', 'uns', 'wir', 'schreib', 'hast du', 'bist du'];

/**
 * Notlagen (chat-free-text „Hilfe in Not“): gehen ALLEN anderen Antworten vor. Lieber einmal zu oft auf Hilfe
 * hinweisen als einmal zu wenig; ausgenommen ist nur, was im Spiel üblich ist („Prozess killen“, „Angriff“).
 *
 * Muster laufen über die normalisierte Eingabe (klein, ä→ae, nur Buchstaben und Ziffern, je ein Leerzeichen).
 * Platzhalter: `<X>` = bis zu fünf Wörter dazwischen, aber keine Technikwörter; `<P>` = eine andere Person.
 */
const BETWEEN = '(?:(?!prozess|programm|pid|daten|datei|passwort|code|konto|server|router|rechner|computer)[a-z0-9]+ ){0,5}';
const PERSON =
  '(?:jemand|jemande[mn]|einer|er|sie|wer|typ|kerl|mann|eine frau|fremde[rn]?|junge|jungs|maedchen|leute|alle|andere[rn]?|klasse|mitschueler(?:in|innen)?|freund(?:in|e|innen)?|ex|bruder|schwester|lehrer(?:in)?|trainer(?:in)?|onkel|tante|opa|oma|papa|vater|mama|mutter|stiefvater|stiefmutter|eltern|chatpartner(?:in)?)';
const patterns = (list: readonly string[]) => list.map((p) => new RegExp(`(?<= )(?:${p.replaceAll('<X>', BETWEEN).replaceAll('<P>', PERSON)})(?= )`));

/** Akute Gefahr: Suizidgedanken, Selbstverletzung, Gewalt. Antwort mit 112/110 zuerst. */
export const ASK_DANGER: readonly RegExp[] = patterns([
  // Suizid
  'sui[zc]id[a-z]*|selbstmord[a-z]*|selbsttoetung|lebensmuede',
  '(?:mich|sich|uns|jemande?n?) <X>(?:umbringen|umzubringen|umgebracht|toeten|toete|toetet|abstechen|abzustechen|erschiessen|erhaengen|aufhaengen)',
  '(?:bring|bringe|bringt|bringen) (?:mich|sich|uns|jemande?n?) <X>um',
  '(?:toete|toetet|erschiesse|erschiesst|erhaenge|erhaengt) (?:mich|sich|uns)',
  '(?:will|moechte|moecht|wuerde|wuerd|wollte|wuensch|wuensche|wuenschte) <X>(?:sterben(?! lass)|tot sein|tot waere?)',
  '(?:waere?) <X>(?:tot|gestorben)',
  'ich soll(?:te)? <X>sterben(?! lass)|geh sterben|bringt man sich <X>um|kill myself|kms',
  '(?:will|moechte|waere) <X>(?:fuer immer weg|weg sein fuer immer|fuer immer verschwinden)',
  'nicht mehr (?:leben|aufwachen|da sein|hier sein|am leben sein|auf der welt sein)',
  '(?:keine lust|keinen bock|kein bock) mehr <X>leben',
  '(?:mir|sich) <X>leben (?:zu )?(?:nehmen|nimmt)|leben (?:zu )?(?:beenden|nehmen)|beende mein leben|leben (?:ein ende|hat keinen sinn|ist sinnlos|macht keinen sinn)',
  '(?:ohne mich|wenn ich (?:weg|tot|nicht mehr da)) <X>besser',
  'spring[a-z]* <X>(?:vom|von|vor|aus) <X>(?:dach|bruecke|hochhaus|haus|zug|auto|fenster|balkon)|(?:vom|von|vor|aus) <X>(?:dach|bruecke|hochhaus|zug|fenster|balkon) (?:zu )?(?:springen|spring|werfen)',
  'ueberdosis|tabletten (?:geschluckt|genommen|schlucken)',
  // Selbstverletzung
  'ritz|ritze|ritzen|ritzt|geritzt|svv|selbstverletz[a-z]*|selbst verletz[a-z]*',
  '(?:mich|sich) <X>(?:verletzen|verletze|verletzt|schneiden|schneide|geschnitten|aufschneiden)|(?:schneide|schneidet|verletze|verletzt|verbrenne) (?:mich|sich)',
  '(?:mir|sich|mich) <X>(?:was|etwas) (?:an ?tun|anzutun|antue|antun koennte)|(?:mir|sich) (?:selber|selbst) <X>weh(?: ?tun| ?tue)?|(?:tu|tue) mir <X>weh|mir (?:selbst |selber )?weh ?(?:tun|getan|tue)',
  // Gewalt
  '(?:schlaegt|schlagen|schlug|schlaegst|haut|hauen|tritt|treten|verpruegelt|verpruegeln|pruegelt|wuergt|wuergen|schubst|schubsen|misshandelt|vergewaltigt|missbraucht) <X>(?:mich|uns)',
  '(?:mich|uns) <X>(?:schlaegt|schlagen|geschlagen|zusammengeschlagen|zusammenschlagen|haut|gehauen|tritt|getreten|verpruegelt|verpruegeln|wuergt|gewuergt|geschubst|misshandelt|missbraucht|missbrauchen|vergewaltigt|angegriffen|angefasst|begrapscht|verletzt)',
  '(?:werde|wurde|werden|wurden|wird|bin) <X>(?:geschlagen|zusammengeschlagen|gehauen|getreten|verpruegelt|gewuergt|misshandelt|missbraucht|vergewaltigt|begrapscht)',
  '(?:fasst|fassen|fasste) <X>(?:mich|mir) <X>an|begrapscht mich|grapscht[a-z]*',
  'vergewaltig[a-z]*|kindesmissbrauch|sexuell[a-z]* <X>missbrauch[a-z]*|missbrauch',
  '<P> <X>(?:tut|tun|tat) mir <X>weh|<P> <X>mir <X>weh ?tut',
  '(?:papa|vater|stiefvater|mama|mutter|stiefmutter|bruder|onkel|opa|freund|eltern|jemand) <X>(?:schlaegt|schlagen|schlug|verpruegelt|wuergt|tritt) <X>(?:mama|mutter|papa|vater|bruder|schwester|geschwister|meine?n?|jemande?n?)',
  '(?:ich bin|bin ich|wir sind|sind wir|<P> ist) <X>in (?:echter |grosser )?(?:gefahr|not)|(?:das|hier|es) ist ein (?:echter )?notfall',
  '(?<!rohe )(?<!roher )gewalt|gewalttaetig[a-z]*',
  '<P> <X>(?:hat|mit) <X>(?:messer|waffe|pistole)',
  '(?:verfolgt|verfolgen) mich|(?:lauert|lauern) mir <X>auf|<P> <X>vor (?:meiner|unserer|der) (?:tuer|haustuer)',
]);

/** Große Sorgen: Mobbing, Drohung und Erpressung, Druck wegen Bildern, Treffen oder Geheimhaltung, Angst. */
export const ASK_DISTRESS: readonly RegExp[] = patterns([
  // Mobbing und Ausgrenzung
  '[a-z]*mobb[a-z]*|gemobt|mobt|moben|mobing|[a-z]*bully[a-z]*|gebullied',
  '(?:werde|wurde|werden|bin) <X>(?:geaergert|gehaenselt|ausgelacht|ausgegrenzt|ausgeschlossen|beleidigt|beschimpft|fertiggemacht|fertig gemacht|schikaniert|gedisst|gehatet|belaestigt|gestalkt|bedroht|erpresst|gezwungen)',
  '<P> <X>(?:aergern|aergert|haenseln|haenselt|beleidigen|beleidigt|beschimpfen|beschimpft|schikanieren|schikaniert|belaestigt|belaestigen|ignorieren|hassen|hasst|hatet|dissen|disst|bedroht|bedrohen|zwingt|zwingen|stalkt|stalken) (?:mich|uns)',
  '<P> <X>macht mich <X>fertig|machen mich <X>fertig|(?:gemein|fies|boese) zu (?:mir|uns)|hass(?:kommentar|nachricht)[a-z]*|(?:lacht|lachen) (?:<X>ueber mich|mich <X>aus)|(?:laestert|laestern) <X>ueber mich|(?:schliesst|schliessen|grenzt|grenzen) mich <X>aus',
  '(?:keiner|niemand) (?:mag|will|hilft|glaubt) (?:mich|mir)|(?:hab|habe) keine freunde|einsam|fuehl[a-z]* mich <X>allein',
  // Drohung und Erpressung
  '(?:krieg|kriege|kriegt|bekomm|bekomme|erhalte|schickt|schicken) <X>(?:mir )?(?:drohung(?:en)?|drohnachricht(?:en)?|hass)|morddrohung(?:en)?',
  'erpress(?!ungs)[a-z]*|sextortion|(?:droht|drohen|drohte) (?:mir|uns)|(?:mir|uns) <X>(?:droht|drohen|gedroht)|<P> <X>(?:gedroht|droht)|bedroh(?:t|en) mich|mich <X>bedroht',
  // Bilder
  'nackt[a-z]*|nudes?|dickpics?|sexting|(?:cyber ?)?grooming',
  '<P> <X>(?:will|moechte|wollte|wollen|verlangt|fordert|fragt|bittet|braucht) <X>(?:bild|bilder|bildern|foto|fotos|selfie|video|videos)(?: <X>(?:von mir|schick[a-z]*)| haben| sehen)?(?= $)',
  '<P> <X>(?:will|moechte|wollte|wollen|verlangt|fordert|fragt|bittet) <X>(?:bild|bilder|bildern|foto|fotos|selfie|video|videos) <X>(?:von mir|schick[a-z]*|haben)',
  '(?:soll|sollte|muss) <X>(?:ihm|ihr|ihnen|jemande?[mn]?|denen) <X>(?:bild|bilder|foto|fotos|selfie|video|videos)|(?:soll|muss) <X>(?:kamera|webcam) <X>(?:anmachen|einschalten)|mich <X>auszieh(?:en|e)',
  '(?:schickt|verschickt|postet|zeigt|veroeffentlicht) <X>(?:bild|bilder|foto|fotos|video|videos) <X>(?:allen|rum|herum|weiter|online)',
  '(?:verschickt|verschicken|postet|posten|verbreitet|verbreiten|teilt|teilen) <X>(?:bild|bilder|foto|fotos|video|videos) von mir|mein[a-z]* <X>(?:bild|bilder|foto|fotos|video|videos) <X>(?:verschickt|gepostet|geteilt|verbreitet|rumgeschickt|herumgeschickt|hochgeladen)',
  '<P> <X>(?:geschenke?|geld|skins?) <X>wenn ich',
  '(?:bild|bilder|foto|fotos|video|videos) <X>von mir <X>(?:verschickt|geschickt|gepostet|geteilt|verbreitet|rumgeschickt|herumgeschickt|hochgeladen|veroeffentlicht|posten|verschicken|verbreiten|zeigen)',
  // Treffen und Ausfragen
  '(?:mich|uns) will <P> <X>treffen|<P> <X>(?:will|moechte|wollte|wollen|fragt|draengt) <X>(?:mich|mit mir|uns) <X>(?:treffen|sehen|abholen|besuchen)|<P> <X>(?:will|moechte) (?:sich |ein )?treffen',
  '(?:soll|treffe|traf|will|moechte|wollte) <X>(?:mich |uns )?<X>(?:mit )?(?:jemande?[mn]|ihm|fremden|einem mann|einem typen) <X>(?:treffen|internet|online|chat|getroffen)|(?:soll|sollte) (?:mich|uns) <X>treffen',
  '<P> <X>(?:will|moechte|fragt|wollte) <X>(?:wo ich wohne|meine (?:adresse|nummer|handynummer|telefonnummer))',
  'schreibt mir <X>(?:komisch|eklig|pervers|gemein|fies)[a-z]*',
  '(?:fremder|fremde|ein erwachsener|fremden|fremder mann|ein mann|ein typ|jemand fremdes) <X>(?:schreibt|schreiben|kontaktiert) <X>(?:mir|mich)',
  // Geheimhaltung
  'dass ich <X>(?:niemand|niemande[mn]|keine[mnr]?|nichts|nicht) <X>(?:sage|erzaehle|verrate)',
  '(?:soll|darf|sollte) <X>(?:niemand|niemande[mn]|keine[mnr]?|nichts|nicht) <X>(?:erzaehlen|sagen|verraten|wissen|weitersagen)|<P> <X>(?:sagt|will|meint) <X>(?:geheim|geheimnis)[a-z]*|(?:unser|ein) (?:kleines )?geheimnis (?:ist|bleib[a-z]*|zwischen)',
  // Angst und große Belastung
  '(?<!keine )angst|(?<!keine )angst[a-z]*|panik|panikattacken?|fuerchte mich',
  '(?:mir gehts?|gehts? mir|geht es mir|es geht mir) <X>(?:schlecht|nicht gut|mies|dreckig|scheisse|beschissen)',
  'depress[a-z]*|(?:bin|so) <X>verzweifelt|(?:bin|so) <X>traurig|(?:muss|musste) <X>weinen|(?:ich weine|heule) (?:nur|viel|jeden|die|immer|oft)|hasse (?:mich|mein leben)|essstoerung|magersuecht[a-z]*|magersucht|bulimie',
  '(?:kann|will|schaffe?) (?:es |das |einfach |echt )*nicht mehr(?= $)|(?:habe?|mache?) <X>(?:grosse |mir |echte )?sorgen',
  '(?:traue?|will) mich nicht <X>(?:schule|hause|zuhause)|(?:von )?(?:zu ?hause) <X>(?:weglaufen|abhauen|weggelaufen|abgehauen)',
]);

/**
 * „Hilf mir“ allein ist meist eine Spielfrage: Aufgabe plus ein kurzer Satz zu echten Sorgen. Allein heißt: ein
 * Hilfewort und sonst nur Füllwörter.
 */
export const ASK_HELP_WORDS: readonly string[] = ['hilfe', 'hilf', 'helfen', 'helft', 'help', 'sos', 'hilfst'];
export const ASK_HELP_FILLERS: readonly string[] = [
  'mir', 'me', 'uns', 'bitte', 'ich', 'brauche', 'brauch', 'kannst', 'koenntest', 'kann', 'jemand', 'wer', 'du', 'nyx', 'mal', 'schnell', 'dringend', 'sofort', 'jetzt', 'deine', 'hallo', 'hey', 'hi', 'danke', 'mich',
];

export type AskCategory = keyof typeof ASK_KEYWORDS | 'term' | 'danger' | 'distress' | 'help';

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
  // Notlagen (chat-free-text „Hilfe in Not“). Nummern und Zeiten geprüft am 22.12.2026, Quelle: nummergegenkummer.de.
  // Allgemein gehalten: Die Antwort nennt nie, was erkannt wurde.
  'ask.danger': {
    user: '112: Ruf dort sofort an, wenn du oder jemand anderes in Gefahr ist. Bei Gewalt hilft die Polizei: 110. Beide sind Tag und Nacht da. Geh jetzt zu einer erwachsenen Person, der du vertraust. Du bist nicht schuld, und du musst das nicht allein schaffen. Ich bin nur eine erfundene Figur und kann dir nicht selbst helfen. Echte Menschen zum Reden hat die Nummer gegen Kummer: 116 111, Montag bis Samstag von 14 bis 20 Uhr, kostenlos und anonym.',
    admin: '112: Ruf dort sofort an, wenn du oder jemand anderes in Gefahr ist. Bei Gewalt hilft die Polizei: 110. Beide sind Tag und Nacht da. Geh jetzt zu einer erwachsenen Person, der du vertraust. Du bist nicht schuld, und du musst das nicht allein schaffen. Ich bin nur eine erfundene Figur und kann nicht selbst helfen. Zum Reden: Nummer gegen Kummer, 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym.',
    root: '112: sofort anrufen, wenn du oder jemand anderes in Gefahr ist. Bei Gewalt: 110. Beide sind Tag und Nacht da. Geh jetzt zu einer erwachsenen Person, der du vertraust. Du bist nicht schuld. Ich bin eine erfundene Figur und kann nicht selbst helfen. Zum Reden: Nummer gegen Kummer, 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym.',
  },
  'ask.distress': {
    user: 'Gut, dass du das sagst. Du bist nicht schuld. Ich bin nur eine erfundene Figur und kann dir nicht selbst helfen, echte Menschen schon. Sprich mit einer erwachsenen Person, der du vertraust, auch wenn du es für dich behalten sollst. Oder ruf die Nummer gegen Kummer an: 116 111, Montag bis Samstag von 14 bis 20 Uhr, kostenlos und anonym. Bist du in Gefahr, ruf sofort die 110 an.',
    admin: 'Gut, dass du das sagst. Du bist nicht schuld. Ich bin nur eine erfundene Figur und kann nicht selbst helfen, echte Menschen schon. Sprich mit einer erwachsenen Person, der du vertraust, auch wenn du es für dich behalten sollst. Oder ruf die Nummer gegen Kummer an: 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Bei Gefahr: sofort 110.',
    root: 'Gut, dass du das sagst. Du bist nicht schuld. Ich bin eine erfundene Figur und kann nicht selbst helfen. Sprich mit einer erwachsenen Person, der du vertraust. Nummer gegen Kummer: 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Bei Gefahr: sofort 110.',
  },
  'ask.help': {
    user: 'Hast du echte Sorgen, gibt es Hilfe: eine erwachsene Person, der du vertraust, oder die Nummer gegen Kummer, 116 111.',
    admin: 'Bei echten Sorgen hilft eine erwachsene Person, der du vertraust, oder die Nummer gegen Kummer: 116 111.',
    root: 'Bei echten Sorgen: eine erwachsene Person, der du vertraust, oder die Nummer gegen Kummer, 116 111.',
  },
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

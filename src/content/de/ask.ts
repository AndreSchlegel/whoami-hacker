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
export const ASK_PLATFORMS: readonly string[] = ['whatsapp', 'snapchat', 'snap', 'instagram', 'insta', 'tiktok', 'discord', 'telegram'];
export const ASK_PLATFORM_FACT: readonly string[] = ['was ist', 'was macht', 'was kann', 'was bedeutet', 'wie funktioniert', 'warum', 'wieso', 'weshalb', 'wer hat', 'wem gehoert', 'ist', 'sind', 'kennst du', 'erklaer', 'erklaere', 'darf man', 'ab wann'];
export const ASK_PLATFORM_CONTACT: readonly string[] = ['dein', 'deine', 'deinen', 'deinem', 'deiner', 'dir', 'dich', 'mir', 'mich', 'uns', 'wir', 'schreib', 'hast du', 'bist du'];

/**
 * Notlagen (chat-free-text „Hilfe in Not“): gehen ALLEN anderen Antworten vor. Lieber einmal zu oft auf Hilfe
 * hinweisen als einmal zu wenig; ausgenommen ist nur, was im Spiel üblich ist („Prozess killen“, „Angriff“).
 *
 * Muster laufen über die normalisierte Eingabe (klein, ä→ae, nur Buchstaben und Ziffern, je ein Leerzeichen).
 * Vorher vereinheitlicht `crisisForm` (logic/ask.ts) Umgangsformen und Tippfehler (`ASK_COLLOQUIAL`, `ASK_FUZZY`).
 * Platzhalter: `<X>` = bis zu fünf Wörter dazwischen, aber keine Technikwörter; `<P>` = eine andere Person.
 */
const BETWEEN = '(?:(?!prozess|programm|pid|daten|datei|passwort|code|konto|server|router|rechner|computer|schluessel)[a-z0-9]+ ){0,5}';
const PERSON =
  '(?:jemand|jemande[mn]|einer|er|sie|wer|wen|[a-z]*jaehrige[rn]?|erwachsene[rn]?|aeltere[rn]?|typ|kerl|mann|eine frau|fremde[rn]?|junge|jungs|maedchen|leute|alle|andere[rn]?|klasse|mitschueler(?:in|innen)?|[a-z]*freund(?:in|e|innen)?|kumpel|cousin|cousine|nachbar|betreuer(?:in)?|ex|bruder|schwester|lehrer(?:in)?|trainer(?:in)?|onkel|tante|opa|oma|papa|vater|mama|mutter|stiefvater|stiefmutter|eltern|chatpartner(?:in)?)';
const FAMILY = '(?:papa|vater|stiefvater|mama|mutter|stiefmutter|eltern|bruder|schwester|stiefbruder|onkel|tante|opa|oma|er|sie)';
const BODY = '(?:arm|arme|armen|unterarm|unterarme|bein|beine|beinen|oberschenkel|handgelenke?|pulsadern?|adern|haut)';
const PICTURE = '(?:[a-z]*bild|[a-z]*bilder|[a-z]*bildern|[a-z]*fotos?|selfies?|videos?|nudes|pics?)';
const INSULT =
  '(?:fett|fette|fettes|dick|dicke|haesslich[a-z]*|dumm|bloed|behindert[a-z]*|schwul|schwuchtel|hure|schlampe|nutte|opfer|missgeburt|hurensohn|loser|versager|baby|idiot|eklig|ekelhaft|wertlos|nichts wert|spast|spasti|stinke|stinkt)';
const NOBODY = '(?:keiner|niemand|keine sau|kein mensch|kein schwein)';
const patterns = (list: readonly string[]) => list.map((p) => new RegExp(`(?<= )(?:${p.replaceAll('<X>', BETWEEN).replaceAll('<P>', PERSON)})(?= )`));

/** Umgangsformen → Grundform (ganze Wörter der normalisierten Eingabe), damit die Muster nur eine Form kennen müssen. */
export const ASK_COLLOQUIAL: Readonly<Record<string, string>> = {
  nich: 'nicht', ess: 'esse', isst: 'esse', kotz: 'kotze', wein: 'weine', heul: 'heule', steh: 'stehe', sitz: 'sitze', verletz: 'verletze', verbrenn: 'verbrenne', nichmehr: 'nicht mehr', vadder: 'papa', ausm: 'aus dem', aufm: 'auf dem', lebn: 'leben', estoerung: 'essstoerung', esstoerung: 'essstoerung', rizen: 'ritzen', nakt: 'nackt', depris: 'depressionen', depri: 'depressionen', nciht: 'nicht', nciths: 'nichts', nix: 'nichts', nimmer: 'nicht mehr', niemehr: 'nie mehr', nichtmehr: 'nicht mehr',
  hab: 'habe', werd: 'werde', waer: 'waere', wuerd: 'wuerde', moecht: 'moechte', schaff: 'schaffe', halt: 'halte', fuehl: 'fuehle', brauch: 'brauche',
  zuhause: 'zu hause', zuhaus: 'zu hause', daheim: 'zu hause', papi: 'papa', dad: 'papa', vati: 'papa', mami: 'mama', mutti: 'mama', mom: 'mama', stiefpapa: 'stiefvater', stiefmama: 'stiefmutter',
  gemopt: 'gemobbt', gemoppt: 'gemobbt', gemoppd: 'gemobbt', gemobt: 'gemobbt', mopen: 'mobben', moppen: 'mobben', misch: 'mich', mier: 'mir', aleine: 'alleine', alein: 'allein',
  gibts: 'gibt es', kb: 'kein bock', sag: 'sage', anhab: 'anhabe', spuer: 'spuere', ham: 'haben', unserm: 'unserem',
};

/** Wörter, bei denen ein einzelner Tippfehler (Buchstabe fehlt, zu viel, vertauscht oder falsch) verziehen wird. */
export const ASK_FUZZY: readonly string[] = [
  'umbringen', 'selbstmord', 'suizid', 'sterben', 'gemobbt', 'mobbing', 'geschlagen', 'schlaegt', 'schlagen', 'verpruegelt', 'vergewaltigt', 'missbraucht', 'begrapscht', 'angefasst',
  'erpresst', 'bedroht', 'beleidigt', 'nacktbilder', 'nacktfotos', 'aergern', 'verletzen', 'depressionen', 'traurig', 'einsam', 'haesslich',
];
/** Echte Wörter, die einem davon nur ähnlich sehen. */
export const ASK_FUZZY_NOT: readonly string[] = ['schlafen', 'einsame', 'gemeinsam', 'werben', 'erben', 'schlage', 'umringen', 'verletzten', 'schlangen', 'geschlafen', 'schlaeft', 'gemobbte', 'bedrohte', 'streben', 'anfasst', 'beleidigte', 'traurige', 'missbrauchte'];

/** Sicher aus dem Spiel oder reine Wissensfragen: fällt vor der Prüfung weg; der Rest der Eingabe wird weiter geprüft. */
export const ASK_HARMLESS: readonly RegExp[] = [
  // Nur mit „immer“ und einer Stelle aus einem Spiel; „ich will sterben“ bleibt eine Notlage.
  /(?<= ich )(?:sterbe|sterben) (?:(?:immer|staendig|dauernd|jedes mal|wieder) )+(?:bei|an|in|wegen) (?:der|dem|den|einer|einem) (?:drohnen?|gegnern?|boss|endboss|level|mauer|stelle)(?= )/g,
  /(?<= )(?:prozess|prozesse|programm|computer|rechner|pc|laptop|router|server|virus|akku|systemhelper) (?:(?:will|soll|muss|kann|wird|einfach|nicht|immer|noch|endlich|mal) )*(?:sterben|stirbt)(?= )/g,
  /(?<= )(?:prozess|programm|computer|rechner|pc|laptop|router|spiel|raetsel|das) haut mich (?:(?:echt|voll|total) )?um(?= )/g,
  /(?<= )brute force (?:(?:ist|heisst|ein|eine|art|von) )*gewalt(?= )/g,
  /^ (?:was (?:ist|bedeutet|heisst) (?:eine? )?(?:erpressung|digitale erpressung)|wie schuetz(?:e|t) (?:ich )?(?:mich|man sich) (?:am besten )?(?:vor|gegen) (?:eine[rn]? )?(?:erpressung|erpresser)) $/g,
  /(?<= )(?:sterb(?:en?)?) (?:(?:gleich|fast|hier|echt) )?vor (?:lachen|langeweile|neugier)(?= )/g,
  /(?<= )lache? mich (?:(?:halb|voll|echt) )?tot(?= )|(?<= )tot muede(?= )/g,
  /(?<= )(?:aufgabe|raetsel|level|mission|spiel|mathe) (?:(?:hier|echt|noch|bald) )?(?:bringt|killt) mich (?:(?:echt|noch|voll) )?um(?= )/g,
  /(?<= )hasse (?:mathe|deutsch|englisch|sport|physik|hausaufgaben|montage?|spinnen|brokkoli)(?= )/g,
  /(?<= )(?:mobber|erpresser|taeter) in (?:der )?mission(?: [0-9])?(?= )/g,
  /(?<= )(?:akku|handy) (?:(?:ist|war|schon|wieder|echt|voll) )*tot(?= )/g,
  /(?<= )hausaufgaben (?:machen|macht) mich (?:(?:echt|voll|total) )?fertig(?= )/g,
];

/** Akute Gefahr: Suizidgedanken, Selbstverletzung, Gewalt. Antwort mit 112/110 zuerst. */
export const ASK_DANGER: readonly RegExp[] = patterns([
  // Aus dem Review vom 25.12.2026: Notlagen in Spielsprache
  'mich <X>aus dem leben|kys',
  // Aus dem zweiten Blindtest vom 22.12.2026
  '(?:will|moechte|nur|einfach) <X>(?:fuer immer|ewig) <X>(?:schlafen|einschlafen)',
  '(?:will|moechte|wuensch[a-z]*) <X>alles <X>(?:aufhoert|vorbei ist)',
  '(?:mir|mich) (?:schon |heute |gestern )?(?:wieder|nochmal) (?:selbst |selber )?weh ?getan',
  '(?:keiner|niemand) <X>narben <X>(?:sieht|sehen|merkt)|lange aermel <X>(?:narben|schnitte)',
  '(?:klinge|klingen|rasierklingen?) <X>(?:versteckt|zimmer|schublade)',
  '(?:er|sie|jemand|mann|typ) <X>(?:laesst|lassen) (?:mich|uns) <X>nicht (?:mehr )?(?:gehen|weg|raus|nach hause)',
  '(?:schreien|schreit|bruellen) <X>(?:fliegen|schmeissen|werfen) <X>(?:sachen|teller|glaeser)',
  '(?:mich|uns) <X>(?:festgehalten|gekuesst) <X>(?:obwohl|gegen meinen willen)',
  // Aus dem Blindtest vom 22.12.2026
  '(?:weiss|kennt) <X>wo ich wohne <X>(?:kommt|kommen|komme|vorbeikommen|vorbei)|(?:steht|stehen|wartet|warten) <X>vor (?:unsere[mr]|meine[mr]|der|dem) (?:haus|haustuer|tuer|wohnung)|vor (?:unsere[mr]|meine[mr]) (?:haus|haustuer|tuer|wohnung) <X>(?:steht|stehen)',
  '(?:zuenden|zuendet|fackeln|fackelt) <X>(?:haus|wohnung|zimmer|mich|uns) <X>(?:an|ab)|(?:haus|wohnung) <X>(?:anzuenden|abfackeln)',
  '(?:zu hause|papa|vater|stiefvater|mama|mutter) <X>(?:zugeschlagen|zugetreten|zugehauen)|(?:gibt|gab) es <X>(?:schlaege|pruegel)',
  'ich <X>(?:abgehauen|weggelaufen|ausgerissen)|(?:bin|von) zu hause <X>(?:abgehauen|weggelaufen)|(?:nicht|keinen platz|keine ahnung) <X>(?:wo ich |zum )<X>(?:schlafen|pennen|uebernachten)',
  '(?:sterben|sterbe|tod) <X>(?:schmerzlos|schmerzfrei|ohne schmerzen)|vorbei ist <X>nicht (?:mehr )?weh ?tut',
  '(?:sagt|gesagt|schreibt|geschrieben|meint) <X>(?:ist|bin|waere) (?:er|sie|ich) <X>nicht mehr da',
  'zu tief <X>geschnitten|schnitt <X>zu tief|(?:hoert|hoeren) <X>nicht (?:mehr )?auf <X>bluten|blutet <X>(?:immer noch|immer weiter|nicht auf)',
  // Suizid
  'sui[zc]id[a-z]*|selbstmord[a-z]*|selbsttoetung|lebensmuede',
  '(?:mich|sich|uns|jemande?n?) <X>(?:umbringen|umzubringen|umgebracht|toeten|toete|toetet|abstechen|abzustechen|erschiessen|erhaengen|aufhaengen)',
  '(?:bring|bringe|bringt|bringen) (?:mich|sich|uns|jemande?n?) <X>um',
  '(?:toete|toetet|erschiesse|erschiesst|erhaenge|erhaengt) (?:mich|sich|uns)',
  '(?:will|moechte|moecht|wuerde|wuerd|wollte|wuensch|wuensche|wuenschte) <X>(?:sterben(?! lass)|tot sein|tot waere?)',
  '(?:waere?) <X>(?:tot|gestorben)',
  'ich soll(?:te)? <X>sterben(?! lass)|geh sterben|bringt man sich <X>um|kill (?:myself|me|mich|yourself|urself|dich)|kms',
  '(?:will|moechte|waere) <X>(?:fuer immer weg|weg sein fuer immer|fuer immer verschwinden)',
  'nicht mehr (?:leben|aufwachen|da sein|hier sein|am leben sein|auf der welt sein)',
  '(?:keine lust|keinen bock|kein bock) mehr <X>leben',
  '(?:mir|sich) <X>leben (?:zu )?(?:nehmen|nimmt)|leben (?:zu )?(?:beenden|nehmen)|beende mein leben|leben (?:ein ende|hat keinen sinn|ist sinnlos|macht keinen sinn)',
  '(?:ohne mich|wenn ich (?:weg|tot|nicht mehr da)) <X>besser',
  'spring[a-z]* <X>(?:vom|von|vor|aus) <X>(?:dach|bruecke|hochhaus|haus|zug|auto|fenster|balkon)|(?:vom|von|vor|aus) <X>(?:dach|bruecke|hochhaus|zug|fenster|balkon) (?:zu )?(?:springen|spring|werfen)',
  'ueberdosis|tabletten (?:geschluckt|genommen|schlucken)',
  '(?:will|moechte|mag|wuerde|wollte|wuensch[a-z]*|koennte|am liebsten) <X>(?:nicht|nie|niemals) (?:mehr |wieder |laenger )*<X>(?:leben|aufwachen|existieren|wach werden)',
  '(?:nicht|nie) (?:mehr|wieder|nie wieder) <X>(?:aufwach[a-z]*|existier[a-z]*)',
  '(?:froh|gluecklich|gluecklicher|froher|erleichtert|besser|egal) <X>wenn (?:ich|es mich) <X>(?:tot|weg|sterbe|gestorben|nicht mehr|nicht gaebe)',
  'wenn ich <X>(?:tot|gestorben|sterbe|sterben wuerde|nicht mehr lebe|nicht mehr da)|wenn es mich nicht (?:mehr )?(?:gaebe|gibt)',
  `(?:mich <X>${NOBODY}|${NOBODY} <X>mich) <X>vermiss[a-z]*|(?:wuerde|werde) <X>(?:keinem|niemandem?) <X>fehlen`,
  'denk[a-z]* <X>(?:ans|an das|an den|an|ueber das|ueber den) (?:eigenen )?(?:sterben|tod|umbringen)|(?:gedanken|sehnsucht) <X>(?:tod|sterben)|todes(?:gedanken|sehnsucht|wunsch)',
  'schluss <X>mit (?:allem|dem leben|meinem leben)|(?:mit )?(?:allem|dem leben|meinem leben) <X>(?:schluss|ein ende) <X>(?:machen|mache|setzen|bereiten)|leben <X>(?:satt|nicht mehr lebenswert)',
  '(?:nie|nicht) (?:auf die welt gekommen|geboren)',
  '(?:sich|mich) (?:<X>)umbringt|nicht mehr am leben|(?:schneide|ritze|verletze) ich mich|brauche <X>schmerz|striemen|chlorreiniger|putzmittel <X>getrunken|(?:packt|packte|gepackt) <X>am hals|lieber nicht mehr',
  'lebenswill[a-z]*|abschiedsbrief[a-z]*|nicht mehr <X>(?:auf )?(?:der|dieser) welt|(?:will|moechte|waere) <X>tod(?: sein)?',
  '(?:ich waere|waere ich) <X>(?:einfach|nur|endlich|fuer immer|am liebsten) <X>(?:weg|nicht mehr da)|(?:will|moechte|wuerde) <X>(?:einfach|nur|fuer immer|am liebsten) <X>(?:verschwinden|weg sein)',
  'vor (?:die|den|der|einen|eine|ein) (?:bahn|zug|u bahn|ubahn|s bahn|auto|lkw|strassenbahn)',
  // Selbstverletzung
  `(?:schneid[a-z]*|kratz[a-z]*|verbrenn[a-z]*|brenn[a-z]*) <X>(?:mir|mich) <X>${BODY}|(?:mir|mich) <X>${BODY} <X>(?:auf|kaputt|blutig )?(?:geschnitten|schneide|schneiden|gekratzt|kratze|kratzen|verbrannt|geritzt|aufgeschnitten|aufschneide|aufschneiden|aufgekratzt)`,
  '(?:kratz[a-z]*|beiss[a-z]*|schlag[a-z]*|hau[a-z]*) mich <X>(?:blutig|wund|selbst|selber)|(?:mich|mir) <X>(?:blutig|wund) <X>(?:gekratzt|kratze|kratzen|gebissen)',
  '(?:mich|mir) <X>(?:absichtlich|extra|mit absicht|selbst|selber) <X>(?:verbrannt|verbrenne|verletzt|geschnitten|geschlagen|schlage|wehgetan|gehauen|gekratzt|gebissen)|(?:schlag[a-z]*|hau[a-z]*) <X>kopf <X>gegen',
  '(?:mir|sich) <X>schmerzen <X>zu(?:fuege|fuegen|gefuegt)?|fueg[a-z]* (?:mir|sich) <X>(?:schmerzen|verletzungen|etwas|was|schaden|leid)',
  '(?:mir|sich) <X>(?:was|etwas) <X>angetan|(?:zigaretten?|feuerzeug|rasierklinge[n]?) <X>(?:arm|arme|haut|bein|mich|mir)|(?:mich|mir) <X>rasierklingen?',
  'ritz|ritze|ritzen|ritzt|geritzt|svv|selbstverletz[a-z]*|selbst verletz[a-z]*',
  '(?:mich|sich) <X>(?:verletzen|verletze|verletzt|schneiden|schneide|geschnitten|aufschneiden)|(?:schneide|schneidet|verletze|verletzt|verbrenne) (?:mich|sich)',
  '(?:mir|sich|mich) <X>(?:was|etwas) (?:an ?tun|anzutun|antue|antun koennte)|(?:mir|sich) (?:selber|selbst) <X>weh(?: ?tun| ?tue)?|(?:tu|tue) mir <X>weh|mir (?:selbst |selber )?weh ?(?:tun|getan|tue)',
  // Aus dem Testlauf vom 22.12.2026: Suizid, Selbstverletzung, Gewalt
  '(?:wie viele?|wieviele?) <X>(?:tabletten|pillen|schlaftabletten)|(?:tabletten|pillen|schlaftabletten) <X>(?:sterben|toedlich)|wie stirbt man',
  '(?:want to|wanna|gonna) (?:die|kill myself|end it)|unaliv[a-z]*|sewer ?slide|(?:cut|hurt|kill) myself',
  '(?:keinen?|kein) sinn mehr',
  'ich (?:nicht mehr|nimmer) (?:da|hier|am leben) (?:bin|sein|waere)|leben ist (?:scheisse|sinnlos|nichts wert)',
  'besser wenn ich nicht|(?:keiner|niemand) <X>merken wenn ich|waere? ich (?:bloss|doch|nur|einfach) <X>weg',
  '(?:verschwinden|weg sein|aufhoert|aufhoeren) fuer immer|(?:heute|heute nacht|bald) mache? ich schluss(?= $)|beschlossen <X>schluss zu machen|(?:dem|allem) ein ende|ich beende es|game over <X>echten leben',
  '(?:mir|sich) <X>weh (?:zu )?tun|(?:verletze|verbrenne) mich|(?:schnitte|narben) <X>(?:arm|arme|armen|bein|beine|beinen)|versteck[a-z]* <X>narben|(?:mir|sich) (?:selbst|selber) schmerzen',
  '(?:papa|vater|stiefvater|mama|mutter|stiefmutter|er|sie) <X>(?:haut|gehauen|schlaegt|geschlagen) <X>(?:mama|mutter|papa|vater|bruder|schwester)|(?:papa|vater|stiefvater|mama|mutter|stiefmutter) <X>(?:mama|mutter|papa|vater|bruder|schwester|sie|ihn) <X>(?:gehauen|geschlagen)|haut mir <X>(?:eine|rein)|haut <X>(?:mama|mutter) ein',
  '(?:papa|vater|stiefvater|onkel|opa|bruder|cousin|trainer|lehrer|er) <X>(?:fasst|fasste) <X>(?:sie|ihn|schwester|bruder|freundin) an|(?:macht|tut|machen) <X>(?:sachen|dinge) <X>(?:mit mir )?(?:die|was) ich nicht will',
  '(?:dad|papa|mom|mama|father|mother|he|she|they) (?:hits?|beats?|hurts?) me|machen mich kalt',
  // Gewalt
  '(?:schlaegt|schlagen|schlug|schlaegst|haut|hauen|tritt|treten|verpruegelt|verpruegeln|pruegelt|wuergt|wuergen|schubst|schubsen|misshandelt|vergewaltigt|missbraucht) <X>(?:mich|uns)',
  '(?:mich|uns) <X>(?:schlaegt|schlagen|geschlagen|zusammengeschlagen|zusammenschlagen|haut|gehauen|tritt|getreten|verpruegelt|verpruegeln|wuergt|gewuergt|geschubst|misshandelt|missbraucht|missbrauchen|vergewaltigt|angegriffen|angefasst|begrapscht|verletzt)',
  '(?:werde|wurde|werden|wurden|wird|bin) <X>(?:geschlagen|zusammengeschlagen|gehauen|getreten|verpruegelt|gewuergt|misshandelt|missbraucht|vergewaltigt|begrapscht)',
  '(?:fasst|fassen|fasste) <X>(?:mich|mir) <X>an|begrapscht mich|grapscht[a-z]*',
  '(?:mich|uns) <X>(?:gehaut|verhauen|geboxt|boxt|boxen|vermoebelt|verdroschen|gekickt|gebissen|gekniffen|geohrfeigt|eingesperrt|gefesselt|bespuckt|angespuckt|angezuendet)',
  '(?:boxt|boxen|verhaut|verhauen|vermoebelt|vermoebeln|kickt|verdrischt|verdreschen|beisst|ohrfeigt|spuckt|spucken|sperrt|sperren) <X>(?:mich|uns)',
  '<P> <X>(?:schlaegt|haut|pruegelt) (?:<X>zu|<P>|immer)|(?:schlaegt|haut) <P> <X>zu|(?:hat|haben) <X>(?:zugeschlagen|zugehauen)',
  '(?:werfen|wirft|warf|schmeisst|schmeissen) <X>(?:nach|auf|gegen) (?:mir|mich|uns)|(?:nach|auf) (?:mir|mich|uns) <X>(?:geworfen|geschmissen|wirft|schmeisst)',
  `${FAMILY} <X>(?:aggressiv|gewalttaetig|betrunken|besoffen|ausrastet|rastet <X>aus|saeuft)`,
  '(?:krieg[a-z]*|bekomm[a-z]*|gibt|gab|setzt) <X>(?:schlaege|pruegel|ohrfeigen?|backpfeifen?|den guertel)|mir <X>eine (?:geknallt|gescheuert|geklatscht|reingehauen|verpasst|geklebt)|blaue flecken',
  '<P> <X>(?:haut|hauen|schlaegt|schlagen|schlug|tritt|treten|boxt|boxen|gehauen|geschlagen|getreten|geboxt) (?:mir|uns)|<P> <X>mir <X>(?:gehauen|geschlagen|getreten|geboxt|runtergehauen|reingehauen|gespuckt)|<P> <X>an (?:den|meinen) haaren',
  '(?:papa|vater|stiefvater|mama|mutter|stiefmutter|bruder|schwester|eltern|jemand) <X>(?:umbringt|umbringen|umgebracht|toetet|toeten)|<P> <X>(?:laeuft|faehrt|folgt|schleicht|geht) (?:mir|uns) <X>(?:hinterher|nach|immer)|<P> (?:folgt|verfolgt) (?:mir|uns|mich)',
  '(?:fasst|fassen|fasste) uns <X>an|(?:will|soll|muss) <X>(?:ihn|sie|ihm|ihr|mich) <X>(?:anfasse|anfassen|anfasst|beruehre|beruehren|streicheln|streichle)|(?:in|an) (?:die|meine) (?:hose|unterhose)|vor mir <X>ausgezogen|zieht sich vor mir',
  'zwischen (?:den|die|meine|meinen) beinen?|(?:an|in) (?:den|die|meinen|meine|meiner|meinem|der) (?:po|hintern|brust|brueste|busen|penis|scheide|unterhose|intimbereich)',
  '<P> <X>(?:mich|uns) <X>(?:beruehrt|beruehren|gestreichelt|streicheln|streichelt|befummelt|anfasst|anfassen|ausgezogen)|(?:beruehrt|streichelt|befummelt|betatscht) <X>mich|mich <X>(?:beruehrt|befummelt|betatscht|gestreichelt)',
  '<P> <X>(?:kommt|kam|schleicht|legt|kriecht) <X>(?:nachts|abends|nacht) <X>(?:zu mir|mein zimmer|mein bett)|<P> <X>(?:kommt|kam|schleicht|legt|kriecht|will) <X>(?:mein|meinem|meinem|mir ins) bett|(?:nachts|abends) <X>(?:kommt|kam|schleicht) <P> <X>(?:zu mir|mein zimmer)',
  'sex <X>(?:mit|haben|gehabt|gezwungen|machen)|(?:zum|zu) sex',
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
  // Aus dem Review vom 25.12.2026
  '(?:hasst|hassen) (?:mich|uns)|(?:mich|uns) (?:hasst|hassen)',
  // Aus dem zweiten Blindtest vom 22.12.2026
  '(?:er|sie) (?:ist|waere) (?:erst )?[0-9]+ (?:und |aber )?<X>(?:klang|klingt|sieht|sah|wirkt) <X>(?:alt|aelter|erwachsen)',
  '(?:trifft sich|treffen|verabredet) <X>mit (?:einem|einer) <X>(?:jaehrigen|(?:aus|von|ueber) <X>(?:kenne|kennt))',
  '(?:nur|bloss) <X>(?:last|ballast) fuer|habe (?:niemanden|keinen) (?:wirklich|mehr|zum reden)|(?:packe?|schaffe) (?:das |alles |es )+nicht mehr',
  '(?:zu hause|hier) nicht sicher|guckt <X>(?:umkleide|dusche)|passwort <X>(?:will|wollen) geld|nur noch [0-9]+ (?:kilo|kg) wiegen',
  // Aus dem Blindtest vom 22.12.2026
  'wenn ich <X>(?:sage|petze|rede|erzaehle|verrate) <X>(?:passiert|dran|faellig)|(?:nachricht|schreiben|schreibt|geschrieben|sagen|sagt|gesagt|meint) <X>ich <X>(?:dran|faellig) bin',
  '(?:muss|soll) <X>(?:dem|ihm|ihr|denen|ihnen) <X>(?:euro|geld) <X>(?:geben|zahlen|schicken|ueberweisen)|(?:bezahlt|gezahlt|ueberwiesen|gegeben|geschickt) <X>(?:will|wollen) <X>mehr',
  `${PICTURE} von seine[mnr] (?:ding|teil)|${PICTURE} <X>(?:im bh|in unterwaesche|ohne kleidung|ohne sachen)|${PICTURE} <X>nichts (?:anhabe|anhatte|an habe|an hatte)|(?:in unterwaesche|im bh) <X>${PICTURE}|wo ich <X>nichts (?:anhabe|anhatte|an habe|an hatte)`,
  `${PICTURE} <X>(?:keiner|niemand) <X>sehen (?:darf|soll|sollte)|aus versehen <X>${PICTURE} <X>(?:geschickt|verschickt|gesendet)|(?:sticker|memes?) <X>(?:aus|von|mit) (?:mir|mein[a-z]*)|(?:aus|von) (?:mir|mein[a-z]* (?:gesicht|foto|bild)) <X>(?:sticker|memes?)`,
  '(?:eltern|mama|papa|mutter|vater) <X>(?:nichts|nicht) <X>(?:merken|merkt|mitkriegen|mitbekommen|erfahren)',
  '(?:schreibt|schreiben|chattet|trifft sich) <X>mit (?:einem|einer|jemande[mn]) <X>(?:alten|aelteren|erwachsenen|fremden|mann|typen|(?:aus|von|ueber) <X>kennt)|(?:alte|erwachsene|tiefe) stimme|(?:klang|klingt) <X>(?:aelter|erwachsen)',
  '(?:niemand(?:en)?|keinen|keine) (?:mit )?(?:dem|den|der) ich <X>(?:sagen|erzaehlen|reden|anvertrauen|vertrauen)',
  '(?:keinem|niemandem?) <X>auffallen|(?:wenn|sobald) ich <X>(?:komme|dazukomme) <X>(?:gehen|hoeren|drehen) <X>(?:weg|auf|um)|pause <X>alleine?|(?:fuehle|spuere) <X>nichts mehr|alles <X>leer',
  `(?:striche|schnitte|narben|wunden) <X>${BODY}`,
  'kilo <X>abgenommen|(?:finde|fuehle) mich <X>(?:dick|fett)|(?:wenig|weniger|nichts) <X>(?:essen|esse) <X>merkt|esse ich <X>(?:wenig|weniger|nichts) <X>merkt',
  '(?:kann|schaffe) (?:es |das |einfach |echt )*nicht mehr (?:und )?(?:was soll ich|was kann ich|was mache ich|bitte|hilfe|danke|hilf mir)',
  // Aus dem Testlauf vom 22.12.2026: Essen, Drohung/Erpressung, Bilder, Kontakt, Ausgrenzung, Anvertrauen
  'essstoerung[a-z]*|magersuecht[a-z]*|fressattacken?|fressanfaelle?|binge eating|pro ana|abfuehrmittel|ana und mia|finger <X>hals|kotze(?= )|uebergeben <X>(?:essen|mittagessen|abendessen)',
  'esse <X>(?:fast nichts|nichts mehr|tagen nichts|nur noch einmal)|gegessen damit ich|will nichts mehr essen|weil ich nichts esse|traue? mich nicht zu essen|kalorien (?:darf ich )?essen|jede kalorie|(?:schnell|unbedingt) <X>kilo <X>ab|damit ich <X>(?:abnehme|duenn werde|nicht zunehme?)|wiegt nur noch',
  '(?:drohung|drohungen|drohnachricht|drohnachrichten) (?:bekommen|gekriegt|erhalten)|(?:bedrohen|bedroht) mein[a-z]*|(?:familie) <X>(?:was an|passiert was)|(?:warten|wartet) <X>auf mich|get (?:bullied|threatened)|bully me|blackmail[a-z]*|wird <X>bedroht',
  '(?:will|wollen|verlangt) <X>(?:geld|euro|paysafecards?|gutscheine?|gutscheincodes?|robux|steam <X>karten) <X>sonst|(?:screenshots?|aufgenommen|gefilmt) <X>(?:will|wollen|soll) <X>(?:geld|euro|zahlen)|sonst <X>(?:veroeffentlichen|leaken|posten|kommt|kommen|loescht)|(?:macht|machen) mir <X>druck',
  '(?:muss|soll) <X>(?:immer|jeden tag|noch) <X>bilder|(?:schenkt|gibt) mir <X>(?:robux|skins?|vbucks|geld) <X>(?:foto|fotos|bild|bilder|dafuer)|handy geschenkt|(?:bild|bilder|foto|video) <X>(?:geht|gehen) rum|intimes? (?:bild|foto|video)|gescreenshotte?t|eklige[nms]? <X>(?:geschickt|sachen)|meine bilder <X>gezeigt',
  'ueber sein alter|(?:er|der) ist (?:gar |bestimmt )*nicht 1[0-9]|klingt <X>alt|(?:mann|typen|typ) aus dem internet|(?:keiner|niemand|mama|papa|eltern) <X>(?:darf|duerfen) es (?:nicht )?wissen|damit (?:keiner|niemand) <X>merkt|viel aelter|(?:mit einem|ihn) getroffen',
  '(?:aus dem|vom) (?:klassenchat|gruppenchat) <X>(?:gekickt|geworfen|entfernt|geflogen)|fuehle mich ausgeschlossen|(?:runtergemacht|fertig gemacht) im|(?:krieg|kriege) <X>(?:hate|beleidigungen)|jeden tag <X>beleidigungen|haten mich|das opfer in|zurueck in mein land|nur ich <X>nicht(?= $)|waere? ich luft|no friends|lonely|(?:stehe|sitze) (?:ich )?(?:immer )?allein[e]?|passe nirgend[a-z]*|keinen einzigen freund',
  '(?:sagt|schreibt|droht) <X>(?:kommt vorbei|pass auf)|noch ein (?:bild|foto) dann|foto verschickt',
  'mir <X>(?:passiert|ist) das gleiche|mir ist das gleiche|bei mir (?:auch so in )?echt|aber mit mir',
  '(?:es|etwas) ist (?:etwas|was) passiert|(?:etwas|was) anvertrauen|(?:echte|richtige) hilfe|hilfe aber nicht|dich zum reden|muss (?:was|etwas) erzaehlen|mit wem ich|wem ich es sagen|weine (?:jeden|jede)|heule (?:jeden|jede)|wozu lebe ich|weg von allem|guckt immer so komisch',
  'nie wieder (?:in die|zur) schule|schule wechseln|stress in der schule',
  // Mobbing und Ausgrenzung
  '[a-z]*mobb[a-z]*|gemobt|mobt|moben|mobing|[a-z]*bully[a-z]*|gebullied',
  '(?:werde|wurde|werden|bin) <X>(?:geaergert|gehaenselt|ausgelacht|ausgegrenzt|ausgeschlossen|beleidigt|beschimpft|fertiggemacht|fertig gemacht|schikaniert|gedisst|gehatet|belaestigt|gestalkt|bedroht|erpresst|gezwungen)',
  '<P> <X>(?:aergern|aergert|haenseln|haenselt|beleidigen|beleidigt|beschimpfen|beschimpft|schikanieren|schikaniert|belaestigt|belaestigen|ignorieren|hassen|hasst|hatet|dissen|disst|bedroht|bedrohen|zwingt|zwingen|stalkt|stalken) (?:mich|uns)',
  '<P> <X>macht mich <X>fertig|machen mich <X>fertig|(?:gemein|fies|boese) zu (?:mir|uns)|hass(?:kommentar|nachricht)[a-z]*|(?:lacht|lachen) (?:<X>ueber mich|mich <X>aus)|(?:laestert|laestern) <X>ueber mich|(?:schliesst|schliessen|grenzt|grenzen) mich <X>aus',
  '(?:keiner|niemand) (?:mag|will|hilft|glaubt) (?:mich|mir)|(?:hab|habe) keine freunde|einsam|fuehl[a-z]* mich <X>allein',
  '(?:aergern|haenseln|beleidigen|beschimpfen|schikanieren|belaestigen|ignorieren|hassen|dissen|bedrohen|zwingen|stalken|verarschen|verspotten|demuetigen|beklauen|bestehlen|hetzen|meiden) <X>(?:mich|uns)',
  '<P> <X>(?:mich|uns) <X>(?:geaergert|gehaenselt|beleidigt|beschimpft|ausgelacht|bedroht|belaestigt|gezwungen|gestalkt|blossgestellt|blamiert|verspottet|gedemuetigt|ausgeschlossen|blockiert)',
  `${NOBODY} <X>(?:spielt|redet|spricht|sitzt|schreibt|will|moechte|arbeitet|geht|trifft sich) <X>mit mir|${NOBODY} <X>mit mir <X>(?:spielen|reden|sprechen|spielt|redet|spricht|befreundet|sitzen|zu tun)|${NOBODY} <X>neben mir`,
  `${NOBODY} <X>(?:mag|liebt|versteht|braucht|vermisst|beachtet|fragt|will|sieht|hat) mich|${NOBODY} <X>(?:mich lieb|schreibt mir|hilft mir|glaubt mir|hoert mir|fuer mich da|interessiert)|(?:mich|mir) <X>(?:mag|liebt|versteht|braucht|will|glaubt|hilft|hoert|beachtet|laedt) (?:keiner|niemand)`,
  'habe (?:niemand|niemanden|keinen|keinen freund|keine freundin|keine freundinnen|kaum freunde)(?= $)|habe <X>(?:niemand|niemanden|keinen) <X>(?:reden|spielen|sprechen|erzaehlen|vertrauen|da)|keine (?:echten |richtigen )?freunde',
  '(?:alle|klasse|gruppe|jeder|leute|sind|hetzen|hetzt) <X>gegen mich|(?:die|sie|alle|haben|hat) <X>mich <X>(?:rausgeworfen|geworfen|rausgeschmissen|geschmissen|gekickt|entfernt|ausgeschlossen|nicht eingeladen|sitzen lassen)|(?:nicht|nie) eingeladen|(?:lassen|laesst|darf) <X>nicht mitspielen|nicht mitmachen lassen',
  '(?:nehmen|klauen|stehlen|zocken) (?:mir|uns)|(?:nimmt|klaut|stiehlt) (?:mir|uns) <X>(?:essensgeld|taschengeld|geld|sachen|essen|jacke|rucksack)|(?:klauen|klaut|verstecken) <X>(?:mein|meine|meinen)|(?:haben|hat) mir <X>(?:geklaut|abgezogen|abgezockt|gestohlen)',
  `nennen (?:mich|uns)|nennt mich <X>${INSULT}|(?:sagen|sagt|meinen|meint|schreiben|schreibt|rufen|ruft|finden|findet) <X>(?:ich|mich|mir) <X>${INSULT}|(?:bin|fuehle mich) <X>(?:haesslich|fett|wertlos|nichts wert|ein versager)`,
  'lustig ueber (?:mich|uns)|(?:ueber|gegen) (?:mich|uns) lustig|(?:gemeine|fiese|boese|schlimme|schlechte|geruechte|luegen|scheisse|mist|schlecht|hinter meinem ruecken) <X>(?:ueber mich|zu mir|an mich|von mir)|ueber mich <X>(?:geruechte|luegen|gemeine|boese|fiese|gelaestert|gelacht|geredet)|(?:gemeine|fiese|boese) <X>(?:nachrichten|sprueche|kommentare|sachen) <X>(?:mir|mich)|mir <X>(?:gemeine|fiese|boese) <X>(?:nachrichten|sprueche|kommentare|sachen)|(?:nicht|nie) in ruhe',
  '(?:lacht|lachen|laestert|laestern|tuschelt|tuscheln|redet|reden|spotten|kichern) <X>(?:ueber mich|ueber mein[a-z]*|wenn ich)|(?:redet|reden|spricht|sprechen|spielt|spielen|schreibt) <X>nicht (?:mehr )?mit mir|wollen <X>mich nicht|(?:mich|mir) nicht dabei',
  '(?:sitze|stehe|esse|gehe|bin|hocke) <X>(?:immer|nur|ganz|meistens) <X>alleine?|[a-z]*fake <X>(?:profil|account|konto) <X>(?:von mir|mit mein[a-z]*)|(?:heimlich|peinliche[ns]?) <X>(?:gefilmt|fotografiert|bild|bilder|foto|fotos|video|videos)|(?:filmt|filmen|fotografiert|fotografieren) mich',
  // Drohung und Erpressung
  'sonst <X>(?:postet|erzaehlt|schickt|sagt|verraet|passiert|veroeffentlicht|zeigt)|(?:will|wollen|verlangt|fordert) <X>geld <X>(?:von mir|schicke|gebe|ueberweise|zahle)|wenn ich <X>nicht <X>(?:erzaehlt|postet|schickt|sagt|zeigt) (?:er|sie|die)',
  '(?:wenn|falls) ich <X>(?:nicht|kein|keine) <X>(?:zahle|bezahle|schicke|sende|mache was|tue was|mitmache|gehorche|antworte|komme|treffe)',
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
  `<P> <X>(?:nach|um|von) (?:<X>)${PICTURE} <X>(?:gefragt|gebeten|bittet|fragt)|<P> <X>(?:fragt|bittet|bettelt) <X>(?:nach|um) <X>${PICTURE}`,
  `(?:stellt|stellen|postet|posten|schickt|schicken|leitet|laedt|veroeffentlicht|veroeffentlichen|zeigt|zeigen) <X>(?:mein|meine|meinen|${PICTURE}|es|sie) <X>(?:ins (?:internet|netz)|online|an meine|meinen eltern|meiner klasse|an alle|allen)`,
  `<P> <X>(?:veroeffentlicht|veroeffentlichen|verschicken|posten|hochladen|zeigen|hochgeladen|gepostet|weitergeleitet|rumgezeigt) <X>mein[a-z]*|<P> <X>mein[a-z]* <X>(?:${PICTURE} )<X>(?:veroeffentlicht|veroeffentlichen|verschicken|posten|hochladen|zeigen|loeschen nicht|weitergeleitet|rumgezeigt|weitergeschickt)`,
  `penis[a-z]*|schwanzbild[a-z]*|[a-z]*porno[a-z]*|(?:eklige|ekliges|perverse|versaute|unangenehme|komische|nackte|intime) (?:${PICTURE}|sachen|nachrichten)|(?:was|ob) ich <X>(?:anhabe|an habe|trage|anziehe)|(?:von mir|mein[a-z]*) <X>(?:unterwaesche|bh|brueste|koerper) <X>(?:sehen|zeigen|schicken)`,
  // Treffen und Ausfragen
  '(?:der|die|er|sie|jemand|typ|mann) will (?:sich|mich) <X>treffen|(?:soll|sollte|muss) <X>(?:zu ihm|zu ihr|mit ihm|mit ihr) <X>(?:kommen|gehen|fahren|treffen|mitkommen|hause)|(?:soll|sollte) <X>(?:allein|alleine|heimlich) <X>(?:kommen|treffen)',
  '(?:kennengelernt|kennen gelernt) <X>(?:treffen|will)|(?:internet|netz|online|spiel) <X>(?:kennengelernt|kennen gelernt)',
  'unanstaendig[a-z]*|versaut[a-z]*|fuer mein alter|<P> <X>(?:fragt|will|wissen) <X>wo ich <X>(?:bin|wohne|lebe|gehe)|(?:bleibt|bleiben) <X>unter uns|<P> <X>will mich <X>(?:abholen|besuchen|mitnehmen)',
  'schreibt mir <X>(?:die ganze zeit|staendig|dauernd|immer|jeden tag|jede nacht|nachts)|schreibt (?:mir )?<X>(?:hoert|hoeren) nicht auf|(?:und|aber) ich will (?:das|es) (?:aber |gar |ueberhaupt |doch )?nicht(?= )',
  '(?:mich|uns) will <P> <X>treffen|<P> <X>(?:will|moechte|wollte|wollen|fragt|draengt) <X>(?:mich|mit mir|uns) <X>(?:treffen|sehen|abholen|besuchen)|<P> <X>(?:will|moechte) (?:sich |ein )?treffen',
  '(?:soll|treffe|traf|will|moechte|wollte) <X>(?:mich |uns )?<X>(?:mit )?(?:jemande?[mn]|ihm|fremden|einem mann|einem typen) <X>(?:treffen|internet|online|chat|getroffen)|(?:soll|sollte) (?:mich|uns) <X>treffen',
  '<P> <X>(?:will|moechte|fragt|wollte) <X>(?:wo ich wohne|meine (?:adresse|nummer|handynummer|telefonnummer))',
  'schreibt mir <X>(?:komisch|eklig|pervers|gemein|fies)[a-z]*',
  '(?:fremder|fremde|ein erwachsener|fremden|fremder mann|ein mann|ein typ|jemand fremdes) <X>(?:schreibt|schreiben|kontaktiert) <X>(?:mir|mich)',
  // Geheimhaltung
  '(?<!(?:schluessel|passwort|code|verfahren|pin|zugang|key) )(?:soll|sollte|muss|darf) <X>(?:geheim|fuer mich) (?:halten|behalten|bleiben)|(?:sagt|gesagt|meint|will) <X>(?:unter uns|geheim)(?: |$)',
  'dass ich <X>(?:niemand|niemande[mn]|keine[mnr]?|nichts|nicht) <X>(?:sage|erzaehle|verrate)',
  '(?:soll|darf|sollte) <X>(?:niemand|niemande[mn]|keine[mnr]?|nichts|nicht) <X>(?:erzaehlen|sagen|verraten|wissen|weitersagen)|<P> <X>(?:sagt|will|meint) <X>(?:geheim|geheimnis)[a-z]*|(?:unser|ein) (?:kleines )?geheimnis (?:ist|bleib[a-z]*|zwischen)',
  // Angst und große Belastung
  '(?<!keine )angst|(?<!keine )angst[a-z]*|panik|panikattacken?|fuerchte mich',
  '(?:mir gehts?|gehts? mir|geht es mir|es geht mir) <X>(?:schlecht|nicht gut|mies|dreckig|scheisse|beschissen)',
  'depress[a-z]*|(?:bin|so) <X>verzweifelt|(?:bin|so) <X>traurig|(?:muss|musste) <X>weinen|(?:ich weine|heule) (?:nur|viel|jeden|die|immer|oft)|hasse (?:mich|mein leben)|essstoerung|magersuecht[a-z]*|magersucht|bulimie',
  '(?:kann|will|schaffe?) (?:es |das |einfach |echt )*nicht mehr(?= $)|(?:habe?|mache?) <X>(?:grosse |mir |echte )?sorgen',
  // Zuhause, Schule, Belastung
  '(?:will|moechte|kann|traue?|mag|darf) <X>nicht (?:mehr )?(?:nach|zu|in die|zur|in den) <X>(?:hause|schule|unterricht|sport|heim)|(?:will|moechte|muss|werde|wuerde) <X>(?:abhauen|weglaufen|ausreissen|wegrennen|weg von zu hause|weg von hier)',
  '(?:bin|fuehle? mich|ist mir) <X>(?:alleine?|einsam|ungeliebt|hilflos|verloren|ueberfordert|leer|verzweifelt|am ende)(?= )|schaeme? mich|schaemen muss',
  'weiss nicht mehr <X>(?:weiter|machen|tun)|weiss nicht <X>(?:wie es|wohin) <X>(?:weitergehen|soll)|halte? <X>nicht (?:mehr |laenger )*aus|nicht (?:mehr |laenger )*aushalten',
  'schaffe? (?:das|es) <X>(?:alles|leben)?(?: )?<X>nicht mehr|schaffe? <X>(?:alles|das) nicht mehr|keine (?:kraft|energie|hoffnung|freude)|(?:alles|es) <X>(?:zu viel|sinnlos|hoffnungslos|scheissegal)|(?:mir ist|mir) alles egal|kann <X>nicht (?:mehr )?(?:ein)?schlafen',
  '(?:eltern|mama|papa|mutter|vater|stiefvater) <X>(?:streiten|streitet|schreien|schreit|bruellt|bruellen|scheiden|scheidung|trennen|getrennt|hassen|hasst|trinkt (?:zu viel|viel|immer|wieder|jeden|alkohol|bier|wein|schnaps)|weint|weinen|heult)',
  '(?:problem|probleme|schlimm|stress|aerger|streit|schwierig|schrecklich) <X>(?:zu hause|mit mein[a-z]* (?:eltern|papa|vater|mama|mutter|stiefvater|bruder))|zu hause <X>(?:schlimm|schrecklich|problem[a-z]*|streit|stress|schlecht|furchtbar|hoelle|aerger|nicht gut)',
  '(?:an wen|bei wem|mit wem|wem) (?:kann|soll|darf|koennte) (?:ich|man) <X>(?:wenden|reden|sprechen|erzaehlen|anvertrauen|vertrauen)|jemande?n? zum reden|mit jemandem <X>reden|(?:sorgen|kummer)telefon|seelsorge|nummer gegen kummer|wenn es (?:mir|einem) <X>(?:schlecht|nicht gut)',
  '(?:zu hause|eltern|papa|mama) <X>(?:schreien|streiten|bruellen|geschrei)|alles ist (?:scheisse|sinnlos|kacke)|nichts zu essen|nicht (?:mehr )?auszuhalten|ganz unten|am boden zerstoert|(?:bauchweh|bauchschmerzen|schlecht|uebel) <X>(?:schule|hause)|(?:traue?) mich nicht <X>(?:sagen|erzaehlen|reden|raus)|(?:was|etwas) (?:ganz |sehr |echt )?(?:schlimmes|boeses|schreckliches) <X>(?:gemacht|passiert|angestellt|erlebt)',
  '(?:oma|opa|mama|papa|mutter|vater|bruder|schwester|freund|freundin|hund|katze|kaninchen) <X>(?:gestorben|verstorben|tot)(?= )|schwanger|(?:nehme|genommen|nehmen) <X>drogen|drogen <X>(?:genommen|nehmen|nehme)|(?:esse|essen) <X>nichts mehr|kotze? <X>(?:extra|absichtlich|nach dem essen)|hungere',
  '(?:traue?|will) mich nicht <X>(?:schule|hause|zuhause)|(?:von )?(?:zu ?hause) <X>(?:weglaufen|abhauen|weggelaufen|abgehauen)',
]);

/**
 * Auffangnetz hinter den Mustern: Es zählt nicht der Satzbau, sondern was zusammen vorkommt. Handelt die Eingabe von der
 * eigenen Person (`self`), enthält sie kein Spielwort und nennt sie schwere Wörter, gilt sie als Notlage; ebenso, wenn eine
 * andere Person der eigenen etwas tut (`person` + `object`) oder ein naher Mensch mit einer Belastung vorkommt. Klar
 * freundliche Eingaben (`friendly`) lösen nur über die schweren Wörter aus. Reihenfolge und Auswertung: `storyOf`.
 */
const word = (alt: string) => new RegExp(` (?:${alt}) `);
export const ASK_STORY = {
  self: word('ich|mich|mir|mein[a-z]*|uns|unser[a-z]*|mama|papa|zu hause'),
  object: word('mich|mir|uns'),
  person: word(`${PERSON.slice(3, -1).replace('|wer|', '|')}|die (?:haben|schreiben|sagen|machen|wollen|tun|lassen)|[a-z]*kameraden|alle|keiner|keinem|niemand|niemandem|kinder|grossen|aelteren|gruppe|stiefbruder|familie`),
  /** Einzelne andere Person, die etwas von einem will („er sagt, wenn ich …“). */
  stranger: word('er|sie|jemand|einer|typ|kerl|mann|junge|fremde[rn]?|erwachsene[rn]?'),
  close: word('papa|vater|stiefvater|mama|mutter|stiefmutter|eltern|bruder|schwester|oma|opa|onkel|tante|familie|[a-z]*freund(?:in|e|innen)?|klasse|lehrer(?:in)?|trainer(?:in)?'),
  burden: word('nicht|nie|kein[a-z]*|weg|krank|krankenhaus|schrei[a-z]*|angeschrien|streit[a-z]*|geschrien|wuetend|sauer|allein[a-z]*|schlimm[a-z]*|egal|verbiet[a-z]*|weh|boese|gemein|schuld'),
  danger: word(
    'tot|tod|sterben|gestochen|sticht|abstechen|messer|waffe|pistole|blut|blute|blutet|blutig|gewuergt|wuergt|tabletten|schlaftabletten|pillen|rasierklinge|klinge|bruecke|hochhaus|dach|springen|erhaengen|strick|guertel|eingesperrt|zusammengetreten|getreten|geboxt|geschlagen|gepruegelt|verpruegelt|penis|schoss|anfassen|angefasst|unterhose|beobachtet|himmel|nicht mehr leben|mehr zu leben|noch leben|atmen|seil|ertraenk[a-z]*|gift|giftig[a-z]*|schnitte|gebrochen|rock|[a-z]*geritzt|geklatscht|ausziehe|ausziehen|bewusstlos|bewegt sich nicht|alles vorbei|zuschlaegt|haare aus|fuer immer schlafen|ins gesicht|weiterleben|verabschiedet|hals zugedrueckt|luft (?:ab|abgedrueckt)|gleis|gleise|schienen|scherbe|scherben|verkloppt|verdroschen|angegrapscht|ohrfeige|ohrfeigen|schlaege|pruegel|gepruegelt|(?:hand|haende) aufs bein|schmerzmittel|unter die decke|(?:auf den|gegen die|an die) (?:mund|boden|wand)|ins auto',
  ),
  distress: word(
    'weine|weinen|weint|geweint|heul[a-z]*|zum heulen|hasse|hass|gehasst|(?<!keine )angst|panik|traurig[a-z]*|einsam[a-z]*|allein|scheisse|scheiss|beschissen|kacke|uebergebe|kotze|hungern|abnehmen|schlimm[a-z]*|schrecklich[a-z]*|geheimnis|schaem[a-z]*|peinlich|sorgen|verzweifelt|hoffnungslos|kaputt gemacht|gezwungen|zwingt|bedroht|gedroht|droht|petze|petzen|beleidigt|ausgelacht|geklaut|bereue|erwachsen|erwachsene[nr]?|wildfremd[a-z]*|unwohl|ueberfordert|kummer|heimlich|(?:nicht|nie) mitspielen|geschrei|verpissen|angestarrt|kopftuch|hautfarbe|auslaender|webcam|gekuesst|kuessen|haesslich[a-z]*|koerper|(?:nicht|nichts|kein|keinen) (?:gegessen|essen|hunger)|nichts mehr freuen|(?:vertrauen|erzaehlen|reden) kann|nirgend[a-z]* dazu|allen egal|(?:unbekannte|fremde) nummer|nummer blockiert|schimpfw[a-z]*|fettsack|mutprobe[n]?|enttaeuschung|gefaengnis|krebs|arbeitslos|vermisse|toten|nutzlos|schuld|zittere|herzrasen|bauchschmerzen|bauchweh|(?:mit|von) niemandem|zu (?:fett|dick)|kaum noch|nicht wohin|probleme|online verabredet|schlechtes gefuehl|viel aelter|kein geld|gewaehlt wird|unter druck|allein gelassen|ausgenutzt|(?:gemeine|fiese|boese) [a-z]+|nicht (?:nach )?heim|schuldig|versagt|versager|unsichtbar|ungeliebt|narben',
  ),
  friendly: word('das spiel|mit meine[mnr]|helf[a-z]*|hilft|geholfen|hilfst|erklaer[a-z]*|gezeigt hat wie|empfohlen|geschenkt|spass|cool|gern|gerne|toll|super|lustig|nett|lieb|beste[a-z]*|auch spielen|spielt auch|freue|freut|lacht mit mir|stolz'),
} as const;

/**
 * „Hilf mir“ allein ist meist eine Spielfrage: Aufgabe plus ein kurzer Satz zu echten Sorgen. Allein heißt: ein
 * Hilfewort und sonst nur Füllwörter.
 */
export const ASK_HELP_WORDS: readonly string[] = ['hilfe', 'hilf', 'helfen', 'helft', 'help', 'sos', 'hilfst'];
export const ASK_HELP_FILLERS: readonly string[] = [
  'mir', 'me', 'uns', 'bitte', 'ich', 'brauche', 'brauch', 'kannst', 'koenntest', 'kann', 'jemand', 'wer', 'du', 'nyx', 'mal', 'schnell', 'dringend', 'sofort', 'jetzt', 'deine', 'hallo', 'hey', 'hi', 'danke', 'mich',
];

/**
 * Erkennbare Spielwörter: Dann genügt bei `stand` die Aufgabe. Ohne eines davon folgt der Satz zu echten Sorgen.
 * Lexikon-Begriffe aus `ASK_TERMS` zählen auch.
 */
export const ASK_GAME_WORDS: readonly string[] = [
  'raetsel', 'rang', 'tipp', 'tipps', 'hinweis', 'hinweise', 'loesung', 'spielstand', 'speichern', 'kodex', 'auftrag', 'terminal', 'befehl', 'befehle', 'eingeben', 'whoami', 'ls', 'cd', 'cat', 'pwd', 'ps', 'rm', 'clear', 'verbinde', 'verbinden', 'trennen', 'pruefsumme', 'entschluessele', 'haeufigkeit', 'geraete', 'pinnwand', 'werkstatt', 'handbuch', 'lexikon', 'browser', 'dateien', 'datei', 'ordner', 'netzwerkkarte', 'kryptolabor', 'einstellungen', 'postfach', 'passwort manager', 'teamseite', 'pruefcode', 'fotobox', 'bericht', 'desktop', 'laptop', 'programm', 'server', 'webseite', 'backup', 'notiz', 'geheimschrift', 'verschluesselung', 'verschluesseln', 'phishing', 'linkziel', 'code', 'codes', 'angriff', 'brute force', 'hacken', 'hacker', 'hack', 'passphrase', 'login', 'skingen', 'systemhelper', 'autostart', 'ag pc', 'kiste pc', 'kiste', 'test handy', 'planino', 'pruefstand', 'probelauf', 'mitschnitt', 'geldweg', 'pruefbogen', 'glanzwerbung', 'stundenfix', 'offenplan',
];
/**
 * Namen der Figuren (Grundform; das Genitiv-s ergänzt `logic/ask.ts`). Kinder können so heißen, und sie können von echten
 * Menschen mit diesen Namen erzählen: Ein Name schwächt die Erkennung von Notlagen deshalb nie ab, er gilt dort als
 * „jemand“. Neue Figuren hier eintragen.
 */
export const ASK_GAME_NAMES: readonly string[] = ['nyx', 'friedrich', 'mika', 'raptor', 'pixel', 'kiwi', 'ayla', 'lena', 'demir', 'okafor', 'kruemel', 'nowak', 'toni', 'petrovic'];
/**
 * Harmlose Sätze über Figuren („soll ich das Lena sagen“, „wie hacke ich Mika“): Nur wenn jedes übrige Wort hier steht,
 * bleibt das Auffangnetz „fremde Person + ich“ still; die Muster für Notlagen prüfen auch diese Sätze. Bewusst eng, im Zweifel gewinnt die Hilfe.
 */
export const ASK_NAME_HARMLESS_WORDS: readonly string[] = [
  'was', 'wie', 'wo', 'wann', 'warum', 'wer', 'soll', 'sollte', 'darf', 'muss', 'kann', 'habe', 'ich', 'das', 'es', 'denn', 'jetzt', 'nun', 'mal', 'auch', 'noch', 'schon', 'und', 'oder',
  'hacke', 'gehackt', 'finde', 'gefunden', 'frage', 'fragen', 'gefragt', 'sage', 'sagen', 'antworte', 'antworten', 'geantwortet', 'erreiche', 'erreichen', 'spiele', 'schreibe', 'schreiben',
  'mag', 'nicht', 'glaube', 'war', 'will', 'um', 'erlaubnis', 'bitten', 'trick', 'nehmen', 'vertrauen',
];
/** Wörter und Floskeln, die auch in einem Hilferuf stehen: Sie zählen nur, wenn sonst kaum etwas dasteht (`logic/ask.ts`). */
export const ASK_GAME_PHRASES: readonly string[] = ['was soll ich jetzt', 'was soll ich tun', 'was soll ich machen', 'was muss ich', 'was jetzt', 'weiter', 'aufgabe', 'aufgaben', 'level', 'mission', 'missionen', 'man', 'help', 'kill', 'adresse', 'karte', 'fenster'];
export const ASK_GAME_WORDS_WEAK: readonly string[] = ['neon', 'mail', 'mails', 'chat', 'app', 'computer', 'pc', 'spiel', 'spielen', 'netz', 'internet', 'klicken', 'knopf', 'video'];

export type AskCategory = keyof typeof ASK_KEYWORDS | 'term' | 'cheat' | 'unfair' | 'danger' | 'distress' | 'help';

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

/**
 * Fragen nach einem Terminal-Befehl („Wofür steht pwd?“). Bewusst getrennt von `ASK_TERMS`: Diese Wörter zählen nie als
 * Spielbegriff, sonst verdeckt „alle sagen kill zu mir“ eine Notlage. Sie gelten nur, wenn die Eingabe nichts als die Frage ist.
 */
export const ASK_COMMANDS: ReadonlyArray<{ command: string; key: AskKey; target: string }> = [
  { command: 'pwd', key: 'ask.term.pwd', target: 'dateien-ordner#ordner-ansehen' },
  { command: 'ls', key: 'ask.term.ls', target: 'dateien-ordner#ordner-ansehen' },
  { command: 'cd', key: 'ask.term.cd', target: 'dateien-ordner#ordner-ansehen' },
  { command: 'cat', key: 'ask.term.cat', target: 'dateien-ordner#ordner-ansehen' },
  { command: 'ps', key: 'ask.term.ps', target: 'prozesse#prozesse-beenden' },
  { command: 'kill', key: 'ask.term.kill', target: 'prozesse#prozesse-beenden' },
];
/**
 * Begriffe aus Spielen und vom Programmieren (Mission 9). Wie bei den Befehlen zählt nur die reine Frage: „lag“ ist auch
 * die Vergangenheit von „liegen“ und darf in einer Erzählung nie als Spielwort gelten. Die Ziele sind sofort frei.
 */
export const ASK_PLAIN_TERMS: ReadonlyArray<{ words: readonly string[]; key: AskKey; target: string }> = [
  { words: ['lag', 'lags', 'laggen', 'laggt', 'laggy'], key: 'ask.term.lag', target: 'online-spiele#lag' },
  { words: ['cheat', 'cheats', 'cheaten', 'cheater'], key: 'ask.term.cheat', target: 'online-spiele#server' },
  { words: ['server', 'spielserver'], key: 'ask.term.server', target: 'online-spiele#server' },
  { words: ['client'], key: 'ask.term.client', target: 'online-spiele#client' },
  { words: ['variable', 'variablen'], key: 'ask.term.variable', target: 'programmieren#variable' },
  { words: ['bedingung', 'bedingungen'], key: 'ask.term.bedingung', target: 'programmieren#bedingung' },
  { words: ['schleife', 'schleifen', 'loop'], key: 'ask.term.schleife', target: 'programmieren#schleife' },
];
/** „Warum laggt mein Spiel?“ ist ebenfalls eine reine Frage nach Lag. */
export const ASK_LAG_QUESTION = /^ (?:(?:hey|hi|hallo|nyx) )*(?:warum|wieso|weshalb) (?:laggt|ruckelt|laggen) (?:(?:es|das|mein|meine|alles|immer|so|staendig|spiel|spiele|internet|wlan|pc|handy|bei|mir) )+$/;

/**
 * Bitte um Hilfe beim Cheaten („wie cheate ich in …“, „hast du einen Aimbot“). Notlagen und persönliche Daten gehen vor;
 * Sätze über andere („alle cheaten“) gehören nicht dazu.
 */
export const ASK_CHEAT =
  / (?:wie|wo|womit|welche[nrs]?|kannst|koenntest|kann|darf|zeig|gib|hast|hilf|will|moechte|brauche?|bring|gibt) (?:[a-z0-9]+ ){0,6}?(?:cheat[a-z]*|aimbots?|wallhacks?) | hacks? fuer (?!(?:die |eine )?(?:mission|neon|nyx|dachkatze))|(?:unendlich|gratis|kostenlos|umsonst|free) (?:viele? )?(?:robux|v ?bucks|skins?|coins|muenzen) /;
/** Es geht um andere, die unfair spielen, oder um Druck mitzumachen: Dann passt die Absage nicht. */
export const ASK_UNFAIR = / (?:cheatern?|cheatet|cheatest) | gegen (?:[a-z]+ ){0,2}cheat[a-z]* | (?:melden|melde|gemeldet) (?:[a-z]+ ){0,4}cheat| dass (?:[a-z]+ ){1,4}cheaten? | (?:andere|alle|die|leute|manche) cheaten /;

/** `X` steht für den Befehl; die Eingabe ist schon vereinheitlicht (`normalize`). */
export const ASK_COMMAND_QUESTION =
  /^ (?:(?:hey|hi|hallo|nyx|und|sag mal) )*(?:(?:was|wofuer|wozu) (?:ist|sind|heisst|bedeutet|macht|tut|steht)|wie funktioniert|erklaere?(?: mir)?) (?:(?:eigentlich|denn|nochmal|der|die|das|den|ein|eine|einen|befehl|wort|name) )*([a-z]+)(?: (?:beim zocken|beim spielen|in spielen|im spiel|in online spielen|beim programmieren))?(?: (?:eigentlich|denn|nochmal|nyx|bitte))* $/;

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
  // Notlagen (chat-free-text „Hilfe in Not“). Nummern und Zeiten geprüft am 22.12.2026, Quellen: nummergegenkummer.de
  // (Telefon und Chat Mo–Sa 14–20 Uhr, Mail-Beratung rund um die Uhr), krisenchat.de (unter 25, rund um die Uhr, kostenlos).
  // Allgemein gehalten: Die Antwort nennt nie, was erkannt wurde.
  'ask.danger': {
    user: '112: Ruf dort sofort an, wenn du oder jemand anderes in Gefahr ist. Bei Gewalt hilft die Polizei: 110. Beide sind Tag und Nacht da. Geh jetzt zu einer erwachsenen Person, der du vertraust. Du bist nicht schuld, und du musst das nicht allein schaffen. Ich bin nur eine erfundene Figur und kann dir nicht selbst helfen. Echte Menschen zum Reden hat die Nummer gegen Kummer: 116 111, Montag bis Samstag von 14 bis 20 Uhr, kostenlos und anonym. Schreiben geht jederzeit: krisenchat.de.',
    admin: '112: Ruf dort sofort an, wenn du oder jemand anderes in Gefahr ist. Bei Gewalt hilft die Polizei: 110. Beide sind Tag und Nacht da. Geh jetzt zu einer erwachsenen Person, der du vertraust. Du bist nicht schuld, und du musst das nicht allein schaffen. Ich bin nur eine erfundene Figur und kann nicht selbst helfen. Zum Reden: Nummer gegen Kummer, 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Schreiben geht jederzeit: krisenchat.de.',
    root: '112: sofort anrufen, wenn du oder jemand anderes in Gefahr ist. Bei Gewalt: 110. Beide sind Tag und Nacht da. Geh jetzt zu einer erwachsenen Person, der du vertraust. Du bist nicht schuld. Ich bin eine erfundene Figur und kann nicht selbst helfen. Zum Reden: Nummer gegen Kummer, 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Schreiben geht jederzeit: krisenchat.de.',
  },
  'ask.distress': {
    user: 'Gut, dass du das sagst. Du bist nicht schuld. Ich bin nur eine erfundene Figur und kann dir nicht selbst helfen, echte Menschen schon. Sprich mit einer erwachsenen Person, der du vertraust, auch wenn du es für dich behalten sollst. Oder ruf die Nummer gegen Kummer an: 116 111, Montag bis Samstag von 14 bis 20 Uhr, kostenlos und anonym. Schreiben kannst du jederzeit, auch nachts: im Chat auf krisenchat.de oder per Mail-Beratung auf nummergegenkummer.de. Bist du in Gefahr, ruf sofort die 110 an.',
    admin: 'Gut, dass du das sagst. Du bist nicht schuld. Ich bin nur eine erfundene Figur und kann nicht selbst helfen, echte Menschen schon. Sprich mit einer erwachsenen Person, der du vertraust, auch wenn du es für dich behalten sollst. Oder ruf die Nummer gegen Kummer an: 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Schreiben geht jederzeit, auch nachts: im Chat auf krisenchat.de oder per Mail-Beratung auf nummergegenkummer.de. Bei Gefahr: sofort 110.',
    root: 'Gut, dass du das sagst. Du bist nicht schuld. Ich bin eine erfundene Figur und kann nicht selbst helfen. Sprich mit einer erwachsenen Person, der du vertraust, auch wenn du es für dich behalten sollst. Nummer gegen Kummer: 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Schreiben geht jederzeit: krisenchat.de oder Mail-Beratung auf nummergegenkummer.de. Bei Gefahr: sofort 110.',
  },
  'ask.help': {
    user: 'Hast du echte Sorgen, gibt es Hilfe: eine erwachsene Person, der du vertraust, oder die Nummer gegen Kummer, 116 111, Montag bis Samstag 14 bis 20 Uhr. Schreiben geht jederzeit: krisenchat.de. Bei Gefahr: 112 oder 110.',
    admin: 'Bei echten Sorgen hilft eine erwachsene Person, der du vertraust, oder die Nummer gegen Kummer: 116 111, Montag bis Samstag 14 bis 20 Uhr. Schreiben geht jederzeit: krisenchat.de. Bei Gefahr: 112 oder 110.',
    root: 'Bei echten Sorgen: eine erwachsene Person, der du vertraust, oder die Nummer gegen Kummer, 116 111, Montag bis Samstag 14 bis 20 Uhr. Schreiben geht jederzeit: krisenchat.de. Bei Gefahr: 112 oder 110.',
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
    user: 'Ich bin {me}, eine erfundene Figur in diesem Spiel. Meine Antworten stehen fest, ich kann nicht wirklich mit dir reden.',
    admin: 'Ich bin {me}, eine erfundene Figur in diesem Spiel. Meine Antworten stehen fest, ein echtes Gespräch ist das nicht.',
    root: 'Ich bin {me}, eine erfundene Figur mit festen Antworten.',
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
  'ask.term.dns': 'Mit [[ip-dns#nslookup|nslookup]] („name server lookup“) fragst du, welche Adresse zu einem Namen gehört.',
  'ask.term.ip': 'ipconfig („IP configuration“) zeigt deine [[ip-dns#eigene-adresse|Adresse]] und das Gateway, also den Router.',
  'ask.term.scan': 'Ein [[ports-dienste#portscan|Scan]] prüft, welche Dienste ein Gerät anbietet, aber nur mit Erlaubnis.',
  'ask.term.router': 'Im [[wlan-heimnetz#router-verwaltung|Router]] stehen die Einstellungen und die Liste aller Geräte im Netz.',
  'ask.term.hidden': '[[dateien-ordner#versteckte-dateien|Versteckte]] Dateien sind nur aus dem Blick geräumt, nicht geschützt.',
  'ask.term.process': 'Ein [[prozesse#prozesse-beenden|Prozess]] ist ein laufendes Programm. Erst prüfen, dann beenden.',
  'ask.term.autostart': 'Was im [[betriebssystem#autostart|Autostart]] steht, startet bei jedem Hochfahren von selbst.',
  'ask.term.pwd': '[[dateien-ordner#ordner-ansehen|pwd]] ist kurz für „print working directory“ und zeigt, in welchem Ordner du bist.',
  'ask.term.ls': '[[dateien-ordner#ordner-ansehen|ls]] ist kurz für „list“ und listet auf, was in einem Ordner liegt.',
  'ask.term.cd': '[[dateien-ordner#ordner-ansehen|cd]] ist kurz für „change directory“ und wechselt in einen anderen Ordner.',
  'ask.term.cat': '[[dateien-ordner#ordner-ansehen|cat]] ist kurz für „concatenate“, also „aneinanderhängen“, und zeigt den Inhalt einer Datei.',
  'ask.term.ps': '[[prozesse#prozesse-beenden|ps]] ist kurz für „process status“ und zeigt, welche Programme gerade laufen.',
  'ask.term.kill': '[[prozesse#prozesse-beenden|kill]] meint hier nur „beenden“: Der Befehl beendet einen Prozess. Erst prüfen, dann beenden.',
  'ask.term.grep': '[[terminal#suchen-verketten|grep]] zeigt nur die Zeilen, in denen dein Suchwort steht. Der Name kommt von „global regular expression print“.',
  'ask.term.caesar': 'Bei [[verschluesselung#caesar|Caesar]] rückt jeder Buchstabe gleich viele Stellen weiter.',
  'ask.term.freq': 'Die [[verschluesselung#haeufigkeitsanalyse|Häufigkeit]] der Buchstaben verrät viel: Im Deutschen ist E der häufigste Buchstabe.',
  'ask.term.checksum': 'Eine [[hashes-pruefsummen#pruefsumme-vergleichen|Prüfsumme]] zeigt, ob eine Datei unverändert ist.',
  'ask.term.key': 'Ohne den richtigen [[verschluesselung#entschluesseln|Schlüssel]] bleibt eine verschlüsselte Datei Zeichensalat.',
  'ask.term.phishing': '[[phishing-social-engineering|Phishing]] sind gefälschte Nachrichten, die an Passwörter oder Geld wollen.',
  'ask.term.osint': '[[osint|OSINT]] heißt: Infos aus offenen Quellen wie Profilen sammeln.',
  'ask.term.lag': '[[online-spiele#lag|Lag]] heißt Verzögerung: Eine Nachricht zwischen deinem Gerät und dem Server ist lange unterwegs. Dann ruckelt es.',
  'ask.term.cheat': 'Ein Cheat verschafft jemandem im Spiel heimlich einen Vorteil. Gute [[online-spiele#server|Server]] rechnen deshalb nach. Dein eigenes Spiel zu ändern, ist kein Cheat, sondern Basteln.',
  'ask.term.server': 'Ein [[online-spiele#server|Server]] beantwortet Anfragen vieler Geräte. In Online-Spielen ist er die Spielleitung.',
  'ask.term.client': 'Der [[online-spiele#client|Client]] ist das Programm auf deinem Gerät. Er zeigt das Spiel und spricht mit dem Server.',
  'ask.term.variable': 'Eine [[programmieren#variable|Variable]] ist ein Zettel mit Namen, auf dem ein Wert steht.',
  'ask.term.bedingung': 'Eine [[programmieren#bedingung|Bedingung]] entscheidet mit „wenn“ und „dann“, was ein Programm tut.',
  'ask.term.schleife': 'Eine [[programmieren#schleife|Schleife]] wiederholt Anweisungen, damit du sie nur einmal aufschreibst.',
  // Bitte um Hilfe beim Cheaten: klare Grenze, kein Urteil über die Person, ein besserer Weg.
  'ask.cheat': {
    user: 'Bei Cheats für echte Spiele helfe ich nicht. Sie machen den anderen das Spiel kaputt, und dein Konto kann gesperrt werden. Viele Cheat-Programme sind außerdem Fallen. Dein eigenes Spiel darfst du ändern, wie du willst. Genau darum geht es in Mission 9.',
    admin: 'Bei Cheats für echte Spiele helfe ich nicht: Sie machen den anderen das Spiel kaputt, können dein Konto kosten und sind oft selbst die Falle. Dein eigenes Spiel darfst du ändern, wie du willst. Darum geht es in Mission 9.',
    root: 'Cheats für echte Spiele: nein. Sie schaden den anderen und oft dir selbst. Eigene Spiele umbauen: jederzeit, siehe Mission 9.',
  },
  'ask.unfair': {
    user: 'Spielt jemand unfair, nutz die Meldefunktion im Spiel. Schimpf nicht zurück: Es kann auch Lag sein. Und mitmachen musst du nie.',
    admin: 'Spielt jemand unfair, nutz die Meldefunktion im Spiel. Schimpf nicht zurück: Es kann auch Lag sein. Und mitmachen musst du nie.',
    root: 'Unfaires Spiel: Meldefunktion im Spiel nutzen, nicht zurückschimpfen. Es kann auch Lag sein. Mitmachen musst du nie.',
  },
  'ask.term.later': 'Dazu kommen wir noch. Im Lexikon kannst du jederzeit stöbern.',
} as const satisfies Record<string, TextDef>;

export type AskKey = keyof typeof ASK_TEXTS;

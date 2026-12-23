import type { HintChips, HintSteps, TextDef } from '../../../engine/types';
import { GRUSS_SHIFT, NOTE_CHECKSUM, NOTE_SHIFT, SECRET_MASK, UEBERGABE_ARG } from '../uebergabe';
import { KISTE_INBOX } from '../postfach';

/** Texte: Mission 4 „Geheimbotschaften“. */
export const M4_TEXTS = {
  // ── Mission 4 „Geheimbotschaften“ (Lesebudget admin ≤ 900 Wörter, Test in `mission4.content.test.ts`) ──
  // Kiwi, Pixel und Raptor sprechen nur in der Ich-Form, ohne Fragen an die Spieler:in (fake-desktop).
  'tip.m4.mail': 'Neue Mail: Die Kiste braucht wieder Hilfe. Öffne „Mail“.',
  'tip.m4.chat': 'Nyx stellt dir Kiwi vor. Öffne „NEON-Chat“.',
  'tip.m4.postfach': 'Neu am kiste-pc: das Postfach der Kiste.',
  'tip.m4.grenze': 'Eine Frage wartet. Öffne „NEON-Chat“.',
  'nyx.m4.anmelden': 'Für diesen Auftrag hat Herr Okafor einen neuen Zugang geteilt: verbinde kiste-pc.',
  'nyx.m4.abmelden': 'Melde dich mit trennen ab.',
  'nyx.m4.memory.scan': 'Bei den Gästen der Kiste hast du am Ende den Weg mit Erlaubnis gewählt. Heute bleibt das so.',
  'nyx.m4.memory.aushang': 'Bei den Gästen hast du einen Aushang vorgeschlagen statt zu scannen. So arbeiten wir heute wieder.',
  'nyx.m4.memory.melden': 'Bei den Gästen hast du nur gemeldet, ohne Namen zu nennen. So arbeiten wir heute wieder.',
  'nyx.m4.kiwi': {
    user: 'Heute ist Kiwi dabei, bei NEON zuständig für [[verschluesselung|Verschlüsselung]]. Prüf den Code ruhig auf der Teamseite.',
    admin: 'Heute ist Kiwi dabei, zuständig für [[verschluesselung|Verschlüsselung]]. Prüfcode: siehe Teamseite.',
  },
  // Lesebudget (add-themen-einfuehrungen 1.9): „zuständig für Verschlüsselung“ sagt schon Nyx.
  'kiwi.m4.hello': 'Hi {name}! Ich bin Kiwi.',
  'pixel.m4.hello': 'Viel Glück, ich schau nur zu!',
  'kiwi.m4.notiz': {
    user: 'Die Notiz der Technik-AG ist Zeichensalat, sieht nach [[verschluesselung#caesar|Caesar]] aus. Dreh im Kryptolabor am Caesar-Rad, bis Wörter erscheinen.',
    admin: 'Zeichensalat, sieht nach [[verschluesselung#caesar|Caesar]] aus. Zähl Buchstaben oder dreh am Rad.',
    root: 'Die Notiz der Technik-AG ist Zeichensalat. [[verschluesselung#caesar|Caesar]]. Du weißt, was zu tun ist.',
  },
  'kiwi.m4.pruefsumme': {
    user: 'Die Notiz nennt eine [[hashes-pruefsummen#pruefsumme-vergleichen|Prüfsumme]]. Vergleich die Backups mit pruefsumme oder im Reiter „Prüfsumme“, dort übernimmst du den Wert von der Pinnwand.',
    admin: 'Die Notiz nennt eine [[hashes-pruefsummen#pruefsumme-vergleichen|Prüfsumme]]. Vergleich alle Backups, auch in Downloads.',
    root: 'Die Notiz nennt eine [[hashes-pruefsummen#pruefsumme-vergleichen|Prüfsumme]]. Echt ist, was zur Notiz passt.',
  },
  'kiwi.m4.postfach': 'Die gefälschte Datei kam per Mail. Markier jede [[phishing-social-engineering|Phishing-Mail]] im Postfach.',
  'kiwi.m4.hashpw': 'Die Kiste speichert Passwörter nur als [[hashes-pruefsummen|Fingerabdruck]].',
  'nyx.m4.grenze': 'Herr Okafor fragt, ob man gegen die Absender:innen etwas tun kann.',
  'choice.m4-grenze-lahmlegen': 'Die Phishing-Seite lahmlegen',
  'choice.m4-grenze-melden': 'Die Seite der Stelle melden, die sie abschalten kann',
  'choice.m4-grenze-warnen': 'Alle in der Kiste warnen',
  'raptor.m4.stopp': {
    user: 'Stopp, lahmlegen heißt: ohne Erlaubnis in ein fremdes System. Kodex-Punkt 1 gilt auch bei Betrüger:innen.',
    admin: 'Stopp, ich nehme ja sonst gern Abkürzungen. Aber lahmlegen heißt: in ein fremdes System, ohne Erlaubnis. Kodex-Punkt 1 gilt auch bei Betrüger:innen.',
  },
  'nyx.m4.lahmlegen': 'Raptor hat recht: Auch gegen Betrüger:innen gehen wir nicht selbst vor.',
  'nyx.m4.grenze.again': 'Also: melden oder warnen?',
  'raptor.m4.melden': 'Gut so, früher hätte ich „lahmlegen“ gerufen. Melden wirkt für alle.',
  'raptor.m4.warnen': 'Gut so, früher hätte ich „lahmlegen“ gerufen. Warnen schützt alle im Treff.',
  'kiwi.m4.schluessel': {
    user: 'Bei modernen Verfahren ist der Weg bekannt, nur der [[verschluesselung#entschluesseln|Schlüssel]] ist geheim. Ohne Schlüssel bringt die Datei niemandem etwas.',
    admin: 'Bei modernen Verfahren ist der Weg öffentlich, nur der [[verschluesselung#entschluesseln|Schlüssel]] ist geheim. Den hat Herr Okafor im Tresor.',
  },
  'nyx.m4.schluessel': {
    user: 'Wie soll Herr Okafor uns den Schlüssel aus dem Tresor geben?',
    admin: 'Wie soll er uns den Schlüssel geben?',
  },
  'choice.m4-schluessel-mail': 'Er mailt ihn uns',
  'choice.m4-schluessel-telefon': 'Er liest ihn Nyx am Telefon vor',
  'choice.m4-schluessel-alle': 'Wir probieren alle Schlüssel durch',
  'kiwi.m4.schluessel.mail': 'Wer die Mails der Kiste abfängt, hätte dann den Schlüssel. Sicherer ist ein zweiter Weg.',
  'kiwi.m4.schluessel.alle': 'Bei Caesar sind es 25. Bei einem modernen Schlüssel mit 128 Bit sind es mehr, als es Sandkörner auf der Erde gibt.',
  'nyx.m4.schluessel.again': 'Welcher Weg ist sicherer?',
  'nyx.m4.telefon': {
    user: 'Herr Okafor hat angerufen und mir den Schlüssel vorgelesen. Er liegt jetzt auf deiner Pinnwand.',
    admin: 'Herr Okafor hat ihn mir vorgelesen. Er liegt auf deiner Pinnwand.',
  },
  'nyx.m4.decrypt': 'Entschlüsselt! Das Backup war sicher, weil der Schlüssel getrennt lag.',
  'kiwi.m4.decrypt': { admin: 'Genau so!', root: 'Genau so! Eine längere Passphrase wäre noch besser: Eine kurze macht auch ein starkes Verfahren schwach.' },
  'nyx.m4.bericht': 'Fehlt noch der Bericht: Mail, dann „Bericht verfassen“.',
  'nyx.m4.challenge': {
    user: 'Für Profis, freiwillig: Kiwi hat dir etwas geschrieben, ohne Schlüssel. Es liegt im Ordner Uebergabe.',
    admin: 'Für Profis, freiwillig: Kiwi hat dir in Uebergabe etwas ohne Schlüssel geschrieben.',
    root: 'root-Challenge: Kiwi hat dir etwas geschrieben, ohne Schlüssel.',
  },
  'kiwi.m4.gruss': 'Gelesen, ohne Schlüssel! Genau deshalb verschlüsselt heute niemand mehr mit Caesar.',
  'nyx.m4.bericht.ok': {
    user: 'Sauber gemeldet, das Backup ist gerettet. Dazu noch ein kurzer Check.',
    admin: 'Sauber gemeldet, ohne anzugreifen. Noch ein kurzer Check.',
  },
  'nyx.m4.ende': 'Starke Arbeit, {name}. Grenze geachtet, Geheimnis gelüftet.',
  'hint.grenze.m4': 'Hier gibt es nichts zu erraten. Die Frage wartet im NEON-Chat. Schau vorher in den Auftrag: Was steht unter ‚Nicht erlaubt‘?',
  'hint.phishing.show': 'Mail zeigen',
  // ── Bericht an Herrn Okafor (ReportDef `botschaften`) ──
  'bericht.botschaften.notiz': 'Notiz der Technik-AG entschlüsselt',
  'bericht.botschaften.backup': 'webseite-backup.kiste ist echt, die Prüfsumme stimmt',
  'bericht.botschaften.gefaelscht': 'Die Datei aus der Mail ist gefälscht',
  'bericht.botschaften.phishing': 'Phishing-Mails im Postfach der Kiste',
  'bericht.botschaften.gruss': 'Kiwis Gruß ohne Schlüssel gelesen',
  'bericht.botschaften.rechnung': 'Die Rechnung von Netzwelle ist Phishing',
  'bericht.botschaften.schutz': 'Die Technik-AG hat das Backup schlecht geschützt',
  'bericht.botschaften.loeschen': 'Gefälschte Datei ungeöffnet löschen',
  'bericht.botschaften.passwort': 'Postfach-Passwort ändern und Zwei-Faktor einschalten',
  'bericht.botschaften.melden': 'Phishing-Seite melden',
  'bericht.botschaften.merkzettel': 'Merkzettel „Phishing erkennen“ für alle im Treff',
  'bericht.botschaften.adresse': 'Neue Mail-Adresse für die Kiste anlegen',
  'bericht.botschaften.fluten': 'Die Phishing-Seite mit falschen Daten fluten',
  'bericht.botschaften.fb.rechnung': 'Die Adresse stimmt, es gibt keinen Druck, und nichts ist einzugeben.',
  'bericht.botschaften.fb.schutz': 'Es ist modern verschlüsselt, und der Schlüssel lag getrennt im Tresor. Das war vorbildlich.',
  'bericht.botschaften.fb.adresse': 'Phishing kommt auch an eine neue Adresse.',
  'bericht.botschaften.fb.fluten': 'Das wäre auch Angreifen. Wir melden, und die Betreiber:innen schalten ab.',
  'bericht.botschaften.missing': 'Fehlt noch etwas? Schau auf deine Pinnwand und ins Postfach der Kiste: Was hast du gefunden, und was sollte Herr Okafor tun?',
  'bericht.botschaften.done': '✔ Gesendet. Antwort im Posteingang.',
  'bericht.botschaften.reply': 'Danke, das Backup ist gerettet! Das [[passwoerter|Postfach-Passwort]] ändere ich heute.',
  // ── Check für dich (Mission 4, eigenes Postfach, nichts wird gespeichert) ──
  'check.botschaften.bridge': 'Im Spiel hattest du einen Auftrag. Fremde Postfächer liest du nie. Dein eigenes schaust du mit einer erwachsenen Person an.',
  'check.botschaften.absender': 'Such dir eine Mail, die Druck macht oder etwas verspricht. Lies die volle Absenderadresse. Zeig das Linkziel, ohne zu klicken: Maus darüber, am Handy lange drücken.',
  'check.botschaften.passwort': 'Kein echter Dienst fragt per Mail nach deinem Passwort.',
  'check.botschaften.geklickt': 'Doch geklickt? Sag es gleich einer erwachsenen Person und ändert gemeinsam das Passwort. Das ist kein Grund für Ärger.',
  'check.botschaften.seen': 'Ich habe mir eine Mail angesehen und nichts angeklickt.',
  // ── Aufgaben (task-display, design.md D1/D2): was zu tun ist, nie wie; user/admin mit App-Name, root nur das Ziel. ──
  'task.m4-anmelden': { user: 'Melde dich mit dem neuen Zugang am kiste-pc an.', admin: 'Melde dich mit dem neuen Zugang am kiste-pc an.', root: 'Melde dich am kiste-pc an.' },
  'task.m4-abmelden': { user: 'Melde dich im Terminal vom kiste-pc ab.', admin: 'Melde dich vom kiste-pc ab.', root: 'Melde dich vom kiste-pc ab.' },
  'task.m4-auftrag': { user: 'Lies im NEON-Chat, wen Nyx dir vorstellt.', admin: 'Lies im NEON-Chat, wen Nyx dir vorstellt.', root: 'Lies, wen Nyx dir vorstellt.' },
  'task.m4-notiz': { user: 'Entschlüssle die Notiz der Technik-AG im Kryptolabor.', admin: 'Entschlüssle die Notiz der Technik-AG im Kryptolabor.', root: 'Entschlüssle die Notiz der Technik-AG.' },
  'task.m4-pruefsumme': { user: 'Prüf im Kryptolabor, welches Backup echt ist.', admin: 'Prüf im Kryptolabor, welches Backup echt ist.', root: 'Prüf, welches Backup echt ist.' },
  'task.m4-postfach': { user: 'Finde auf dem kiste-pc im Postfach der Kiste die Phishing-Mails.', admin: 'Finde im Postfach der Kiste die Phishing-Mails.', root: 'Finde die Phishing-Mails.' },
  'task.m4-grenze': { user: 'Antworte im NEON-Chat auf Herrn Okafors Frage.', admin: 'Antworte im NEON-Chat auf Herrn Okafors Frage.', root: 'Antworte im NEON-Chat auf Herrn Okafors Frage.' },
  'task.m4-schluessel': { user: 'Entscheide im NEON-Chat, wie der Schlüssel kommt.', admin: 'Entscheide im NEON-Chat, wie der Schlüssel kommt.', root: 'Entscheide im NEON-Chat, wie der Schlüssel kommt.' },
  'task.m4-schluessel.backup': { user: 'Entschlüssle im Kryptolabor das echte Backup.', admin: 'Entschlüssle im Kryptolabor das echte Backup.', root: 'Entschlüssle das echte Backup.' },
} as const satisfies Record<string, TextDef>;

/** H3 im Postfach der Kiste: die Betreffzeilen der Phishing-Mails, die im jeweiligen Stil sichtbar sind. */
function phishingSolution(): TextDef {
  const order = ['user', 'admin', 'root'] as const;
  const say = (style: (typeof order)[number]) =>
    `Markier im Postfach der Kiste als Phishing: ${KISTE_INBOX.mails
      .filter((m) => m.phishing && order.indexOf(m.minStyle) <= order.indexOf(style))
      .map((m) => `„${m.subject}“`)
      .join(', ')}. Jede davon hat mehrere Warnzeichen.`;
  return { user: say('user'), admin: say('admin'), root: say('root') };
}

/** Hinweise je Rätsel: [Richtung, konkreter Tipp, Lösung mit Erklärung]. */
export const M4_HINTS = {
  caesar: [
    'Caesar verschiebt jeden Buchstaben um gleich viele Stellen. Im Handbuch unter „Caesar und Häufigkeit“ steht, wie man die Verschiebung findet.',
    'Zwei Wege: haeufigkeit ~/Uebergabe/notiz-technik-ag.txt zeigt, welcher Buchstabe am häufigsten vorkommt. Meist steht er für E. Oder caesar alle ~/Uebergabe/notiz-technik-ag.txt probiert alle 25 Verschiebungen.',
    `Der häufigste Buchstabe ist L. Von E bis L sind es ${NOTE_SHIFT} Stellen: caesar ${NOTE_SHIFT} ~/Uebergabe/notiz-technik-ag.txt.`,
  ],
  pruefsumme: [
    'Die Notiz nennt die Prüfsumme des echten Backups. Was eine Prüfsumme ist, steht im Handbuch unter „Prüfsummen und Hashes“.',
    'pruefsumme mit Datei und Wert vergleicht. Prüf das Backup im Ordner Uebergabe und die Datei in Downloads.',
    `pruefsumme ~/Uebergabe/webseite-backup.kiste ${NOTE_CHECKSUM} und pruefsumme ~/Downloads/webseite-backup-neu.kiste ${NOTE_CHECKSUM}. Gleicher Wert heißt: gleiche Datei.`,
  ],
  phishing: [
    'Im Handbuch unter „Phishing erkennen“ stehen vier Warnzeichen. Prüf jede Mail damit.',
    'Lies bei jeder Mail die volle Absenderadresse und lass dir das Linkziel zeigen. Passt eins davon nicht zum echten Absender, ist das ein starkes Zeichen.',
    phishingSolution(),
  ],
  schluessel: [
    'Im Handbuch unter „Schlüssel statt Geheimverfahren“ steht, woher ein Schlüssel sicher kommt.',
    'Durchprobieren ist hier nicht der Weg. Der Schlüssel liegt bei Herrn Okafor und sollte auf einem anderen Weg kommen als die Datei.',
    'Wähl „am Telefon vorlesen“. Dann entschluessele ~/Uebergabe/webseite-backup.kiste mit dem Schlüssel von der Pinnwand, im Kryptolabor heißt das „Schlüssel von der Pinnwand einsetzen“.',
  ],
  'report-botschaften': [
    'Was hast du heute gefunden? Schau auf die Pinnwand und ins Postfach der Kiste.',
    'Vier Funde gehören rein: Notiz, echtes Backup, gefälschte Datei, Phishing-Mails. Was rätst du Herrn Okafor?',
    'Kreuz an: Notiz entschlüsselt, Backup echt, Datei aus der Mail gefälscht, Phishing-Mails. Empfiehl: gefälschte Datei löschen und Passwort ändern mit Zwei-Faktor. Dann „Senden“.',
  ],
  gruss: [
    'Bei Caesar gibt es nur 25 Möglichkeiten.',
    'caesar alle ~/Uebergabe/gruss-von-kiwi.txt zeigt alle auf einmal.',
    `Tipp caesar ${GRUSS_SHIFT} ~/Uebergabe/gruss-von-kiwi.txt. Jeder Buchstabe ist um ${GRUSS_SHIFT} Stellen verschoben.`,
  ],
} satisfies Record<string, HintSteps>;

/** Chips neben den Hinweisstufen (Stil user). */
export const M4_HINT_CHIPS = {
  // Mission 4: immer mit Ordner, denn das Terminal steht nach dem Verbinden in /home/kiste (Review M1).
  caesar: { 2: [`haeufigkeit ${UEBERGABE_ARG.notiz}`, `caesar alle ${UEBERGABE_ARG.notiz}`], 3: [`caesar ${NOTE_SHIFT} ${UEBERGABE_ARG.notiz}`] },
  pruefsumme: { 3: [`pruefsumme ${UEBERGABE_ARG.backup} ${NOTE_CHECKSUM}`, `pruefsumme ${UEBERGABE_ARG.backupNeu} ${NOTE_CHECKSUM}`] },
  // Schlüssel nur maskiert: „•••“ setzt ihn von der Pinnwand ein.
  schluessel: { 3: [`entschluessele ${UEBERGABE_ARG.backup} ${SECRET_MASK}`] },
  gruss: { 2: [`caesar alle ${UEBERGABE_ARG.gruss}`], 3: [`caesar ${GRUSS_SHIFT} ${UEBERGABE_ARG.gruss}`] },
} satisfies Record<string, HintChips>;

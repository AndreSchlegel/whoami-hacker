import type { TextDef } from '../../engine/types';
import { EMPFEHLUNGEN } from './planino';
import { TEXTS } from './texts';

export interface MailDef {
  id: string;
  from: string;
  subject: string;
  body: TextDef;
  /** Erlaubnis-Block, hervorgehoben dargestellt. */
  permission?: string;
  action?: { label: string; doneLabel: string };
}

export const MAILS: Record<string, MailDef> = {
  auftrag: {
    id: 'auftrag',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Dein Aufnahmetest',
    body: {
      user: 'Hi {name}! Dein Test: Find heraus, ob das Passwort von Friedrichs Testkonto sicher ist. Die Erlaubnis dafür steht unten.',
      admin:
        'Hi {name}!\n\nWillkommen auf deinem Laptop. Zeit für deinen Aufnahmetest: Find heraus, ob das Passwort von Friedrichs Konto auf unserem Übungsserver sicher ist.\n\nWichtig: Wir hacken nur mit Erlaubnis. Deshalb bekommst du sie schriftlich – siehe unten.',
      root:
        'Hi {name}!\n\nWillkommen auf deinem Laptop. Zeit für deinen Aufnahmetest: Find heraus, ob das Passwort von Friedrichs Konto auf unserem Übungsserver sicher ist.\n\nWichtig: Wir hacken nur mit Erlaubnis. Deshalb bekommst du sie schriftlich – siehe unten. Profis nennen so etwas „Scope“: Es ist genau festgelegt, was getestet werden darf und was nicht.',
    },
    permission:
      'ERLAUBNIS\nIch, Nyx (NEON), erlaube dir, das Testkonto „friedrich.sonnberg“ auf dem NEON-Übungsserver zu testen. Friedrich ist eine erfundene Person – ich habe das Konto für diesen Test angelegt.\nZiel: herausfinden, ob Friedrichs Passwort sicher ist.\nNicht erlaubt: andere Konten oder Server.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  // Mission 2: Frau Demir (erwachsen, leitet die AG) bittet NEON um Hilfe; Nyx leitet weiter (design.md D1).
  // Pfadangabe je Stil (O1): user/admin nennen den Ordner, root nur „bei den Orga-Sachen“.
  'ag-anfrage': {
    id: 'ag-anfrage',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Hilfe für die Schülerzeitungs-AG',
    body: {
      user: 'Hi {name}! Frau Demir leitet die Schülerzeitungs-AG. Ihr Laptop ist langsam, der Lüfter laut, und dauernd gehen „Gratis-Skins!“-Fenster auf. Ihre Notizen liegen unter Dokumente → AG-Orga. Die Erlaubnis steht unten. Lies sie genau.',
      admin:
        'Hi {name}!\n\nFrau Demir leitet die Schülerzeitungs-AG und bittet uns um Hilfe:\n\n„Unser AG-Laptop ist seit Tagen sehr langsam, der Lüfter rauscht, und dauernd gehen ‚Gratis-Skins!‘-Fenster auf. Meine Notizen dazu liegen unter Dokumente → AG-Orga.“\n\nDie Erlaubnis steht unten. Lies sie genau.',
      root:
        'Hi {name}!\n\nFrau Demir leitet die Schülerzeitungs-AG und bittet uns um Hilfe:\n\n„Unser AG-Laptop ist seit Tagen sehr langsam, der Lüfter rauscht, und dauernd gehen ‚Gratis-Skins!‘-Fenster auf. Meine Notizen dazu liegen irgendwo bei unseren Orga-Sachen.“\n\nDie Erlaubnis steht unten. Profis nennen das Scope: Was nicht drinsteht, machen wir nicht.',
    },
    permission:
      'ERLAUBNIS von Frau Demir (Leitung der Schülerzeitungs-AG)\nErlaubt: dich mit dem geteilten Zugang am AG-Laptop „ag-pc“ anmelden, ihn untersuchen, Dateien und Programme ansehen, verdächtige Programme beenden.\nNicht erlaubt: den Zugang weitergeben. Dateien löschen ohne Rücksprache. Private Ordner einzelner Mitglieder ohne deren Zustimmung öffnen.\nDie Freigabe endet mit dem Auftrag.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  // Mission 3: Herr Okafor (erwachsen, leitet den Jugendtreff) bittet NEON um Hilfe; Nyx leitet weiter (design.md D1).
  // Wegangabe je Stil (D5): user nennt Karte und kiste-pc, root nur den Scope.
  'kiste-anfrage': {
    id: 'kiste-anfrage',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Hilfe für den Jugendtreff „Die Kiste“',
    body: {
      user: 'Hi {name}! Herr Okafor leitet den Jugendtreff „Die Kiste“. Die Webseite kiste.example lädt im Treff nicht, und die Musikbox spielt nicht mehr. Du arbeitest vom Büro-Laptop kiste-pc aus, die Netzwerkkarte zeigt dir das Netz. Die Erlaubnis steht unten. Lies sie genau.',
      admin:
        'Hi {name}!\n\nHerr Okafor leitet den Jugendtreff „Die Kiste“ und bittet uns um Hilfe:\n\n„Unsere Webseite kiste.example lädt im Treff nicht, und die Musikbox spielt nicht mehr. Außerdem weiß keiner so genau, was alles in unserem Netz hängt.“\n\nDie Erlaubnis steht unten. Lies sie genau.',
      root:
        'Hi {name}!\n\nHerr Okafor leitet den Jugendtreff „Die Kiste“ und bittet uns um Hilfe:\n\n„Unsere Webseite kiste.example lädt im Treff nicht, und die Musikbox spielt nicht mehr. Außerdem weiß keiner so genau, was alles in unserem Netz hängt.“\n\nDer Scope steht unten. Was nicht drinsteht, machen wir nicht.',
    },
    permission:
      'ERLAUBNIS von Herrn Okafor (Leitung des Jugendtreffs „Die Kiste“)\nErlaubt: dich mit dem geteilten Zugang am Büro-Laptop „kiste-pc“ anmelden und das Netz der Kiste ansehen. Die Geräte des Treffs anpingen und scannen. Die Router-Einstellungen ansehen und die DNS-Einstellung korrigieren, falls sie falsch ist.\nNicht erlaubt: den Zugang weitergeben. Geräte von Gästen anpingen, scannen oder öffnen. Andere Router-Einstellungen ändern (WLAN, Passwörter, Gastnetz). Passwörter ausprobieren.\nDie Freigabe endet mit dem Auftrag.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  // ── Mission 4 „Geheimbotschaften“ ──
  'kiste-uebergabe': {
    id: 'kiste-uebergabe',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Post von der Technik-AG',
    body: {
      user: 'Hi {name}! Herr Okafor aus der Kiste braucht wieder Hilfe. Die Technik-AG hat ihm verschlüsselte Dateien hinterlassen, und seltsame Mails kommen an. Die Erlaubnis steht unten.',
      admin:
        'Hi {name}!\n\nHerr Okafor schreibt wieder: „Die Technik-AG hat sich aufgelöst und mir eine verschlüsselte Notiz und das Backup unserer Webseite hinterlassen.“\n\nDie Erlaubnis steht unten.',
      root:
        'Hi {name}!\n\nHerr Okafor aus der Kiste schreibt wieder:\n\n„Die Technik-AG hat sich aufgelöst und mir einen Ordner hinterlassen, mit einer verschlüsselten Notiz und dem Backup unserer Webseite. Außerdem kommen seltsame Mails, eine brachte eine angeblich neue Backup-Datei mit.“\n\nDer Scope steht unten.',
    },
    permission:
      'ERLAUBNIS von Herrn Okafor (Leitung des Jugendtreffs „Die Kiste“)\nErlaubt: mit dem geteilten Zugang auf dem kiste-pc den Ordner „Uebergabe“ öffnen und die Notiz der Technik-AG entschlüsseln. Prüfsummen der Dateien prüfen. Das Postfach info@kiste.example lesen und verdächtige Mails markieren. Das Backup mit dem Schlüssel aus meinem Tresor entschlüsseln.\nNicht erlaubt: den Zugang weitergeben. Links oder Anhänge in verdächtigen Mails öffnen. Passwörter eingeben, ausprobieren oder knacken. Gegen fremde Seiten oder Server vorgehen. Mails beantworten oder löschen.\nDie Freigabe endet mit dem Auftrag.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  'kiste-frage': {
    id: 'kiste-frage',
    from: 'Herr Okafor <okafor@kiste.example>',
    subject: 'Kann man da etwas tun?',
    body: 'Danke! Das ärgert mich sehr. Kann man gegen die Absender:innen etwas tun?',
  },
  // ── Mission 5 „Die Endlosschleife“ ──
  'feed-anfrage': {
    id: 'feed-anfrage',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Der Feed ohne Ende',
    body: {
      user: 'Hi {name}!\n\nFrau Demirs AG will wissen, warum man in der Video-App Swyp so schwer aufhört. Feedcorp hat ihr dafür ein Testkonto geschickt. Die AG hat damit eine Woche lang Mo gespielt, eine ausgedachte Person. Geplant waren fünf Minuten, am Freitag wurden es 47.\n\nWir bauen den Feed nach und finden heraus, warum.',
      admin:
        'Hi {name}!\n\nFrau Demir schreibt: „Unsere AG will erklären, warum man in der Video-App Swyp so schwer aufhört. Feedcorp hat uns für die Recherche ein Testkonto geschickt. Damit haben wir eine Woche lang Mo gespielt, eine ausgedachte Person. Geplant waren fünf Minuten am Tag, am Freitag wurden es 47. Wie der Feed sortiert, verrät Feedcorp nicht.“\n\nDas finden wir heraus, mit einem Nachbau in unserem Labor.',
    },
    permission:
      'ERLAUBNIS\nVon Frau Demir (Leitung der AG): Mos Protokoll lesen.\nVon Nyx (NEON): im eigenen Testlabor einen Feed nachbauen und umbauen.\nNicht erlaubt: Swyp selbst, die Server von Feedcorp oder echte Konten anfassen.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  // ── Mission 7 „Der Gruppenchat“ (Texte wörtlich aus `fachstelle.md`) ──
  'm7-anfrage': {
    id: 'm7-anfrage',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Eine Meldestelle testen',
    body: { user: 'Hi {name}! Frau Petrovic hilft an ihrer Schule, wenn es Ärger gibt. Die Schule bekommt eine Meldestelle für Gruppen-Chats. Wir testen sie vorher, mit erfundenen Übungsgruppen.', admin: 'Hi {name}!\n\nFrau Petrovic, Schulsozialarbeiterin, schreibt: „Unsere Schule bekommt eine Meldestelle für Ärger in Gruppen. Bitte testet sie, bevor ein Kind sie braucht. Unsere Theater-AG hat Übungsgruppen dafür geschrieben.“', root: 'Hi {name}!\n\nFrau Petrovic, Schulsozialarbeiterin, schreibt: „Unsere Schule bekommt eine Meldestelle für Ärger in Gruppen. Bitte testet sie, bevor ein Kind sie braucht. Unsere Theater-AG hat Übungsgruppen dafür geschrieben.“\n\nMit erfundenen Daten testen auch Profis.' },
    permission: 'ERLAUBNIS von Frau Petrovic (Schulsozialarbeit)\nErlaubt: nachgestellte Gruppen lesen, die Test-Meldestelle ändern, Testmeldungen schicken.\nNicht erlaubt: echte Chats lesen, echte Namen eintragen.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  'm7-antwort': {
    id: 'm7-antwort',
    from: 'Frau Petrovic <petrovic@schule.example>',
    subject: 'Wie es weitergeht',
    body: 'Danke für euren Text!\n\nSo endet die Übungsgeschichte: Ich rede zuerst mit Robin. Robin entscheidet mit, auch wann wir die Eltern dazuholen. Dann spreche ich einzeln mit Jule, Mats und Ole, und mit der Klasse, wenn Robin das möchte. Mats schreibt Robin: „Ich hab mitgelacht. Das war gemein. Es tut mir leid.“ Robin muss nicht antworten.\n\nNach einigen Wochen ist nicht alles gut. Die Sprüche sind seltener, und ich frage weiter nach. Robin war mit Sam im Kino.',
    action: { label: 'Auftrag abschließen', doneLabel: 'Auftrag abgeschlossen ✔' },
  },
  // ── Mission 8 „Nur unter uns“ (Texte wörtlich aus `fachstelle.md`) ──
  'm8-anfrage': {
    id: 'm8-anfrage',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Eine Hilfekarte für die Kiste',
    body: { user: 'Hi {name}! Herr Okafor möchte im Jugendtreff eine Hilfekarte aufhängen. Die Geschichte von Levin haben wir uns dafür ausgedacht. Levin hat sich Hilfe geholt, und es geht ihm besser. Hilfst du mit?\n\nDas ist kein Geheimnis, zeig es gern herum. Wenn dich etwas beschäftigt: Ich bin nur eine Spielfigur. Hol dir einen echten Menschen.', admin: 'Hi {name}!\n\nHerr Okafor schreibt: „In der Kiste soll eine Hilfekarte hängen. Die Geschichte von Levin haben wir uns dafür ausgedacht. Levin hat sich Hilfe geholt, und es geht ihm besser. Helft ihr mir mit der Karte?“\n\nDas ist kein Geheimnis, zeig es gern herum. Wenn dich etwas beschäftigt: Ich bin nur eine Spielfigur. Hol dir einen echten Menschen.' },
    action: { label: 'Mithelfen', doneLabel: 'Du hilfst mit ✔' },
  },
  // ── Mission 9 „Der Cheat“ ──
  'lampen-anfrage': {
    id: 'lampen-anfrage',
    from: 'Herr Okafor <okafor@kiste.example>',
    subject: 'Mit den Lampen stimmt etwas nicht',
    body: 'Hallo {name},\n\nin unserem Jugendtreff „Die Kiste“ hängen 40 Lampen. Wer im Spiel „Dachkatze“ einen Funken fängt, macht eine davon an. Seit gestern stimmt da etwas nicht.\n\nRaptor von NEON hat das Spiel gebaut und zeigt dir alles auf einem Übungsserver.\n\nHerr Okafor',
    permission:
      'Erlaubt: Raptors Kopie des Spiels verändern, falsche Zahlen an den Übungsserver schicken.\nNicht erlaubt: das Spiel im Treff oder andere Spiele verändern, herausfinden, wer es war.\nDie Freigabe endet mit dem Auftrag.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  // ── Antworten auf Berichte (report-mail, design.md D17): Text wie bisher im Bericht-Fenster, jetzt als Mail ──
  'reply-ag': {
    id: 'reply-ag',
    from: 'Frau Demir <demir@ag-zeitung.example>',
    subject: 'Danke für deinen Bericht',
    body: TEXTS['bericht.ag.reply'],
  },
  'reply-kiste': {
    id: 'reply-kiste',
    from: 'Herr Okafor <okafor@kiste.example>',
    subject: 'Danke!',
    body: TEXTS['bericht.kiste.reply'],
  },
  'reply-botschaften': {
    id: 'reply-botschaften',
    from: 'Herr Okafor <okafor@kiste.example>',
    subject: 'Danke!',
    body: TEXTS['bericht.botschaften.reply'],
  },
  // ── Mission 6: Frau Demir fragt nach „Planino“; nach der Empfehlung kommt genau eine der drei Folge-Mails ──
  'planino-anfrage': {
    id: 'planino-anfrage',
    from: 'Nyx <nyx@neon-kollektiv.example>',
    subject: 'Ist diese App okay?',
    body: 'Hi {name}, Frau Demir schreibt:\n\n„Viele wollen die Gratis-App Planino für ihren Stundenplan. Bevor ich sie empfehle, frage ich mich: Wer bezahlt das? Unser Datenschutzbeauftragter Herr Nowak hat ein Test-Handy fünf Tage nach einem ausgedachten Plan herumgetragen. Toni Test gibt es nicht.“\n\nPixel hilft dir.\nNyx',
    permission:
      'Erlaubt: das test-handy ansehen, seinen Mitschnitt lesen, die Schalter für Planino darauf ändern.\nNicht erlaubt: Server von Planino oder anderen Firmen betreten, Handys oder Konten von Schüler:innen ansehen, echte Daten eingeben.\nDie Freigabe endet mit dem Auftrag.',
    action: { label: 'Auftrag annehmen', doneLabel: 'Auftrag angenommen ✔' },
  },
  ...Object.fromEntries(
    EMPFEHLUNGEN.map((e): [string, MailDef] => [
      `planino-folge-${e}`,
      { id: `planino-folge-${e}`, from: 'Frau Demir <demir@ag-zeitung.example>', subject: 'Aushang', body: TEXTS[`mail.m6.folge.${e}`], action: { label: 'Gelesen', doneLabel: 'Gelesen ✔' } },
    ]),
  ),
};

/**
 * Bausteine der gesendeten Bericht-Mail (Reiter „Gesendet“, `sentReportMail`): Betreff, Anrede, Gruß. Die Abschnitte
 * kommen aus den Beschriftungen des Formulars; es gibt keinen Freitext.
 */
export const SENT_MAIL = {
  to: { mika: 'Nyx <nyx@neon-kollektiv.example>', ag: 'Frau Demir <demir@ag-zeitung.example>', kiste: 'Herr Okafor <okafor@kiste.example>', botschaften: 'Herr Okafor <okafor@kiste.example>' },
  subject: { mika: 'Bericht zu Friedrichs Testkonto', ag: 'Bericht zum AG-Laptop', kiste: 'Bericht zum Netz der Kiste', botschaften: 'Übergabe-Bericht' },
  greeting: { mika: 'Hallo Nyx,', ag: 'Hallo Frau Demir,', kiste: 'Hallo Herr Okafor,', botschaften: 'Hallo Herr Okafor,' },
  closing: 'Viele Grüße\n{name}',
} as const satisfies { to: Record<string, string>; subject: Record<string, string>; greeting: Record<string, string>; closing: string };

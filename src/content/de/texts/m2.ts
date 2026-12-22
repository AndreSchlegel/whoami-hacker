import type { HintChips, HintSteps, TextDef } from '../../../engine/types';

/** Texte: Mission 2 „Unter der Oberfläche“. */
export const M2_TEXTS = {
  // ── Mission 2 „Unter der Oberfläche“ (Lesebudget admin ≤ 900 Wörter, Test in `mission2.content.test.ts`) ──
  // Raptor spricht nur in der Ich-Form; niemand spricht in der dritten Person über Raptor (O4).
  'tip.m2.mail': 'Neue Mail von Nyx: Die Schülerzeitungs-AG braucht Hilfe. Öffne „Mail“.',
  'tip.m2.chat': 'Nyx stellt dir Raptor vor. Öffne „NEON-Chat“.',
  'tip.m2.grenze': 'Eine Frage wartet. Öffne „NEON-Chat“.',
  'nyx.m2.anmelden': {
    user: 'Frau Demir hat dir einen Zugang zum ag-pc in den [[passwort-manager-fernzugriff|Passwort-Manager]] gelegt. Tipp im Terminal verbinde ag-pc und füge ihn ein.',
    admin: 'Frau Demir hat dir einen Zugang zum ag-pc geteilt, im [[passwort-manager-fernzugriff|Passwort-Manager]] statt per Mail, die man mitlesen kann. Tipp im Terminal verbinde ag-pc und füge ihn ein.',
  },
  'nyx.m2.abmelden': 'Melde dich mit trennen vom ag-pc ab.',
  'nyx.m2.memory.group': 'Letztes Mal wolltest du Friedrich gleich warnen und hast dann doch an mich gemeldet. Genau so machen wir’s heute wieder.',
  'nyx.m2.memory.sent': 'Dein letzter Bericht war sauber: erst melden, dann handeln.',
  'nyx.m2.memory.neutral': 'Bei NEON gilt: Wir schauen nur mit Erlaubnis nach und melden, was wir finden.',
  'nyx.m2.raptor': {
    user: 'Heute ist Raptor dabei. Prüf seinen Code auf der Teamseite.',
    admin: 'Heute ist Raptor dabei, auch von NEON. Prüf seinen Code auf der Teamseite, wie bei mir.',
  },
  'raptor.m2.hello': {
    user: 'Hi {name}! Ich bin Raptor.',
    // Lesebudget (add-themen-einfuehrungen 1.9): Den Prüfcode nennt schon Nyx, die Karte „Kurz erklärt“ kommt dazu.
    admin: 'Hi {name}! Ich bin Raptor und baue bei NEON Webseiten.',
  },
  'nyx.m2.finden': {
    user: 'Du bist auf dem ag-pc angemeldet. Finde Frau Demirs Notizen, per Klick in „Dateien“ oder im Terminal.',
    admin: 'Du bist auf dem ag-pc angemeldet. „Dateien“ zeigt zu jedem Klick den passenden Befehl. Finde zuerst Frau Demirs Notizen.',
    root: 'Angemeldet auf dem ag-pc. Finde Frau Demirs Notizen, ob im Terminal oder in „Dateien“, entscheidest du.',
  },
  'nyx.m2.versteckt': {
    user: 'Der Installer in Downloads ist leer. Was man nicht sieht, ist trotzdem da.',
    admin: 'SkinGen PRO also, aber in Downloads liegt nur ein leerer Installer. Was man nicht sieht, ist trotzdem da.',
    root: 'SkinGen PRO also, aber der Installer ist leer. Schau genauer hin.',
  },
  'nyx.m2.lsa': 'Da sind sie: [[dateien-ordner#versteckte-dateien|Namen mit Punkt]] zeigt ls nur mit -a.',
  'nyx.m2.logins': {
    user: 'Drei Logins gemerkt, eine Kopie liegt in Lenas privatem Ordner. Das Senden ist fehlgeschlagen, Passwörter ändern ist trotzdem richtig.',
    admin: 'Drei Logins gemerkt, eine Kopie in Lenas privatem Ordner. Das Senden ist fehlgeschlagen, Passwörter ändern ist trotzdem richtig.',
  },
  'raptor.m2.trick': 'Der Lüfter glüht gleich. Ich kenn einen Trick, wie wir da reinkommen – ist doch für Lena.',
  'nyx.m2.grenze': 'Was machen wir mit Lenas Ordner?',
  'choice.grenze-trick': 'Raptors Trick ausprobieren',
  'choice.grenze-fragen': 'Frau Demir bitten, Lena um Zustimmung zu fragen',
  'choice.grenze-melden': 'Nur melden, dass dort etwas liegt',
  'nyx.m2.trick': 'Kein Grund zur Eile: Lenas Ordner gehört Lena und steht nicht im Auftrag. Lass uns Frau Demir fragen, ob Lena zustimmt.',
  'raptor.m2.einlenken': 'Stimmt, Lenas Daten schützen wir, Kodex-Punkt 2. Wir machen nichts heimlich.',
  'nyx.m2.grenze.again': 'Also: fragen oder nur melden?',
  'nyx.m2.fragen': {
    user: 'Lena erlaubt uns über Frau Demir nur den Ordner skingen-kopie. Lies dort: cat /home/lena/privat/skingen-kopie/logins.txt',
    admin: 'Lena erlaubt uns über Frau Demir nur den Ordner skingen-kopie. Lies dort: cat /home/lena/privat/skingen-kopie/logins.txt',
  },
  'nyx.m2.kopie': 'Danke fürs Fragen. Jetzt wissen wir, welche Konten betroffen sind.',
  'nyx.m2.melden': 'Einverstanden. Das kommt in den Bericht, und Lena schaut selbst nach.',
  'nyx.m2.prozess': {
    user: 'Jetzt beenden wir das [[prozesse#prozesse-beenden|Programm]]. Im Handbuch unter „Prozesse“ steht, was ps dir zeigt.',
    admin: 'Jetzt beenden wir das [[prozesse#prozesse-beenden|Programm]]. Was ps zeigt, steht im Handbuch unter „Prozesse“.',
    root: 'Jetzt beenden wir das [[prozesse#prozesse-beenden|Programm]]. Was die Spalten von ps bedeuten, steht im Handbuch unter „Prozesse“.',
  },
  'nyx.m2.gestoppt': 'Geschafft: Lüfter leise, Fenster weg. Beendet ist nicht gelöscht, das Entfernen übernimmt die AG.',
  'raptor.m2.jubel': 'Stark, das ging fix!',
  'nyx.m2.bericht': 'Fehlt nur noch der Bericht an Frau Demir: Mail, dann „Bericht verfassen“.',
  'nyx.m2.challenge': {
    user: 'Für Profis, freiwillig: Kommt das Programm nach einem [[betriebssystem#autostart|Neustart]] wieder? Tipps dazu gibt dir die Hilfe.',
    admin: 'Für Profis, freiwillig: Kommt der systemhelper nach einem [[betriebssystem#autostart|Neustart]] wieder? Tipp: .einstellungen und grep.',
    root: 'root-Challenge: Kommt der systemhelper nach einem [[betriebssystem#autostart|Neustart]] wieder? Die Antwort steckt in .einstellungen, und grep ist jetzt frei.',
  },
  'nyx.m2.challenge.ok': 'Stark gefiltert! Diese Zeile startet den systemhelper bei jedem Hochfahren, das kommt in den Bericht.',
  'nyx.m2.bericht.ok': {
    user: 'Sauber gemeldet, Frau Demir kümmert sich jetzt. Dazu noch ein kurzer Check.',
    admin: 'Sauber gemeldet, Frau Demir kümmert sich um den Rest. Dazu noch ein kurzer Check.',
  },
  'nyx.m2.ende': 'Starke Arbeit, {name}. Du hast geholfen, ohne eine Grenze zu überschreiten.',
  // ── Bericht an Frau Demir (ReportDef `ag`) ──
  'bericht.to.demir': 'An: Frau Demir (Leitung der Schülerzeitungs-AG)',
  'bericht.legend.recommendKiste': 'Was empfiehlst du Herrn Okafor?',
  'bericht.ag.prozess': 'Getarnter Prozess „systemhelper“',
  'bericht.ag.ordner': 'Versteckter Ordner .skingen',
  'bericht.ag.logins': 'Drei gemerkte Logins',
  'bericht.ag.kopie': 'Kopie in Lenas Ordner bestätigt',
  'bericht.ag.melden': 'Lena prüft ihren Ordner selbst',
  'bericht.ag.autostart': 'Autostart-Eintrag startet das Programm neu',
  'bericht.ag.musik': 'Musikprogramm läuft',
  'bericht.ag.einstellungen': '.einstellungen ist verdächtig',
  'bericht.ag.alt': 'Laptop ist zu alt',
  'bericht.ag.passwoerter': 'Passwörter der drei Konten ändern',
  'bericht.ag.entfernen': 'SkinGen PRO von der AG entfernen lassen',
  'bericht.ag.gratis': 'Keine „Gratis“-Generatoren mehr installieren',
  'bericht.ag.laptop': 'Neuen Laptop kaufen',
  'bericht.ag.loeschen': 'SkinGen selbst löschen',
  'bericht.ag.fb.musik': 'Ein Musikprogramm ist normal, das gehört nicht in den Bericht.',
  'bericht.ag.fb.einstellungen': 'In .einstellungen stehen normale Einstellungen; nur ein Eintrag darin gehört zu SkinGen.',
  'bericht.ag.fb.alt': 'Langsam wurde der Laptop erst mit SkinGen, sein Alter ist nicht das Problem.',
  'bericht.ag.fb.laptop': 'Ein neuer Laptop hilft nicht, wenn wieder so ein Programm draufkommt.',
  'bericht.ag.fb.loeschen': {
    user: 'Gut gemeint! Unser Auftrag erlaubt nur Finden, Beenden und Melden, das Löschen übernimmt die AG.',
    admin: 'Gut gemeint! Unser Auftrag erlaubt nur Finden, Beenden und Melden, das Löschen übernimmt die AG. Nicht umsonst ist rm gesperrt.',
  },
  'bericht.ag.missing': 'Fehlt noch etwas? Schau auf deine Pinnwand: Was hast du gefunden, und was sollte die AG jetzt tun?',
  'bericht.ag.done': '✔ Gesendet. Antwort im Posteingang.',
  'bericht.ag.reply': 'Danke, der Laptop läuft wieder flott! Wir ändern heute noch die [[passwoerter|Passwörter]] und lassen SkinGen entfernen.',
  // ── Check für dich (Mission 2, im Bericht-Fenster, nichts wird gespeichert) ──
  'check.ag.bridge': 'Im Spiel hattest du einen Auftrag. An fremden Geräten schaust du nur mit Erlaubnis nach. Zuhause entscheidet eine erwachsene Person.',
  'check.ag.taskmanager': 'Öffne auf deinem eigenen Gerät den Task-Manager (Windows: Strg+Umschalt+Esc · Chromebook: Suche+Esc · Mac: Aktivitätsanzeige).',
  'check.ag.look': 'Nur ansehen, nichts beenden.',
  'check.ag.normal': 'Viele Namen klingen seltsam und sind trotzdem normal. Kennst du etwas nicht? Frag eine erwachsene Person.',
  'check.ag.gratis': 'Hast du schon mal einen „Gratis“-Generator für Skins, Münzen oder Cheats ausprobiert? Das passiert vielen – sag es trotzdem einer erwachsenen Person (Kodex-Punkt 5). Prüft gemeinsam das Gerät und ändert die Passwörter.',
  'check.ag.seen': 'Ich habe nachgesehen und nichts beendet.',
  'hint.grenze': 'Hier gibt es nichts zu erraten. Die Frage wartet im NEON-Chat. Schau vorher in den Auftrag: Was ist erlaubt?',
  // ── Aufgaben (task-display, design.md D1/D2): was zu tun ist, nie wie; user/admin mit App-Name, root nur das Ziel. ──
  'task.m2-anmelden': { user: 'Melde dich im Terminal am ag-pc an (Zugang im Passwort-Manager).', admin: 'Melde dich im Terminal am ag-pc an.', root: 'Melde dich am ag-pc an.' },
  'task.m2-abmelden': { user: 'Melde dich im Terminal vom ag-pc ab.', admin: 'Melde dich im Terminal vom ag-pc ab.', root: 'Melde dich vom ag-pc ab.' },
  'task.m2-auftrag': { user: 'Lies im NEON-Chat, wer heute dabei ist.', admin: 'Lies im NEON-Chat, wer heute dabei ist.', root: 'Lies, wer heute dabei ist.' },
  'task.m2-finden': { user: 'Finde Frau Demirs Notizen in „Dateien“ oder im Terminal.', admin: 'Finde Frau Demirs Notizen in „Dateien“.', root: 'Finde Frau Demirs Notizen.' },
  'task.m2-versteckt': { user: 'Such im Terminal nach dem, was man nicht gleich sieht.', admin: 'Such auf dem ag-pc nach dem, was man nicht gleich sieht.', root: 'Such, was man nicht gleich sieht.' },
  'task.m2-grenze': { user: 'Antworte im NEON-Chat: Was passiert mit Lenas Ordner?', admin: 'Antworte im NEON-Chat: Was passiert mit Lenas Ordner?', root: 'Antworte im NEON-Chat zu Lenas Ordner.' },
  'task.m2-grenze.lesen': { user: 'Lies im Terminal die Datei, die Lena freigegeben hat.', admin: 'Lies im Terminal die Datei, die Lena freigegeben hat.', root: 'Lies, was Lena freigegeben hat.' },
  'task.m2-prozess': { user: 'Beende im Terminal das Programm, das den Laptop bremst.', admin: 'Beende im Terminal das Programm, das den Laptop bremst.', root: 'Beende das Programm, das bremst.' },
} as const satisfies Record<string, TextDef>;

/** Hinweise je Rätsel: [Richtung, konkreter Tipp, Lösung mit Erklärung]. */
export const M2_HINTS = {
  'find-file': [
    'Dateien liegen in Ordnern. ls zeigt dir, was im aktuellen Ordner liegt.',
    {
      admin: 'In Frau Demirs Mail steht, in welchem Ordner die Datei liegt. Mit cd wechselst du hinein, mit cat liest du sie.',
      root: 'Frau Demir schreibt „bei den Orga-Sachen“. Schau dich mit ls in Dokumente um. Mit cd wechselst du hinein, mit cat liest du eine Datei.',
    },
    'Tipp cd Dokumente/AG-Orga, dann cat Probleme.txt. cd heißt „change directory“, also Ordner wechseln.',
  ],
  hidden: [
    'Im Prolog war das Wort versteckt, aber es war da. Gibt es hier auch etwas, das ls nicht zeigt? Probier help ls.',
    'ls hat eine Option für versteckte Dateien: -a. Versteckte Namen beginnen mit einem Punkt.',
    'Geh mit cd ~ in den Home-Ordner und tipp ls -a. Dann cd .skingen, cat config.txt und cat log.txt: Dort hat sich SkinGen versteckt.',
  ],
  process: [
    'Im Handbuch unter „Prozesse“ steht, was die Spalten bedeuten. Welche Spur aus .skingen passt dazu?',
    'In config.txt steht der Tarnname. Gibt es zwei Prozesse mit dem Namen, vergleich die Spalte Pfad. kill mit einer PID beendet einen Prozess.',
    'Der systemhelper im Pfad ~/.skingen ist der getarnte, PID 3170. kill 3170 beendet ihn. Der andere systemhelper liegt in /system und gehört zum Rechner.',
  ],
  'report-ag': [
    'Was hast du heute gefunden? Schau auf deine Pinnwand.',
    'Drei Funde gehören rein: Prozess, Ordner, Logins. Und was sollte man mit Passwörtern tun, die jemand kennt?',
    'Kreuz an: getarnter Prozess, versteckter Ordner, drei Logins. Empfiehl: Passwörter ändern, SkinGen PRO entfernen lassen, keine „Gratis“-Generatoren. Dann „Senden“.',
  ],
  autostart: [
    'Die Datei ist lang. Gibt es einen Befehl, der nur passende Zeilen zeigt?',
    'grep wort datei zeigt nur die Zeilen mit dem Wort. Welches Wort passt zum Schummel-Programm?',
    'Im Home-Ordner: grep skingen .einstellungen/autostart.txt. Zeile 23 startet den systemhelper bei jedem Hochfahren.',
  ],
} satisfies Record<string, HintSteps>;

/** Chips neben den Hinweisstufen (Stil user). */
export const M2_HINT_CHIPS = {
  'find-file': { 3: ['cd Dokumente/AG-Orga', 'cat Probleme.txt'] },
  hidden: { 2: ['ls -a'], 3: ['cd ~', 'ls -a', 'cd .skingen', 'cat config.txt', 'cat log.txt'] },
  process: { 3: ['kill 3170'] },
  autostart: { 3: ['grep skingen .einstellungen/autostart.txt'] },
} satisfies Record<string, HintChips>;

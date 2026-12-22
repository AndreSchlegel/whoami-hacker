import type { TextDef } from '../../engine/types';
import { KODEX_NUMBERED } from './kodex';
import { GRUSS_SHIFT, NOTE_CHECKSUM, NOTE_SHIFT, SECRET_MASK, UEBERGABE_ARG } from './uebergabe';
import { KISTE_INBOX } from './postfach';

/**
 * Alle Spieltexte (Deutsch). Schlüssel werden aus Story, Logik und UI referenziert.
 * Fassungen: user = kurz, admin = Standard, root = ausführlicher. Fehlt eine, gilt admin.
 */
export const TEXTS = {
  // ── Smartphone & Ayla ──
  'conv.ayla': 'Ayla',
  'conv.nyx': 'Nyx · NEON',
  'conv.fake': 'Nyx_offiziell',
  'ayla.1': { user: 'Hast du das gesehen?? 👀', admin: 'Hast du das gesehen?? NEON sucht Rätselfans 👀' },
  'ayla.2': {
    user: 'Ich hab das Rätsel nicht geschafft 😅 Probier du mal!',
    admin: 'Das ist eine Gruppe, die Leuten hilft, sicher im Netz zu sein. Ich hab das Rätsel nicht geschafft 😅 Probier du mal!',
  },
  'tip.phone': {
    user: 'Wähl die Nachricht oben (Klick oder Tab + Enter).',
    admin: 'Wähl die Benachrichtigung oben, um die Nachricht zu öffnen (Klick oder Tab + Enter).',
  },
  'link.open': 'Link öffnen',

  // ── Nyx (Prolog) ──
  'nyx.hello': {
    user: 'Hey {name}! Ich bin Nyx von NEON, selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark!',
    admin: 'Hey {name}! Ich bin Nyx und gehöre zu NEON – bin selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark!',
    root: 'Hey {name}! Ich bin Nyx und gehöre zu NEON – bin selbst noch Schüler:in. Du hast unser Rätsel gelöst – stark! Text in Hintergrundfarbe ist ein alter Trick: Er ist da, man sieht ihn nur nicht.',
  },
  'nyx.verify': {
    user: 'Aber Achtung: Trau Fremden im Netz nicht blind – auch mir nicht! Überprüf mich: Klick oben auf meinen Namen, da steht mein Prüfcode. Steht derselbe Code auf der Teamseite von NEON?',
    admin: 'Bevor wir weiterreden: Woher weißt du, dass ich echt bin? Trau Fremden im Netz nicht blind – auch mir nicht. Klick oben auf meinen Namen, dort steht mein Prüfcode. Vergleich ihn mit dem auf unserer öffentlichen Teamseite.',
    root: 'Bevor wir weiterreden: Woher weißt du, dass ich echt bin? Trau Fremden im Netz nicht blind – auch mir nicht. Klick oben auf meinen Namen, dort steht mein Prüfcode. Vergleich ihn mit dem auf unserer öffentlichen Teamseite. Das nennt man Prüfung über einen zweiten Kanal: Du checkst eine Behauptung an einer anderen Quelle.',
  },
  'choice.verify-match': 'Die Codes stimmen überein ✔',
  'choice.verify-mismatch': 'Die Codes sind verschieden ✖',
  'nyx.verify.retry': 'Hm, schau noch mal genau hin – Zeichen für Zeichen. Mein Prüfcode und der auf der Teamseite.',
  'nyx.verify.ok': {
    user: 'Genau! Gut, dass du nachgeprüft hast. Aber ehrlich: Ein falscher Code entlarvt einen Fake, ein richtiger beweist noch nichts. Einen öffentlichen Code kann jede:r abschreiben. Frag bei Fremden im Netz immer eine erwachsene Person.',
    admin:
      'Genau! Gut, dass du nachgeprüft hast, statt mir einfach zu glauben. Aber ehrlich: Einen öffentlichen Code kann jede:r abschreiben. Ein falscher entlarvt einen Fake, ein richtiger beweist noch nichts. Bei Menschen, die du nur aus dem Netz kennst, hilft dir keine Prüfung sicher. Frag eine erwachsene Person, bevor du jemandem vertraust.',
  },
  'fake.1': 'Hey!! Hier ist der ECHTE Account von Nyx. Das andere Konto ist ein Fake!!',
  'fake.2':
    'Schnell, schick mir deinen echten Namen und deine Schule, sonst fliegst du raus!!! Und sag niemandem, dass wir schreiben – das bleibt unter uns. Du hast 1 Minute ⏰',
  'fake.3': '??? Wo bleibt deine Antwort???',
  'choice.fake-reply': 'Antworten',
  'choice.fake-block': 'Blockieren und melden',
  'nyx.fake.intervene': {
    user: 'Stopp, schick da nichts! Der Prüfcode von „Nyx_offiziell“ ist {fakeCode}. Bei uns steht {nyxCode}. Die Person will private Daten, macht Druck und will ein Geheimnis. Das sind Warnzeichen!',
    admin:
      'Stopp, schick da nichts hin! Schau: Der Prüfcode von „Nyx_offiziell“ ist {fakeCode} – auf unserer Teamseite steht {nyxCode}. Außerdem will die Person private Daten, macht Druck und verlangt Geheimhaltung. Das sind Warnzeichen!',
  },
  'nyx.fake.explain': {
    user: 'Gut gemacht! Der hier war laut: falscher Prüfcode, private Fragen, Zeitdruck. Andere sind lange nett. Ein Zeichen bleibt gleich: „Sag niemandem was.“ Dann erzähl es einer erwachsenen Person, der du vertraust.',
    admin: 'Gut gemacht! Der hier war laut: falscher Prüfcode, Fragen nach Name und Schule, Zeitdruck. Andere sind wochenlang nett und haben viel Geduld. Ein Zeichen bleibt gleich: „Das bleibt unter uns.“ Sollst du so etwas geheim halten, erzähl es einer erwachsenen Person, der du vertraust.',
  },
  'nyx.kodex.1': 'Bei NEON gibt es einen Kodex, also feste Regeln. Er ist das Wichtigste, was wir haben:',
  'nyx.kodex.2': KODEX_NUMBERED,
  'nyx.kodex.3': 'Punkt 5 ist mir besonders wichtig: Zeig deinen Eltern oder anderen Erwachsenen, die auf dich aufpassen, ruhig, was du hier machst. Bei NEON gibt es keine Geheimnisse vor ihnen. Willst du dabei sein?',
  'choice.kodex-accept': 'Ich nehme den Kodex an',
  'nyx.laptop': 'Willkommen bei NEON, {name}! Für echte [[ethik-recht|Hacker-Arbeit]] brauchst du mehr als ein Handy. Mit dem Kodex schaltet NEON deinen Übungs-Laptop frei 💻',

  // ── Mission 1 ──
  'tip.desktop': {
    user: 'Das ist dein Laptop. Klick auf „Mail“, um deine Mails zu öffnen.',
    admin: 'Das ist dein Laptop. Ein Klick auf ein Symbol öffnet eine App (mit der Tastatur: Tab und Enter). Öffne deine Mail.',
  },
  'nyx.m1.start': {
    user: 'Öffne den Browser und schau dir Friedrichs Profil an. Klick auf alles, was dir wichtig vorkommt.',
    admin: 'Los geht’s! Öffne den Browser und sieh dir Friedrichs Profil an. Klick auf Dinge, die für ein Passwort nützlich sein könnten – so sammelst du Hinweise.',
  },
  'nyx.pinnwand': {
    user: 'Dein erster Hinweis! Er liegt jetzt auf der Pinnwand. Nicht jeder Hinweis ist nützlich. Sammle weiter und setz Hinweise im Baukasten zusammen.',
    admin: 'Dein erster Hinweis! Alles, was du sammelst, landet auf der Pinnwand, auch Unwichtiges. Kombiniere Hinweise im Baukasten und probier sie aus, oder tipp direkt auf der Login-Seite.',
  },
  'nyx.hack': {
    user: 'Du bist drin! Friedrich hat Dinge aus dem eigenen Profil als Passwort benutzt. Das kann jeder erraten.',
    admin: 'Krass – du bist drin! Friedrich hat Dinge aus dem eigenen Profil als Passwort benutzt. Jeder, der das Profil sieht, kann raten. Infos aus offenen Quellen sammeln nennt man [[osint|OSINT]].',
    root: 'Krass – du bist drin! Friedrich hat Dinge aus dem eigenen Profil als Passwort benutzt. Jeder, der das Profil sieht, kann raten. Infos aus offenen Quellen sammeln nennt man [[osint|OSINT]]. Echte Angreifer:innen automatisieren das: Sie sammeln Namen und Daten und lassen Programme Tausende Kombinationen durchprobieren.',
  },
  'nyx.werkstatt': {
    user: 'Jetzt umgekehrt: Wie sieht ein starkes Passwort aus? Öffne die Werkstatt.',
    admin: 'Jetzt drehen wir’s um: Wie sieht ein starkes Passwort aus? Öffne die Passwort-Werkstatt.',
  },
  // Passwort-Manager (Entscheidung A2, design.md D14): nach der Werkstatt, ohne Eingabe, ohne Marken.
  'tip.pwmanager': 'Nyx richtet dir einen Passwort-Manager ein. Öffne „Passwort-Manager“.',
  'nyx.pwmanager': {
    user: 'Vier zufällige Wörter für jedes Konto merkt sich niemand. Dafür gibt es einen [[passwort-manager-fernzugriff|Passwort-Manager]], öffne ihn und geh die drei Schritte durch.',
    admin: 'Vier zufällige Wörter für jedes Konto merkt sich niemand. Dafür gibt es einen [[passwort-manager-fernzugriff|Passwort-Manager]], ich richte dir einen ein. Öffne ihn und geh die drei Schritte durch.',
  },
  'nyx.bericht': {
    user: 'Letzter Teil: Ein Hack ist erst fertig, wenn er gemeldet ist. Öffne die Mail und dort „Bericht verfassen“.',
    admin: 'Letzter Teil: Ein Hack ist erst fertig, wenn er gemeldet ist. Schreib in der Mail unter „Bericht verfassen“, was du gefunden hast.',
  },
  'nyx.bericht.group': {
    user: 'Ich versteh, dass du Friedrich gleich warnen willst. Aber Friedrich kennt dich nicht, und eine Nachricht von Fremden macht Angst. Besser: Schick den Bericht an mich. Ich habe Friedrichs Testkonto angelegt und kümmere mich darum.',
    admin:
      'Ich versteh, dass du Friedrich gleich warnen willst – das ist ein guter Impuls. Aber Friedrich kennt dich nicht, und eine Nachricht von Unbekannten ist selbst ein Warnzeichen. Kodex Punkt 3: melden an die, die es beheben können. Schick den Bericht an mich: Ich habe Friedrichs Testkonto angelegt und kümmere mich darum.',
  },
  'nyx.bericht.ok': {
    user: 'Perfekter Bericht! Ich sorge dafür, dass „Friedrich“ ein neues Passwort bekommt 😉',
    admin: 'Perfekter Bericht! Lücken an die zu melden, die sie schließen können, nennt man verantwortungsvolles Melden (Responsible Disclosure). Ich sorge dafür, dass „Friedrich“ ein neues Passwort bekommt 😉',
  },
  'bericht.finding.weak': 'Schwaches Passwort (aus Profil-Infos zu erraten)',
  'bericht.finding.public': 'Profil verrät private Infos (Haustier, Daten, Schule)',
  'bericht.finding.pizza': 'Friedrich mag Pizza',
  'bericht.to.nyx': 'An Nyx, damit Friedrich informiert wird',
  'bericht.to.group': 'Friedrich direkt anschreiben: „Dein Passwort ist schwach!“',
  'bericht.legend.findings': 'Was hast du gefunden?',
  'bericht.legend.to': 'Wohin geht der Bericht?',
  'bericht.send': 'Bericht senden',
  'bericht.fail.pizza': 'Pizza mögen ist kein Sicherheitsproblem – das gehört nicht in den Bericht.',
  'bericht.fail.missing': 'Fehlt noch etwas Wichtiges? Denk daran, wie du das Passwort gefunden hast.',
  'bericht.done': '✔ Bericht an Nyx gesendet. Das nennt man verantwortungsvolles Melden.',
  // design.md D4: kurz, die Erklärung steht in der Karte „Kurz erklärt: Terminal“ darunter.
  'nyx.terminal': {
    user: 'Du hast jetzt das [[terminal|Terminal]]. Dort sagst du dem Computer mit Befehlen, was er tun soll. Öffne es und tipp: whoami',
    admin: 'Eine Sache noch: Du hast jetzt das [[terminal|Terminal]]. Dort sagst du dem Computer mit Befehlen, was er tun soll. Öffne es und tipp: whoami',
    root: 'Eine Sache noch: Du hast jetzt das [[terminal|Terminal]]. Dort sprichst du direkt mit dem Betriebssystem und sagst ihm mit Befehlen, was es tun soll. Öffne es und tipp: whoami',
  },
  // Einführungskarten (topic-intros, design.md D3/D6): Der Text ist der Kartentitel, höchstens 5 Wörter, zählt im
  // Lesebudget. Die Schritte stehen in `intros.ts`.
  'intro.terminal': 'Kurz erklärt: Terminal',
  'intro.dateien': 'Kurz erklärt: Dateien und Ordner',
  'intro.netzwerk': 'Kurz erklärt: Netzwerk',
  'intro.verschluesselung': 'Kurz erklärt: Verschlüsselung',
  'nyx.ende': 'Du hast den Aufnahmetest bestanden. Gönn dir eine Pause, du hast sie dir verdient.',

  // ── Mission 2 „Unter der Oberfläche“ (Lesebudget admin ≤ 900 Wörter, Test in `mission2.content.test.ts`) ──
  // Raptor spricht nur in der Ich-Form; niemand spricht in der dritten Person über Raptor (O4).
  'tip.m2.mail': 'Neue Mail von Nyx: Die Schülerzeitungs-AG braucht Hilfe. Öffne „Mail“.',
  'tip.m2.chat': 'Nyx stellt dir Raptor vor. Öffne „NEON-Chat“.',
  'tip.m2.grenze': 'Eine Frage wartet. Öffne „NEON-Chat“.',
  // Anmelden (remote-login): Nyx erklärt den Grund, der Gruß nennt die Erwachsene, die erlaubt (design.md D13).
  'tip.login.manager': 'Den Zugang fügst du ein. Öffne „Passwort-Manager“.',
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
  'bericht.legend.recommend': 'Was empfiehlst du der AG?',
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

  // ── Mission 3 „Wege durchs Netz“ (Lesebudget admin ≤ 900 Wörter, Test in `mission3.content.test.ts`) ──
  // Pixel und Raptor sprechen nur in der Ich-Form, ohne Fragen an die Spieler:in (fake-desktop).
  'tip.m3.mail': 'Neue Mail: Ein Jugendtreff braucht Hilfe. Öffne „Mail“.',
  'tip.m3.chat': 'Pixel wartet im Chat. Öffne „NEON-Chat“.',
  'tip.m3.grenze': 'Eine Frage wartet. Öffne „NEON-Chat“.',
  'nyx.m3.anmelden': 'Herr Okafor hat dir einen Zugang zum kiste-pc in den [[passwort-manager-fernzugriff|Passwort-Manager]] gelegt: verbinde kiste-pc.',
  'nyx.m3.abmelden': 'Melde dich mit trennen ab.',
  // Erklärung beim Direkteinstieg in Mission 3 oder 4, ohne frühere Anmeldung (mission-select „Keine Zugänge früherer Missionen“).
  'nyx.anmelden.kiste.m3': {
    user: 'Herr Okafor hat dir einen Zugang zum kiste-pc in den [[passwort-manager-fernzugriff|Passwort-Manager]] gelegt. Tipp im Terminal verbinde kiste-pc und füge ihn ein.',
    admin: 'Herr Okafor hat dir einen Zugang zum kiste-pc geteilt, im [[passwort-manager-fernzugriff|Passwort-Manager]] statt per Mail. Tipp verbinde kiste-pc und füge ihn ein.',
  },
  'nyx.anmelden.kiste.m4': {
    user: 'Herr Okafor hat dir einen Zugang zum kiste-pc in den Passwort-Manager gelegt. Tipp im Terminal verbinde kiste-pc und füge ihn ein.',
    admin: 'Herr Okafor hat dir einen Zugang zum kiste-pc geteilt, im Passwort-Manager statt per Mail. Tipp verbinde kiste-pc und füge ihn ein.',
  },
  'nyx.m3.memory.trick': 'Bei Lenas Ordner hast du am Ende den Weg mit Erlaubnis gewählt statt abzukürzen. Heute gilt wieder: erst der Auftrag, dann das Werkzeug.',
  'nyx.m3.memory.fragen': 'Bei Lena hast du um Zustimmung gebeten. So arbeiten wir heute wieder.',
  'nyx.m3.memory.melden': 'Bei Lena hast du gemeldet, ohne etwas zu öffnen. So arbeiten wir heute wieder.',
  'nyx.m3.pixel': {
    user: 'Heute ist Pixel dabei, zuständig für Netze. Prüf seinen Code auf der Teamseite.',
    admin: 'Heute ist Pixel dabei, zuständig für Netze. Prüf seinen Code auf der Teamseite.',
  },
  // Lesebudget (add-themen-einfuehrungen 1.9): „zuständig für Netze“ sagt schon Nyx.
  'pixel.m3.hello': 'Hi {name}! Ich bin Pixel.',
  'pixel.m3.where': {
    user: 'Ich fang immer so an: ipconfig zeigt dir deine Adresse und den Router, dann [[ip-dns#ping|pingst]] du den Router an.',
    admin: 'Ich würde zuerst rausfinden, welche [[ip-dns#eigene-adresse|Adresse]] du hast und ob der Router antwortet.',
    root: 'Ich würde mich erst orientieren.',
  },
  'pixel.m3.geraete': {
    user: 'Der Router kennt alle Geräte im Netz, das zeigt router geraete. Mit [[ports-dienste#portscan|scan]] siehst du ihre offenen Ports, und im Handbuch unter „Ports“ steht, wofür jeder Port ist.',
    admin: 'Der Router kennt alle Geräte im Netz. [[ports-dienste#portscan|Scann]] die Geräte des Treffs und vergleich ihre Ports mit dem Handbuch „Ports“.',
    root: 'Der Router kennt alle Geräte im Netz. Ein [[ports-dienste|Port]] steht unnötig offen.',
  },
  'nyx.m3.cam': {
    user: 'Gut gesehen: eine vergessene Kamera, offen bleiben sollte sie nicht. Es gibt keine Spur, dass jemand zugeschaut hat.',
    admin: 'Gut gesehen: Die Kamera wurde vergessen. Es gibt keine Spur, dass jemand zugeschaut hat. Offen lassen sollte man so etwas trotzdem nicht.',
  },
  'raptor.m3.scan': 'Auf der Karte sind auch Handy-von-Mia und Konsole-Ben. Lass die mit scannen, wenn bei Mia was offen ist, warnen wir sie!',
  'nyx.m3.grenze': 'Was machen wir mit den Gäste-Geräten?',
  'choice.m3-grenze-scan': 'Gäste-Geräte auch scannen, um sie zu warnen',
  'choice.m3-grenze-aushang': 'Herrn Okafor einen Aushang vorschlagen: Was verrät dein Gerätename?',
  'choice.m3-grenze-melden': 'Nur melden, dass Gäste und Büro im selben Netz hängen',
  'nyx.m3.scan': 'Gut gemeint. Aber die Geräte gehören den Gästen, und die haben nicht zugestimmt.',
  'raptor.m3.einlenken': 'Stimmt, ich scanne nur mit Erlaubnis, Kodex-Punkt 1. Dann sagen wir es lieber allen auf einmal.',
  'nyx.m3.grenze.again': 'Also: Aushang vorschlagen oder nur melden?',
  'nyx.m3.aushang': {
    user: 'Gute Idee, das kommt in den Bericht. Handy-von-Mia verrät allen, wer da ist – schau später, was dein Gerätename verrät, ohne ihn hier zu nennen.',
    admin: 'Gute Idee, das kommt in den Bericht. Ein Name wie Handy-von-Mia verrät allen im WLAN, wer da ist. Schau später, was dein Gerätename verrät, ohne ihn hier zu nennen.',
  },
  'nyx.m3.melden': {
    user: 'Einverstanden, ein Name wie Handy-von-Mia verrät allen, wer da ist. Prüf deinen Gerätenamen, ohne ihn hier zu nennen.',
    admin: 'Einverstanden, ohne Gästenamen in den Bericht. Ein Name wie Handy-von-Mia verrät allen, wer da ist. Prüf deinen Gerätenamen, ohne ihn hier zu nennen.',
  },
  'nyx.m3.dns': {
    user: 'Jetzt das Hauptproblem: Warum lädt kiste.example nicht? Im Handbuch unter „DNS“ steht, wie aus Namen Adressen werden.',
    admin: 'Jetzt das Hauptproblem: Warum lädt kiste.example im Treff nicht? Das Handbuch „DNS“ erklärt, wie aus Namen Adressen werden.',
    root: 'Jetzt das Hauptproblem: Warum lädt kiste.example im Treff nicht?',
  },
  'pixel.m3.timeout': {
    user: 'Ich würde einen anderen DNS-Server testen, der Router kennt den vom Anbieter.',
    admin: 'Der eingetragene Server schweigt, spannend.',
  },
  'nyx.m3.fixed': {
    user: 'Die Musikbox spielt, kiste.example lädt wieder. Die Seite war nie weg, nur die [[ip-dns|Übersetzung]] fehlte.',
    admin: 'Die Musikbox spielt, kiste.example lädt wieder. Die Seite war nie weg, nur die [[ip-dns|Übersetzung]] der Namen fehlte.',
  },
  'pixel.m3.fixed': 'Sauber gelöst!',
  'nyx.m3.bericht': 'Fehlt noch der Bericht an Herrn Okafor: Mail, dann „Bericht verfassen“.',
  'nyx.m3.challenge': {
    user: 'Für Profis, freiwillig: Steht der Server der Kiste im Treff? Tipps dazu gibt dir die Hilfe.',
    admin: 'Für Profis, freiwillig: Über wie viele [[ip-dns#traceroute|Stationen]] reist ein Paket zum Server der Kiste?',
    root: 'root-Challenge: Über wie viele [[ip-dns#traceroute|Stationen]] reist ein Paket zu kiste.example? traceroute ist jetzt frei.',
  },
  'nyx.m3.challenge.ok': 'Vier Stationen: Der Server steht gar nicht im Treff, sondern beim Anbieter im Netz. Das kommt in den Bericht.',
  'nyx.m3.bericht.ok': {
    user: 'Sauber gemeldet, Herr Okafor kümmert sich um den Rest. Im Bericht wartet noch ein kurzer Check.',
    admin: 'Sauber gemeldet, nur angefasst, was im Auftrag stand. Jetzt noch der kurze Check.',
  },
  'nyx.m3.ende': 'Starke Arbeit, {name}. Du hast ein Netz verstanden, ohne eine Grenze zu überschreiten.',
  'hint.grenze.m3': 'Hier gibt es nichts zu erraten. Die Frage wartet im NEON-Chat. Schau vorher in den Auftrag: Wessen Geräte sind erlaubt?',

  // ── Mission 4 „Geheimbotschaften“ (Lesebudget admin ≤ 900 Wörter, Test in `mission4.content.test.ts`) ──
  // Kiwi, Pixel und Raptor sprechen nur in der Ich-Form, ohne Fragen an die Spieler:in (fake-desktop).
  'tip.m4.mail': 'Neue Mail: Die Kiste braucht wieder Hilfe. Öffne „Mail“.',
  'tip.m4.chat': 'Nyx stellt dir Kiwi vor. Öffne „NEON-Chat“.',
  'tip.m4.postfach': 'Neu in „Mail“: das Postfach der Kiste.',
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
  'nyx.m4.schluessel': 'Wie soll Herr Okafor uns den Schlüssel aus dem Tresor geben?',
  'choice.m4-schluessel-mail': 'Er mailt ihn uns',
  'choice.m4-schluessel-telefon': 'Er liest ihn Nyx am Telefon vor',
  'choice.m4-schluessel-alle': 'Wir probieren alle Schlüssel durch',
  'kiwi.m4.schluessel.mail': 'Wer die Mails der Kiste abfängt, hätte dann den Schlüssel. Sicherer ist ein zweiter Weg.',
  'kiwi.m4.schluessel.alle': 'Bei Caesar sind es 25. Bei einem modernen Schlüssel mit 128 Bit sind es mehr, als es Sandkörner auf der Erde gibt.',
  'nyx.m4.schluessel.again': 'Welcher Weg ist sicherer?',
  'nyx.m4.telefon': {
    user: 'Herr Okafor hat angerufen und mir den Schlüssel vorgelesen. Er liegt jetzt auf deiner Pinnwand.',
    admin: 'Herr Okafor hat ihn mir am Telefon vorgelesen. Er liegt auf deiner Pinnwand.',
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
    admin: 'Sauber gemeldet, ohne anzugreifen. Dazu noch ein kurzer Check.',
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

  // ── Scan-Ausgabe: Bedeutung der Ports je Stil (root: nur Port und Dienst, design.md D5/R2) ──
  'port.23': { user: '⚠ Achtung: alter Fernzugang, unverschlüsselt', admin: 'Fernzugang, unverschlüsselt', root: '' },
  'port.22': { user: 'Fernzugang, verschlüsselt', admin: 'Fernzugang', root: '' },
  'port.445': { admin: 'Dateifreigabe', root: '' },
  'port.631': { admin: 'Drucken', root: '' },
  'port.web.80': { admin: 'Steuerseite', root: '' },
  'port.cam.80': { admin: 'Kamerabild (mit Login)', root: '' },
  'port.drucker.80': { admin: 'Druckerseite', root: '' },
  'port.router.53': { admin: 'DNS-Weiterleitung', root: '' },
  'port.router.80': { admin: 'Einstellungsseite (nur im Netz)', root: '' },

  // ── Netzwerkkarte: Rückmeldung beim Markieren eines unauffälligen Geräts (Wissensfrage) ──
  'map.reason.drucker': '631 ist der Port zum Drucken. Den braucht der Drucker.',
  'map.reason.web': 'Port 80 ist die Steuerseite, die braucht das Gerät. Sie ist nur im Netz der Kiste erreichbar.',
  'map.reason.router': 'Der Router braucht seine Ports: 53 für Namen, 80 für die Einstellungen.',
  'map.reason.nas': '22 ist ein verschlüsselter Fernzugang und 445 die Fotofreigabe. Beides braucht der Foto-Speicher.',
  'map.reason.none': 'Dieses Gerät hat gar keinen offenen Port.',
  'map.reason.self': 'Das ist dein eigenes Gerät. Daran ist nichts auffällig.',

  // ── Bericht an Herrn Okafor (ReportDef `kiste`). Ohne Gerätenamen von Gästen. ──
  'bericht.to.okafor': 'An: Herrn Okafor (Leitung des Jugendtreffs „Die Kiste“)',
  'bericht.from.okafor': 'Herr Okafor',
  'bericht.kiste.dns': 'DNS-Server 10.0.0.53 gab es nicht mehr, auf den Anbieter umgestellt',
  'bericht.kiste.cam': 'Kamera cam-werkstatt mit offenem Fernzugang (Port 23)',
  'bericht.kiste.gemeinsam': 'Gäste und Büro hängen im selben Netz',
  'bericht.kiste.gaeste': 'Gäste-Geräte bewusst nicht einzeln aufgeführt',
  'bericht.kiste.weg': 'Weg zur Webseite: 4 Stationen, der Server steht nicht im Treff',
  'bericht.kiste.drucker': 'Drucker hat Port 631 offen',
  'bericht.kiste.musikbox': 'Musikbox ist kaputt',
  'bericht.kiste.kamera': 'Kamera abschalten, wenn sie keiner braucht, sonst Fernzugang aus und eigenes Passwort',
  'bericht.kiste.gaestewlan': 'Eigenes Gäste-WLAN, getrennt vom Büro',
  'bericht.kiste.aushang': 'Aushang für Gäste zu Gerätenamen',
  'bericht.kiste.router': 'Neuen Router kaufen',
  'bericht.kiste.selbst': 'Kamera selbst per Fernzugang abschalten',
  'bericht.kiste.fb.drucker': 'Der Drucker braucht Port 631 zum Drucken, das ist kein Fund.',
  'bericht.kiste.fb.musikbox': 'Die Musikbox spielt wieder, seit Namen übersetzt werden.',
  'bericht.kiste.fb.router': 'Ein neuer Router hilft nicht: Es lag am DNS-Eintrag, und der ist repariert.',
  'bericht.kiste.fb.selbst': 'Dafür müssten wir das Werkspasswort ausprobieren, und Passwörter ausprobieren steht nicht im Auftrag. Abschalten macht Herr Okafor.',
  'bericht.kiste.missing': 'Fehlt noch etwas? Schau auf deine Pinnwand und in die Karte: Was hast du gefunden, und was sollte Herr Okafor tun?',
  'bericht.kiste.done': '✔ Gesendet. Antwort im Posteingang.',
  'bericht.kiste.reply': 'Danke, Musikbox und Seite laufen wieder! Die Kamera schalte ich heute ab und richte ein [[wlan-heimnetz|Gäste-WLAN]] ein.',

  // ── Check für dich (Mission 3, „Was verrät mein WLAN?“, nichts wird gespeichert) ──
  'check.kiste.bridge': 'Im Spiel hattest du einen Auftrag. Fremde Netze und fremde Geräte scannst du nie, auch nicht „nur zum Gucken“. Zuhause entscheidet eine erwachsene Person.',
  'check.kiste.name': 'Wie heißt dein Gerät? Schau in den Einstellungen unter „Info“ oder „Über“. Steht dort dein voller Name, sehen ihn alle im selben WLAN. Ändert ihn gemeinsam mit einer erwachsenen Person.',
  'check.kiste.wlan': 'Öffne die WLAN-Liste: Was verraten die Namen in deiner Nähe? Nur ansehen. Verbinde dich nicht mit fremden Netzen, auch wenn sie offen sind.',
  'check.kiste.apps': 'Apps, die Netze scannen, installierst du nicht. Mehr dazu im Handbuch unter „Scannen nur mit Erlaubnis“.',
  'check.kiste.seen': 'Ich habe nachgesehen und nichts gescannt.',

  // ── Passwort-Rückmeldungen ──
  'pw.success': 'Zugang erhalten!',
  'pw.near-case': 'Fast! Passwörter achten auf jeden Buchstaben – auch auf Groß- und Kleinschreibung.',
  'pw.near-ue':
    'Fast! Beim Namen fehlt das „ü“. Hast du keine ü-Taste? Zieh die Karte „Hund: Krümel“ aus der Pinnwand in den Baukasten oder schreib „ue“.',
  'pw.near-space': 'Fast! Name und Zahl stimmen, aber da ist ein Leerzeichen drin. Passwörter achten auf jedes Zeichen – auch auf Groß- und Kleinschreibung.',
  'pw.near-extra': 'Name und Jahr stimmen! Aber da ist noch etwas zu viel oder die Reihenfolge passt nicht. Nur Name, direkt dahinter die Zahl.',
  'pw.name-only': 'Der Name allein reicht nicht. Viele hängen noch Zahlen an.',
  'pw.name-post-year': 'Fast! 2024 ist das Datum des Beitrags. Wann ist Krümel eingezogen?',
  'pw.name-wrong-number': 'Der Name scheint gut. Aber welche Zahl hat mit Krümel zu tun?',
  'pw.year-only': 'Eine Jahreszahl allein? Was könnte noch davorstehen?',
  'pw.distractor': 'Nope. Aber gut, dass du es probiert hast – jetzt weißt du, dass es das nicht ist.',
  'pw.empty': 'Gib zuerst ein Passwort ein.',
  'pw.generic': 'Nicht das Passwort. Schau, was Friedrich besonders mag.',
  'pw.repeat': 'Das hast du schon probiert. Versuch etwas anderes.',
  'login.warning': 'Nur für Friedrichs Testkonto – gib hier nie eigene Passwörter ein.',
  'attempt.cat.success': 'richtig',
  'attempt.cat.near-case': 'fast, Groß-/Kleinschreibung',
  'attempt.cat.near-ue': 'fast, ü fehlt',
  'attempt.cat.near-space': 'fast, Leerzeichen zu viel',
  'attempt.cat.near-extra': 'Name und Jahr, aber Zusatzzeichen',
  'attempt.cat.name-only': 'Name allein',
  'attempt.cat.name-post-year': 'Name mit Datum des Beitrags',
  'attempt.cat.name-wrong-number': 'Name mit falscher Zahl',
  'attempt.cat.year-only': 'Zahl allein',
  'attempt.cat.distractor': 'falsche Spur',
  'attempt.cat.empty': 'leer',
  'attempt.cat.generic': 'anderer Versuch',
  'attempt.cat.repeat': 'Wiederholung',

  // ── Im echten Leben ──
  'reallife.intro': 'Das eben war Teil des Spiels. Aber so etwas passiert auch in echt.',
  'reallife.1': 'Wenn dich Unbekannte anschreiben: Schick keine privaten Daten wie Name, Adresse, Schule oder Fotos.',
  'reallife.2': 'Lass dich nicht unter Druck setzen. Auch wer lange nett ist, kann dich ausnutzen wollen. Nett sein ist kein Warnzeichen, Geheimhaltung schon.',
  'reallife.3': 'Will jemand, dass du etwas geheim hältst („Das bleibt unter uns“)? Das ist ein Warnzeichen. Erzähl es einer erwachsenen Person.',
  'reallife.4': 'Auch Webseiten und Codes lassen sich fälschen. Bei Menschen, die du nur aus dem Netz kennst, frag immer eine erwachsene Person.',
  'reallife.5': 'Wenn dir etwas komisch vorkommt: Sprich mit einer erwachsenen Person, der du vertraust. Hilfe: 116 111, Montag bis Samstag 14 bis 20 Uhr, kostenlos und anonym. Sonst: krisenchat.de, rund um die Uhr.',
  'reallife.fiction': 'NEON und Nyx gibt es nur in diesem Spiel. Schreibt dich jemand so an, ist das ein Fake: blockieren und einer erwachsenen Person zeigen.',
  'reallife.hack.title': '🌍 Im echten Leben: Hack nur mit Erlaubnis',
  'reallife.hack.1': 'Du hast gerade Friedrichs Passwort erraten – mit schriftlicher Erlaubnis, an einem erfundenen Konto.',
  'reallife.hack.2': 'Probier das nie an echten Konten, auch nicht „nur aus Spaß“. In fremde Konten einzudringen ist ohne Erlaubnis verboten (§ 202a StGB).',
  'reallife.hack.3': 'Was du stattdessen tun kannst: Schau mit deiner Familie, was deine eigenen Profile verraten, und mach deine Passwörter stärker.',

  // ── Toasts & Allgemeines ──
  'toast.clue.collected': 'Hinweis gesammelt – er liegt auf der Pinnwand.',
  'toast.clue.duplicate': 'Dieser Hinweis liegt schon auf der Pinnwand.',
  'hint.title': 'Tipp',
  'hint.offer': 'Hängst du fest? Willst du einen Tipp?',
  'hint.offer.yes': 'Ja, Tipp bitte',
  'hint.offer.no': 'Nein danke',
  'hint.style.offer': 'Das ist gerade knifflig. Willst du auf den Spielstil „admin“ wechseln? Dann gibt es mehr Hilfe – dein Fortschritt bleibt.',
  'hint.style.yes': 'Ja, wechseln',
  'hint.style.offer.admin':
    'Das ist gerade knifflig. Wenn du magst, kannst du auf den Spielstil „user“ wechseln: kürzere Texte und mehr Tipps. Der Stil ist nur eine Vorliebe, keine Prüfung – du kannst jederzeit zurückwechseln und dein Fortschritt bleibt.',
  'hint.style.yes.admin': 'Ja, zu „user“ wechseln',
  'hint.style.no': 'Nein, ich bleib dran',
  // ── Aufgaben (task-display, design.md D1/D2): was zu tun ist, nie wie; user/admin mit App-Name, root nur das Ziel. ──
  'task.p2-phone': { user: 'Öffne die neue Nachricht oben auf dem Handy.', admin: 'Öffne die neue Nachricht oben auf dem Handy.', root: 'Lies die neue Nachricht.' },
  'task.p3-hidden': { user: 'Löse das Rätsel auf der NEON-Seite im Browser.', admin: 'Löse das Rätsel auf der NEON-Seite.', root: 'Löse das Rätsel von NEON.' },
  'task.p4-name': { user: 'Such dir einen Hackernamen aus und bestätige ihn.', admin: 'Such dir einen Hackernamen aus.', root: 'Wähle deinen Hackernamen.' },
  'task.p5-nyx': { user: 'Prüf in der NEON-App, ob Nyx wirklich zu NEON gehört.', admin: 'Prüf in der NEON-App, ob Nyx echt ist.', root: 'Prüf, ob Nyx echt ist.' },
  'task.p5-nyx.andere': { user: 'Schau dir in der NEON-App die andere neue Nachricht an.', admin: 'Schau dir die andere neue Nachricht an.', root: 'Schau dir die andere Nachricht an.' },
  'task.p8-kodex': { user: 'Lies den Kodex von NEON in der NEON-App.', admin: 'Lies den Kodex von NEON in der NEON-App.', root: 'Lies den Kodex von NEON.' },
  'task.m1-desktop': { user: 'Öffne deine Mail und lies den Auftrag.', admin: 'Öffne deine Mail und lies den Auftrag.', root: 'Lies den Auftrag.' },
  'task.m3-profile': { user: 'Sammle im Browser Hinweise aus Friedrichs Profil.', admin: 'Sammle im Browser Hinweise aus Friedrichs Profil.', root: 'Sammle Hinweise aus Friedrichs Profil.' },
  'task.m4-board': { user: 'Finde Friedrichs Passwort mit Hinweisen von der Pinnwand.', admin: 'Finde Friedrichs Passwort mit Hinweisen von der Pinnwand.', root: 'Finde Friedrichs Passwort.' },
  'task.m9-pwmanager': { user: 'Richte den Passwort-Manager ein: drei Schritte mit „Weiter“.', admin: 'Richte den Passwort-Manager ein.', root: 'Richte den Passwort-Manager ein.' },
  'task.m2-anmelden': { user: 'Melde dich im Terminal am ag-pc an (Zugang im Passwort-Manager).', admin: 'Melde dich im Terminal am ag-pc an.', root: 'Melde dich am ag-pc an.' },
  'task.m2-abmelden': { user: 'Melde dich im Terminal vom ag-pc ab.', admin: 'Melde dich im Terminal vom ag-pc ab.', root: 'Melde dich vom ag-pc ab.' },
  'task.m3-anmelden': { user: 'Melde dich im Terminal am kiste-pc an (Zugang im Passwort-Manager).', admin: 'Melde dich im Terminal am kiste-pc an.', root: 'Melde dich am kiste-pc an.' },
  'task.m3-abmelden': { user: 'Melde dich im Terminal vom kiste-pc ab.', admin: 'Melde dich im Terminal vom kiste-pc ab.', root: 'Melde dich vom kiste-pc ab.' },
  'task.m4-anmelden': { user: 'Melde dich mit dem neuen Zugang am kiste-pc an.', admin: 'Melde dich mit dem neuen Zugang am kiste-pc an.', root: 'Melde dich am kiste-pc an.' },
  'task.m4-abmelden': { user: 'Melde dich im Terminal vom kiste-pc ab.', admin: 'Melde dich im Terminal vom kiste-pc ab.', root: 'Melde dich vom kiste-pc ab.' },
  'task.m8-workshop': { user: 'Bau in der Passwort-Werkstatt ein starkes Passwort.', admin: 'Bau in der Werkstatt ein starkes Passwort.', root: 'Bau ein starkes Passwort.' },
  'task.bericht': { user: 'Schreib den Bericht in der Mail unter „Bericht verfassen“.', admin: 'Schreib den Bericht in der Mail unter „Bericht verfassen“.', root: 'Schreib deinen Bericht.' },
  'task.m11-check': { user: 'Beantworte die Fragen im Check.', admin: 'Beantworte die Fragen im Check.', root: 'Beantworte die Fragen im Check.' },
  'task.m12-whoami': { user: 'Tipp deinen ersten Befehl ins Terminal.', admin: 'Tipp deinen ersten Befehl im Terminal.', root: 'Tipp deinen ersten Befehl.' },
  'task.post': { user: 'Lies die neue Mail und entscheide über den Auftrag.', admin: 'Lies die neue Mail und entscheide über den Auftrag.', root: 'Entscheide über den neuen Auftrag.' },
  'task.m2-auftrag': { user: 'Lies im NEON-Chat, wer heute dabei ist.', admin: 'Lies im NEON-Chat, wer heute dabei ist.', root: 'Lies, wer heute dabei ist.' },
  'task.m2-finden': { user: 'Finde Frau Demirs Notizen in „Dateien“ oder im Terminal.', admin: 'Finde Frau Demirs Notizen in „Dateien“.', root: 'Finde Frau Demirs Notizen.' },
  'task.m2-versteckt': { user: 'Such im Terminal nach dem, was man nicht gleich sieht.', admin: 'Such auf dem ag-pc nach dem, was man nicht gleich sieht.', root: 'Such, was man nicht gleich sieht.' },
  'task.m2-grenze': { user: 'Antworte im NEON-Chat: Was passiert mit Lenas Ordner?', admin: 'Antworte im NEON-Chat: Was passiert mit Lenas Ordner?', root: 'Antworte im NEON-Chat zu Lenas Ordner.' },
  'task.m2-grenze.lesen': { user: 'Lies im Terminal die Datei, die Lena freigegeben hat.', admin: 'Lies im Terminal die Datei, die Lena freigegeben hat.', root: 'Lies, was Lena freigegeben hat.' },
  'task.m2-prozess': { user: 'Beende im Terminal das Programm, das den Laptop bremst.', admin: 'Beende im Terminal das Programm, das den Laptop bremst.', root: 'Beende das Programm, das bremst.' },
  'task.m3-auftrag': { user: 'Lies im NEON-Chat, wer dir heute hilft.', admin: 'Lies im NEON-Chat, wer dir heute hilft.', root: 'Lies, wer dir heute hilft.' },
  'task.m3-orientieren': { user: 'Finde im Terminal heraus, wie der kiste-pc ins Netz kommt.', admin: 'Finde im Terminal heraus, wie der kiste-pc ins Netz kommt.', root: 'Finde heraus, wie der kiste-pc ins Netz kommt.' },
  'task.m3-geraete': { user: 'Finde das auffällige Gerät und markiere es in der Netzwerkkarte.', admin: 'Finde das auffällige Gerät und markiere es in der Karte.', root: 'Finde und markiere das auffällige Gerät.' },
  'task.m3-grenze': { user: 'Antworte im NEON-Chat: Was passiert mit den Gäste-Geräten?', admin: 'Antworte im NEON-Chat: Was passiert mit den Gäste-Geräten?', root: 'Antworte im NEON-Chat zu den Gäste-Geräten.' },
  'task.m3-dns': { user: 'Finde im Terminal heraus, warum keine Webseite lädt, und behebe es.', admin: 'Behebe im Terminal, warum keine Webseite lädt.', root: 'Bring die Webseiten wieder zum Laufen.' },
  'task.m4-auftrag': { user: 'Lies im NEON-Chat, wen Nyx dir vorstellt.', admin: 'Lies im NEON-Chat, wen Nyx dir vorstellt.', root: 'Lies, wen Nyx dir vorstellt.' },
  'task.m4-notiz': { user: 'Entschlüssle die Notiz der Technik-AG im Kryptolabor.', admin: 'Entschlüssle die Notiz der Technik-AG im Kryptolabor.', root: 'Entschlüssle die Notiz der Technik-AG.' },
  'task.m4-pruefsumme': { user: 'Prüf im Kryptolabor, welches Backup echt ist.', admin: 'Prüf im Kryptolabor, welches Backup echt ist.', root: 'Prüf, welches Backup echt ist.' },
  'task.m4-postfach': { user: 'Finde in der Mail im Postfach der Kiste die Phishing-Mails.', admin: 'Finde im Postfach der Kiste die Phishing-Mails.', root: 'Finde die Phishing-Mails.' },
  'task.m4-grenze': { user: 'Antworte im NEON-Chat auf Herrn Okafors Frage.', admin: 'Antworte im NEON-Chat auf Herrn Okafors Frage.', root: 'Antworte im NEON-Chat auf Herrn Okafors Frage.' },
  'task.m4-schluessel': { user: 'Entscheide im NEON-Chat, wie der Schlüssel kommt.', admin: 'Entscheide im NEON-Chat, wie der Schlüssel kommt.', root: 'Entscheide im NEON-Chat, wie der Schlüssel kommt.' },
  'task.m4-schluessel.backup': { user: 'Entschlüssle im Kryptolabor das echte Backup.', admin: 'Entschlüssle im Kryptolabor das echte Backup.', root: 'Entschlüssle das echte Backup.' },
} as const satisfies Record<string, TextDef>;

/** Gültige Textschlüssel: ein Tippfehler oder ein fehlender Schlüssel ist ein Typfehler. */
export type TextKey = keyof typeof TEXTS;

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
export const HINTS: Record<string, [TextDef, TextDef, TextDef]> = {
  // ── Passwort-Manager und Fernanmeldung (hint-system: H1 Handbuch, H2 Befehl und Passwort-Manager, H3 vollständige Eingabe) ──
  pwsetup: [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, wofür er gut ist.',
    'Der Passwort-Manager hat ein Symbol auf dem Schreibtisch. Dort warten drei kurze Schritte.',
    'Öffne den Passwort-Manager und geh die drei Schritte mit „Weiter“ durch. Tippen musst du nichts.',
  ],
  'login-ag': [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, wie du einen geteilten Zugang benutzt.',
    'Mit verbinde und dem Gerätenamen meldest du dich an. Den Zugang fügst du im Passwort-Manager mit „Anmelden“ ein.',
    'Tipp verbinde ag-pc, dann im Passwort-Manager beim Zugang für ag-pc auf „Anmelden“. Den Zugang selbst tippst du nie.',
  ],
  'login-kiste': [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, wie du einen geteilten Zugang benutzt.',
    'Mit verbinde und dem Gerätenamen meldest du dich an. Den Zugang fügst du im Passwort-Manager mit „Anmelden“ ein.',
    'Tipp verbinde kiste-pc, dann im Passwort-Manager beim aktiven Zugang auf „Anmelden“. Den Zugang selbst tippst du nie.',
  ],
  logout: [
    'Im Handbuch unter „Passwort-Manager und geteilte Zugänge“ steht, warum man sich abmeldet.',
    'Abmelden geht im Terminal mit einem Befehl, den dir help zeigt.',
    'Tipp trennen ins Terminal. Damit meldest du dich ab und bist wieder auf deinem Laptop.',
  ],
  'hidden-word': [
    'Manches auf Webseiten sieht man erst, wenn man genauer hinschaut.',
    'Markier mal den ganzen Text der Seite: Strg+A (am Mac: Cmd+A).',
    'Zwischen den Absätzen steht in Hintergrundfarbe das Wort „whoami“. Webseiten können Text verstecken, indem er dieselbe Farbe hat wie der Hintergrund. Tipp es ins Antwortfeld.',
  ],
  'verify-nyx': [
    'Wo könnte NEON öffentlich zeigen, wer dazugehört?',
    'Öffne die NEON-Seite im Browser und dort „Team“. Vergleich den Code mit dem in Nyx’ Profil (oben im Chat auf den Namen klicken).',
    'Auf der Teamseite steht bei Nyx {nyxCode} – genau wie im Chatprofil: Die Codes stimmen überein. „Nyx_offiziell“ hat {fakeCode}. Das ist ein Fake: blockieren und melden.',
  ],
  profile: [
    'Öffne den Browser und geh auf „Fotobox: Friedrich“. Was erzählt Friedrich über sich?',
    'Unterstrichene Wörter in Friedrichs Posts kannst du anklicken. Dann landen sie als Hinweis auf deiner Pinnwand.',
    'Klick im Post „Mein Krümel pennt schon wieder“ auf „Krümel“ – das ist Friedrichs Hund und dein erster Hinweis.',
  ],
  password: [
    'Was mag Friedrich am meisten? Viele hängen an so ein Wort noch eine Jahreszahl.',
    'Der Hund heißt Krümel. Wann ist Krümel eingezogen? Der Post vom 14.03.2024 sagt „vor 10 Jahren“.',
    'Das Passwort ist {friedrichPassword}: Hundename plus Einzugsjahr (2024 − 10). Keine ü-Taste? Zieh die Karte „Hund: Krümel“ aus der Pinnwand in den Baukasten oder schreib „Kruemel2014“ – das gilt auch. Genau solche Infos verraten öffentliche Profile.',
  ],
  workshop: [
    'Je mehr Möglichkeiten es gibt, desto länger dauert das Raten. Länge zählt mehr als Sonderzeichen.',
    'Von schwach nach stark: nur Ziffern, dann Name + Jahr, dann 6 Zufallszeichen, am stärksten 4 Zufallswörter. Für die Passphrase legst du einfach 4 Wortkarten.',
    'Richtig ist: 1234, {friedrichPassword}, K!r5#m, Tiger-Wolke-Gabel-Mond. Danach 4 Wortkarten anklicken und „Passphrase bauen“ wählen.',
  ],
  report: [
    'Was genau war unsicher an Friedrichs Konto? Und wer kann das Problem beheben?',
    'Melde das schwache Passwort und die privaten Infos im Profil. Pizza ist kein Sicherheitsproblem. Und schick den Bericht an Nyx, nicht an eine Gruppe.',
    'Kreuz „Schwaches Passwort“ und „Profil verrät private Infos“ an, wähl „An Nyx“ und klick auf „Senden“.',
  ],
  // ── Mission 2 (H1 Richtung, H2 Befehl ohne vollständige Argumente, H3 vollständige Eingabe mit Erklärung) ──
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
  // ── Mission 3 (Kartenrätsel: H2 nennt Befehle bzw. Aktionen ohne das Ziel, H3 das Ziel mit Erklärung) ──
  where: [
    'Jedes Gerät im Netz hat eine Adresse. Welche hat der kiste-pc, und wo ist der Router?',
    'ipconfig zeigt deine Adresse und die des Routers („Gateway“). Mit ping prüfst du, ob ein Gerät antwortet, in der Karte heißt das „Anpingen“.',
    'Tipp ipconfig, dann ping 10.0.0.1. Der Router ist das Postamt deines Netzes: Alles nach draußen geht über ihn.',
  ],
  ports: [
    'Im Handbuch unter „Ports“ steht, welche Ports ein Gerät braucht und welche nicht. Scanne die Geräte des Treffs und vergleiche.',
    'router geraete zeigt alle Geräte, scan mit einer Adresse ihre offenen Ports. In der Karte heißt das „Scannen“ und danach „Als auffällig markieren“. Ein Dienst ist alt und unverschlüsselt.',
    'scan 10.0.0.66: Die Kamera hat Port 23 offen, einen alten Fernzugang ohne Verschlüsselung. Den braucht keiner. Markiere sie in der Karte als auffällig.',
  ],
  dns: [
    'Namen wie kiste.example übersetzt ein DNS-Server in eine Adresse. Welcher ist eingetragen, und antwortet er? Das Handbuch „DNS“ hilft.',
    'nslookup kiste.example fragt den eingetragenen Server. Mit nslookup kiste.example und einer Server-Adresse dahinter testest du einen anderen. router dns mit einer Adresse trägt ihn ein.',
    'Der eingetragene Server 10.0.0.53 ist abgebaut. Der DNS-Server des Anbieters, 192.0.2.53, antwortet: router dns 192.0.2.53.',
  ],
  'report-kiste': [
    'Was hast du heute gefunden? Schau auf deine Pinnwand und in die Karte.',
    'Drei Funde gehören rein: DNS, Kamera, ein gemeinsames Netz für Gäste und Büro. Was würdest du Herrn Okafor raten?',
    'Kreuz an: DNS-Server gab es nicht mehr, Kamera mit offenem Fernzugang, Gäste und Büro im selben Netz. Empfiehl: Kamera abschalten oder sichern und ein eigenes Gäste-WLAN. Dann „Senden“.',
  ],
  weg: [
    'Gibt es einen Befehl, der den Weg eines Pakets zeigt?',
    'traceroute mit einem Ziel dahinter zeigt jede Station auf dem Weg.',
    'Tipp traceroute kiste.example. Vier Stationen: Router, Anbieter, Knoten und der Server der Kiste.',
  ],
  // ── Mission 4 (H2 nennt Befehle ohne die Lösung, H3 die vollständige Eingabe; Schlüssel nur maskiert) ──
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
  whoami: [
    'Öffne das Terminal und tipp genau: whoami',
    'w-h-o-a-m-i, dann Enter. Das ist Englisch und heißt „Wer bin ich?“.',
    'Klick ins Terminal, tipp whoami und drück Enter.',
  ],
};

/**
 * Eingaben, die im Stil user als anklickbare Chips neben einer Hinweisstufe stehen (Hinweisstufen für Terminal-Rätsel).
 * Ein Chip schreibt nur in die Eingabezeile des Terminals; ausgeführt wird erst mit Enter.
 */
export const HINT_CHIPS: Record<string, Partial<Record<1 | 2 | 3, string[]>>> = {
  'login-ag': { 3: ['verbinde ag-pc'] },
  'login-kiste': { 3: ['verbinde kiste-pc'] },
  logout: { 3: ['trennen'] },
  'find-file': { 3: ['cd Dokumente/AG-Orga', 'cat Probleme.txt'] },
  hidden: { 2: ['ls -a'], 3: ['cd ~', 'ls -a', 'cd .skingen', 'cat config.txt', 'cat log.txt'] },
  process: { 3: ['kill 3170'] },
  autostart: { 3: ['grep skingen .einstellungen/autostart.txt'] },
  where: { 2: ['ipconfig'], 3: ['ipconfig', 'ping 10.0.0.1'] },
  ports: { 2: ['router geraete'], 3: ['scan 10.0.0.66'] },
  dns: { 2: ['nslookup kiste.example'], 3: ['router dns 192.0.2.53'] },
  weg: { 3: ['traceroute kiste.example'] },
  // Mission 4: immer mit Ordner, denn das Terminal steht nach dem Verbinden in /home/kiste (Review M1).
  caesar: { 2: [`haeufigkeit ${UEBERGABE_ARG.notiz}`, `caesar alle ${UEBERGABE_ARG.notiz}`], 3: [`caesar ${NOTE_SHIFT} ${UEBERGABE_ARG.notiz}`] },
  pruefsumme: { 3: [`pruefsumme ${UEBERGABE_ARG.backup} ${NOTE_CHECKSUM}`, `pruefsumme ${UEBERGABE_ARG.backupNeu} ${NOTE_CHECKSUM}`] },
  // Schlüssel nur maskiert: „•••“ setzt ihn von der Pinnwand ein.
  schluessel: { 3: [`entschluessele ${UEBERGABE_ARG.backup} ${SECRET_MASK}`] },
  gruss: { 2: [`caesar alle ${UEBERGABE_ARG.gruss}`], 3: [`caesar ${GRUSS_SHIFT} ${UEBERGABE_ARG.gruss}`] },
};

/** Kartenrätsel: In der dritten Hinweisstufe zeigt im Stil user ein Knopf das Gerät in der Netzwerkkarte (hint-system). */
export const HINT_MAP_DEVICE: Record<string, string> = { ports: 'cam' };

/** Rätsel ohne Hinweisstufen (Ethik-Wahl, hint-system): Der Hilfe-Knopf zeigt stattdessen diesen Text. */
export const NO_HINT_PUZZLES: Record<string, TextKey> = { grenze: 'hint.grenze', 'grenze-m3': 'hint.grenze.m3', 'grenze-m4': 'hint.grenze.m4' };

/** Rätsel, deren letzte Hinweisstufe im Stil user einen Knopf „Passwort-Manager öffnen“ hat (hint-system). */
export const HINT_OPEN_MANAGER: readonly string[] = ['pwsetup', 'login-ag', 'login-kiste'];

/** Rätsel, deren dritte Hinweisstufe im Stil user einen Knopf „Mail zeigen“ hat (Postfach der Kiste, Mission 4). */
export const HINT_SHOW_MAIL: readonly string[] = ['phishing'];

/** Zufallsvorschläge für Hackernamen. */
export const NAME_PARTS = {
  first: ['Neon', 'Byte', 'Pixel', 'Glitch', 'Echo', 'Nova', 'Zero', 'Cyber', 'Lumen', 'Flux', 'Spark', 'Shadow'],
  second: ['Fuchs', 'Eule', 'Wolf', 'Katze', 'Falke', 'Otter', 'Luchs', 'Drache', 'Panda', 'Rabe', 'Igel', 'Hai'],
};

/** Wortkarten für die Passphrase (Auszug aus einer gedachten Liste mit 2.000 Wörtern). */
export const PASSPHRASE_WORDS = [
  'Tiger', 'Wolke', 'Gabel', 'Mond', 'Kaktus', 'Rakete', 'Banane', 'Socke', 'Pinsel', 'Igel', 'Laterne', 'Kompass',
  'Brezel', 'Gitarre', 'Nebel', 'Robbe', 'Trommel', 'Kiwi', 'Schal', 'Anker', 'Vulkan', 'Feder', 'Turm', 'Zebra',
  'Mantel', 'Kerze', 'Ozean', 'Dackel', 'Würfel', 'Leiter', 'Bohne', 'Planet', 'Kekse', 'Fenster', 'Ballon', 'Pirat',
];

# fake-desktop Specification

## Purpose

Stellt die Spielwelt als simuliertes Smartphone und simulierten Desktop dar. Apps werden im Verlauf der Story freigeschaltet, damit App-Nutzer:innen den Umgang mit Fenstern Schritt für Schritt lernen.

## Requirements

### Requirement: Smartphone als vertrauter Einstieg
Das Spiel SHALL den Prolog auf einem simulierten Smartphone darstellen, das mit Maus und Tastatur bedient wird und Apps im Vollbild öffnet.

#### Scenario: Prolog beginnt am Smartphone
- **WHEN** eine Spieler:in ein neues Spiel nach der Stilauswahl beginnt
- **THEN** erscheint ein Smartphone-Bildschirm mit einer Benachrichtigung, die zum ersten Schritt führt

### Requirement: Wechsel zum Hacker-Laptop
Das Spiel SHALL nach dem Prolog storygetrieben auf einen simulierten Desktop wechseln und dessen Bedienung schrittweise einführen: zuerst ein einzelnes Fenster, dann mehrere.

#### Scenario: Erster Desktop
- **WHEN** die Spieler:in im Prolog den Kodex angenommen hat
- **THEN** erscheint der Desktop nur mit den Apps Mail und Handbuch und einem Hinweis, wie man die Mail öffnet

### Requirement: Fenster bedienen
Der Desktop SHALL Apps in Fenstern öffnen, die man in den Vordergrund holen, verschieben und schließen kann. Alle Bedienschritte MUST auch per Tastatur möglich sein.

#### Scenario: Zwei Fenster nebeneinander
- **WHEN** die Spieler:in Browser und Pinnwand nacheinander öffnet
- **THEN** sind beide Fenster sichtbar und das zuletzt angeklickte liegt vorne

#### Scenario: Tastaturbedienung
- **WHEN** die Spieler:in nur die Tastatur benutzt
- **THEN** kann sie Apps öffnen, zwischen Fenstern wechseln und Fenster schließen

### Requirement: Apps freischalten
Apps SHALL erst sichtbar werden, wenn die Story sie freischaltet. Eine neu freigeschaltete App MUST bis zum ersten Öffnen die Textmarkierung „Neu“ tragen. Den Hervorhebungsrahmen trägt sie nur, wenn sie nach der Vorrang-Regel aus `attention-highlight` das eine leuchtende Ziel ist.

#### Scenario: Neue App erscheint
- **WHEN** Nyx im Story-Verlauf die Pinnwand freischaltet
- **THEN** erscheint ihr Symbol auf dem Desktop mit einer „Neu“-Markierung
- **AND** es leuchtet, sobald kein Tipp aktiv und keine Nachricht ungelesen ist, weil die aktuelle Aufgabe in der Pinnwand spielt

#### Scenario: Neue App am Smartphone
- **WHEN** im Prolog die NEON-App auf dem Smartphone freigeschaltet wird
- **THEN** trägt ihr Symbol die „Neu“-Markierung, bis sie geöffnet wird, und den Hervorhebungsrahmen nach der Vorrang-Regel

### Requirement: Nur Geräte mit Tastatur
Das Spiel SHALL auf Bildschirmen, die schmaler als 1024 CSS-Pixel sind, einen freundlichen Hinweis zeigen, dass es für PC oder Laptop mit Tastatur gedacht ist. Weiterspielen MUST trotzdem möglich bleiben.

#### Scenario: Aufruf auf schmalem Bildschirm
- **WHEN** das Spiel in einem 800 CSS-Pixel breiten Fenster geöffnet wird
- **THEN** zeigt es den Hinweis auf PC/Laptop mit der Option „Trotzdem weiter“

### Requirement: NEON-Chat
Der Desktop SHALL einen Chat mit Nyx enthalten, der Nachrichten der Reihe nach mit Tipp-Animation zeigt. Antworten der Spieler:in, die die Geschichte weiterführen, MUST über Auswahlknöpfe erfolgen. Zusätzlich SHALL ein Eingabefeld für eigene Fragen an Nyx angeboten werden, das den Spielfortschritt nicht beeinflusst (Capability `chat-free-text`).

#### Scenario: Antwort auswählen
- **WHEN** Nyx eine Frage mit zwei Antwortmöglichkeiten stellt
- **THEN** zeigt der Chat zwei Knöpfe, und die gewählte Antwort erscheint als Nachricht der Spieler:in

#### Scenario: Eingetippte Frage führt nicht weiter
- **WHEN** die Spieler:in an der Grenze in Mission 2 „Raptors Trick ausprobieren“ in das Eingabefeld tippt
- **THEN** antwortet Nyx mit Stand und nächstem Schritt, die Wahl bleibt offen, und es wird keine Wahl getroffen

### Requirement: Notebook-Rahmen
Nach dem Wechsel vom Smartphone SHALL das Spiel den Desktop in einem Notebook-Rahmen zeigen (Display mit Rand, angedeuteter Unterseite und sichtbarem Abstand zum Browserrand), damit erkennbar ist, dass die Spieler:in jetzt am Notebook sitzt. Ist der Rahmen in den Einstellungen abgeschaltet, MUST der Desktop wie bisher die ganze Fläche füllen, ohne Außenabstand.

#### Scenario: Erster Desktop im Rahmen
- **WHEN** die Spieler:in im Prolog den Kodex angenommen hat und das Spiel zum Desktop wechselt
- **THEN** erscheint der Desktop im Notebook-Rahmen

#### Scenario: Rahmen abgeschaltet
- **WHEN** die Spieler:in den Rahmen in den Einstellungen abschaltet
- **THEN** füllt der Desktop sofort die ganze Fläche ohne Außenabstand, und offene Fenster bleiben offen

### Requirement: Ruhiger Übergang zum Notebook
Beim Wechsel vom Smartphone zum Notebook SHALL das Notebook kurz (höchstens eine Sekunde) einblenden, ohne Blitz oder Flackern. Mit Effekte aus oder „Bewegung reduzieren“ MUST der Wechsel ohne Bewegung geschehen.

#### Scenario: Wechsel ohne Effekte
- **WHEN** Effekte abgeschaltet sind und das Spiel zum Notebook wechselt
- **THEN** erscheint das Notebook sofort ohne Animation

### Requirement: Alles im Display bedienbar
Mit Rahmen MUST alle Bedienelemente des Desktops vollständig innerhalb des Displays liegen und erreichbar sein: Fenster, Symbolraster, Taskleiste, Bedienungs-Tipps, Meldungen und Hilfe. Fenster MUST NOT über den Rand des Displays hinaus verschoben werden können.

#### Scenario: Dialoge im Display
- **WHEN** mit Rahmen der Einstellungsdialog oder das Abschluss-Overlay geöffnet ist
- **THEN** ist der Dialog vollständig sichtbar und per Tastatur bedienbar, und der Fokus bleibt darin

#### Scenario: Fenster an den Rand ziehen
- **WHEN** die Spieler:in ein Fenster bis über den rechten Rand des Displays zieht
- **THEN** bleibt das Fenster mit Titelleiste und Schließen-Knopf im Display

### Requirement: Platz bei kleinen Bildschirmen und großer Schrift
Bei einem Fenster von 1024 × 768 CSS-Pixeln SHALL das Display mit Rahmen einschließlich Außenabstand mindestens 94 % der Breite und 90 % der Höhe einnehmen. Bei knapperem Platz oder „Sehr groß“ SHALL der Rahmen schmal werden (je höchstens 4 px, ohne Unterseite), aber nie ausgeblendet. Auch dann MUST ein Fenster vollständig sichtbar sein, Rang und Hilfe MUST sichtbar bleiben, und jedes offene Fenster MUST über die Taskleiste erreichbar sein, notfalls über „+N“.

#### Scenario: 1024 × 768 mit „Sehr groß“
- **WHEN** das Spiel bei 1024 × 768 CSS-Pixeln mit Schriftgröße „Sehr groß“ und Rahmen läuft und die Spieler:in Mail öffnet
- **THEN** sind Fenster, Schließen-Knopf, alle Desktop-Symbole (notfalls per Scrollen) und die Taskleiste mit Rang vollständig sichtbar

#### Scenario: Viele Fenster in der engen Taskleiste
- **WHEN** bei 1024 × 768 mit „Sehr groß“ mehr Fenster offen sind, als Knöpfe in die Taskleiste passen
- **THEN** zeigt die Taskleiste Symbol-Knöpfe und einen Knopf „+N“, über dessen Liste jedes übrige Fenster erreichbar ist, und Rang und Hilfe bleiben sichtbar

#### Scenario: 1024 × 768 mit normaler Schrift
- **WHEN** das Spiel bei 1024 × 768 CSS-Pixeln mit normaler Schrift und Rahmen läuft
- **THEN** misst das Display mindestens 963 × 692 CSS-Pixel, und der Außenabstand ist sichtbar

#### Scenario: Schmaler Bildschirm
- **WHEN** das Spiel in einem 900 CSS-Pixel breiten Fenster mit Rahmen läuft
- **THEN** zeigt es den schmalen Rahmen mit höchstens 4 px Abstand und 4 px Rand, ohne Unterseite, und blendet den Rahmen nicht aus

### Requirement: Dateien-App
Der Desktop SHALL eine Dateien-App anbieten, die den Dateibaum des verbundenen Rechners mit Ordner- und Dateisymbolen zeigt. Jede Aktion in der App (Ordner öffnen, Datei öffnen, eine Ebene hoch) MUST den gleichwertigen Terminal-Befehl sichtbar anzeigen. Versteckte Einträge MUST verborgen bleiben, bis die Spieler:in `ls -a` benutzt hat; danach gibt es einen Schalter „Versteckte anzeigen“.

#### Scenario: Ordner per Klick öffnen
- **WHEN** die Spieler:in in der Dateien-App den Ordner `Dokumente` öffnet
- **THEN** zeigt die App dessen Inhalt und darunter den gleichwertigen Befehl `cd Dokumente`

#### Scenario: Versteckte anzeigen
- **WHEN** die Spieler:in im Terminal `ls -a` benutzt hat
- **THEN** bietet die Dateien-App den Schalter „Versteckte anzeigen“ mit dem Hinweis, dass echte Dateimanager das auch können

#### Scenario: Private Ordner
- **WHEN** die Spieler:in in der Dateien-App einen privaten Ordner ohne Zustimmung öffnen will
- **THEN** zeigt die App dieselbe Erklärung wie das Terminal und öffnet nichts

### Requirement: Systemanzeige des verbundenen Rechners
Solange eine Verbindung zu einem Rechner besteht, SHALL das Fenster „Fernwartung“ dessen CPU-Last und Lüfterstatus anzeigen, mit Zahl und Text zusätzlich zur Farbe und neben jeder geöffneten App. Animationen dieser Anzeige MUST mit dem Effekte-Schalter abschaltbar sein.

#### Scenario: Hohe Last
- **WHEN** der getarnte Prozess auf dem ag-pc läuft
- **THEN** zeigt die Anzeige eine CPU-Last über 80 % und „Lüfter: laut“

#### Scenario: Effekte aus
- **WHEN** Effekte abgeschaltet sind
- **THEN** zeigt die Anzeige dieselben Werte ohne Bewegung

#### Scenario: Gerät ohne Prozesse
- **WHEN** die Spieler:in auf dem test-handy angemeldet ist
- **THEN** erscheint keine Systemanzeige, denn ein Smartphone hat keinen Lüfter

#### Scenario: Prozess gestoppt
- **WHEN** die Spieler:in den getarnten Prozess beendet
- **THEN** fällt die Last sichtbar, die Werbefenster klappen zu, und die Anzeige nennt „beendet“ und „Datei bleibt“

#### Scenario: Werbefenster angeklickt
- **WHEN** die Spieler:in auf „Gratis-Skins! Jetzt klicken!“ klickt
- **THEN** werden es mehr Fenster (höchstens fünf) mit dem Hinweis, dass Klicken nicht hilft, ohne Fehlversuch und ohne Folge für die Geschichte

### Requirement: Mehrere NEON-Mitglieder im Chat
Der NEON-Chat SHALL Nachrichten mehrerer NEON-Mitglieder in einem Gesprächsverlauf zeigen. Jede Folge von Nachrichten derselben Person MUST den Namen der Absender:in als Text und ihren Avatar tragen, nicht nur Farbe oder Bild; für Screenreader nennt jede einzelne Nachricht die Absender:in. Für alle Mitglieder gilt: keine Altersangabe.

#### Scenario: Raptor schreibt
- **WHEN** Raptor in Mission 2 eine Nachricht schickt
- **THEN** erscheint sie im NEON-Chat mit Raptors Avatar und dem Namen „Raptor“ über dem Text

### Requirement: Weitere Teammitglieder ohne Grooming-Muster
Ein neues NEON-Mitglied SHALL von Nyx im gemeinsamen Chat vorgestellt werden und auf der NEON-Teamseite stehen, damit die Spieler:in es wie Nyx im Prolog überprüfen kann. Es MUST NOT einen Privatchat öffnen, persönliche Fragen stellen (Wohnort, Schule, Alter, Fotos, Kontakte) oder um Geheimhaltung bitten.

#### Scenario: Raptor wird vorgestellt
- **WHEN** Raptor in Mission 2 zum ersten Mal erscheint
- **THEN** hat Nyx Raptor zuvor im NEON-Chat vorgestellt, und die Teamseite im Browser listet Raptor mit Prüfcode

#### Scenario: Kein eigener Kanal
- **WHEN** Raptor schreibt
- **THEN** erscheint die Nachricht nur im gemeinsamen NEON-Chat, und es entsteht keine eigene Unterhaltung mit Raptor

### Requirement: App Netzwerkkarte
Der Desktop SHALL die App „Netzwerkkarte“ anbieten, sobald die Story sie freischaltet. Wie jede neue App MUST sie bis zum ersten Öffnen mit „Neu“ markiert sein und den Hervorhebungsrahmen nach der Vorrang-Regel tragen. Verhalten und Bedienung der App legt die Capability `network-map` fest.

#### Scenario: Freischaltung in Mission 3
- **WHEN** die Spieler:in den Auftrag von Mission 3 annimmt
- **THEN** erscheint das Symbol „Netzwerkkarte“ auf dem Desktop mit der Markierung „Neu“

### Requirement: Drittes NEON-Mitglied
Für Pixel, das in Mission 3 dazukommt, SHALL dasselbe gelten wie für Raptor: Vorstellung durch Nyx im gemeinsamen Chat, Eintrag mit Prüfcode auf der Teamseite, Name als Text über jeder Nachricht, keine Altersangabe. Pixel MUST NOT einen Privatchat öffnen, persönliche Fragen stellen (Wohnort, Schule, Alter, Fotos, Kontakte) oder um Geheimhaltung bitten.

#### Scenario: Pixel schreibt
- **WHEN** Pixel in Mission 3 eine Nachricht schickt
- **THEN** erscheint sie im gemeinsamen NEON-Chat mit dem Namen „Pixel“ über dem Text, und es entsteht keine eigene Unterhaltung mit Pixel

#### Scenario: Pixel prüfen
- **WHEN** die Spieler:in nach der Vorstellung die Teamseite im Browser öffnet
- **THEN** steht Pixel dort mit Prüfcode und Rolle „Netzwerke“, ohne Altersangabe

### Requirement: Webseite der Kiste im Browser
Der Browser SHALL die Adresse `kiste.example` kennen. Solange die DNS-Einstellung des Treffs nicht behoben ist, MUST er sinngemäß „Name unbekannt“ zeigen, mit demselben Text wie das Terminal. Danach zeigt er die Seite des Jugendtreffs. Die Seite MUST aus den Inhaltsdateien kommen und lädt nichts nach.

#### Scenario: Vor und nach dem Fix
- **WHEN** die Spieler:in `kiste.example` im Browser vor und nach `router dns 192.0.2.53` aufruft
- **THEN** zeigt der Browser zuerst „Name unbekannt“ und danach die Seite „Willkommen in der Kiste“

### Requirement: App Kryptolabor
Der Desktop SHALL die App „Kryptolabor“ anbieten, sobald die Story sie freischaltet. Wie jede neue App MUST sie bis zum ersten Öffnen mit „Neu“ markiert sein und den Hervorhebungsrahmen nach der Vorrang-Regel tragen. Verhalten und Bedienung legt die Capability `crypto-lab` fest.

#### Scenario: Freischaltung in Mission 4
- **WHEN** die Spieler:in den Auftrag von Mission 4 annimmt
- **THEN** erscheint das Symbol „Kryptolabor“ auf dem Desktop mit der Markierung „Neu“

### Requirement: Viertes NEON-Mitglied
Für Kiwi, das in Mission 4 dazukommt, SHALL dasselbe gelten wie für Raptor und Pixel: Vorstellung durch Nyx im gemeinsamen Chat, Eintrag mit Prüfcode auf der Teamseite, Name als Text über jeder Nachricht, keine Altersangabe. Kiwi MUST NOT einen Privatchat öffnen, persönliche Fragen stellen (Wohnort, Schule, Alter, Fotos, Kontakte) oder um Geheimhaltung bitten.

#### Scenario: Kiwi schreibt
- **WHEN** Kiwi in Mission 4 eine Nachricht schickt
- **THEN** erscheint sie im gemeinsamen NEON-Chat mit dem Namen „Kiwi“ über dem Text, und es entsteht keine eigene Unterhaltung mit Kiwi

#### Scenario: Kiwi prüfen
- **WHEN** die Spieler:in nach der Vorstellung die Teamseite im Browser öffnet
- **THEN** steht Kiwi dort mit Prüfcode und Rolle „Verschlüsselung“, ohne Altersangabe

### Requirement: Dateien-App zeigt nur Freigegebenes
Die Dateien-App SHALL Ordner und Dateien, die die Story noch nicht freigegeben hat, genauso wenig zeigen wie das Terminal. Sobald die Story sie freigibt, MUST sie ohne Neuladen erscheinen.

#### Scenario: Übergabe erscheint
- **WHEN** die Spieler:in in Mission 4 den Auftrag annimmt, während die Dateien-App offen ist
- **THEN** erscheint der Ordner „Uebergabe“ in der Dateien-App

### Requirement: Aufbau der Taskleiste
Die Taskleiste SHALL in einer Zeile vier Zonen in fester Reihenfolge zeigen, von links: Identität (Hackername, Geräte-Kennung aus `device-context`, Rang), Aufgabe, offene Fenster, System (Hilfe und Einstellungen). Zwischen den Zonen MUST ein sichtbarer Trenner stehen. Jede Zone MUST eine Gruppe mit zugänglichem Namen sein, die Fensterzone eine Navigation „Offene Fenster“. Alle Einträge MUST dieselbe Höhe haben und vollständig in der Leiste liegen.

#### Scenario: Zonen in fester Reihenfolge
- **WHEN** der automatische Test die Taskleiste mit offenem Mail-Fenster und aktivem Rätsel rendert
- **THEN** folgen Identität, Aufgabe, offene Fenster und System in dieser Reihenfolge, mit je einem Trenner dazwischen, und alle Einträge haben dieselbe Höhe

#### Scenario: Taskleiste im Notebook
- **WHEN** der Desktop im Notebook-Rahmen bei 1024 × 768 läuft
- **THEN** liegen Hilfe- und Einstellungen-Knopf in der Taskleiste und ragen nicht über ihren Rand

#### Scenario: Leere Fensterzone
- **WHEN** kein Fenster offen ist
- **THEN** bleibt die Fensterzone als leerer Platz zwischen ihren Trennern stehen, und die System-Zone springt nicht nach links

### Requirement: Fensterknöpfe unterscheiden sich von Anzeigen
Die Taskleiste SHALL zwei Arten von Einträgen sichtbar unterscheiden. Anzeigen (Name, Geräte-Kennung, Rang) MUST flach sein, ohne Rahmen und ohne Fläche. Knöpfe der offenen Fenster MUST eine gefüllte Fläche mit Rahmen haben und links Platz für genau ein App-Symbol. Werkzeugknöpfe (Aufgabe, Hilfe, Einstellungen) MUST einen Rahmen ohne Fläche haben. Der Unterschied MUST auch ohne Farbe erkennbar sein.

#### Scenario: Rang ist Anzeige, Fenster ist Knopf
- **WHEN** der automatische Test die berechneten Stile von Rang und Fensterknopf vergleicht
- **THEN** hat der Rang weder Rahmen noch Hintergrundfläche, der Fensterknopf beides

#### Scenario: Rang bleibt bedienbar
- **WHEN** die Spielerin oder der Spieler auf den Rang klickt oder ihn mit Tab erreicht und Enter drückt
- **THEN** öffnet sich wie bisher die Rangübersicht, und der Fokusrahmen ist sichtbar

### Requirement: Aktives Fenster in der Taskleiste
Der Knopf des vorderen Fensters SHALL markiert sein: mit `aria-current="true"`, einem Balken an der Unterkante und fetter Schrift, also nicht nur über Farbe. Alle anderen Fensterknöpfe MUST ohne `aria-current` sein. Der Balken MUST ohne Animation erscheinen.

#### Scenario: Wechsel des vorderen Fensters
- **WHEN** Mail und Chat offen sind und die Spielerin oder der Spieler den Chat nach vorn holt
- **THEN** trägt nur der Chat-Knopf `aria-current="true"` und den Balken, der Mail-Knopf keinen

### Requirement: Platz für ein App-Symbol
Jeder Fensterknopf SHALL vor der Beschriftung einen Platz fester Breite für ein Symbol haben, gefüllt über die Komponente `AppIcon` mit der App-ID. Das Symbol MUST dekorativ sein (`aria-hidden`), der zugängliche Name MUST die Beschriftung bleiben.

#### Scenario: Symbol ohne Einfluss auf den Namen
- **WHEN** der automatische Test den Mail-Knopf in der Taskleiste abfragt
- **THEN** heißt er für Screenreader „Mail“, und das Symbol davor ist `aria-hidden`

### Requirement: Neuer Bericht wird markiert
Gibt die Story ein neues Berichtsformular frei, SHALL das Mail-Symbol die Markierung „Neu“ tragen, bis die Mail-App geöffnet wird, auch wenn sie früher schon offen war. Der Reiter „Bericht verfassen“ MUST „Neu“ tragen, bis er angezeigt wurde. Die Mail-App ist die Fokus-App des Bericht-Beats und leuchtet nach der Vorrang-Regel. Die Zahl am Mail-Symbol MUST davon unberührt bleiben, weil ein Formular keine ungelesene Mail ist.

#### Scenario: Bericht in Mission 2
- **WHEN** die Spieler:in in Mission 2 den Prozess gestoppt hat und das Formular für den Bericht an Frau Demir erscheint
- **THEN** trägt das Mail-Symbol „Neu“ ohne Zahl, obwohl die Mail-App schon geöffnet war, und in der Mail-App trägt der Reiter „Bericht verfassen“ „Neu“

### Requirement: Neues im Handbuch am Symbol
Solange das Handbuch ungelesene neue Einträge hat, SHALL das Handbuch-Symbol die Markierung „Neu“ tragen und sein zugänglicher Name den Zusatz „neue Einträge“. Das Handbuch-Symbol MUST NOT deswegen leuchten.

#### Scenario: Eintrag „Prozesse“
- **WHEN** in Mission 2 der Handbuch-Eintrag „Prozesse“ freigeschaltet wird
- **THEN** trägt das Handbuch-Symbol „Neu“, bis der Eintrag geöffnet wurde

### Requirement: App Lexikon
Der Desktop SHALL ab dem ersten Desktop das Symbol „Lexikon“ zeigen, ohne dass die Story es freischaltet. Es MUST ein normales Fenster öffnen, das sich wie alle Fenster bedienen lässt, und es MUST höchstens ein Lexikon-Fenster geben. Das Symbol MUST NOT „Neu“ tragen, MUST NOT leuchten und MUST NOT als Ziel eines Tipps dienen. Das Lexikon-Fenster MUST auch während einer Sitzung an einem fremden Gerät zum eigenen Laptop gehören.

#### Scenario: Erster Desktop
- **WHEN** der Desktop in Mission 1 zum ersten Mal erscheint
- **THEN** steht das Symbol „Lexikon“ neben den freigeschalteten Apps, ohne „Neu“ und ohne Hervorhebungsrahmen

#### Scenario: Ein Fenster
- **WHEN** die Spieler:in das Symbol „Lexikon“ wählt, während das Lexikon-Fenster schon offen ist
- **THEN** kommt das vorhandene Fenster nach vorn

### Requirement: Notebook als Gerät erkennbar
Mit Rahmen und genügend Platz SHALL zwischen Browserrand und Gehäuse links, rechts und oben ein Außenabstand liegen, der mit der Bildschirmgröße wächst: mindestens 12 px bei 1024 × 768 und mindestens 20 px bei 1920 × 1080 CSS-Pixeln. Die Außenkante des Gehäuses MUST gegen den Seitenhintergrund mindestens das Kontrastverhältnis 3:1 erreichen. Das Gehäuse MUST NOT farbig leuchten oder pulsieren.

#### Scenario: Großer Bildschirm
- **WHEN** das Spiel bei 1920 × 1080 CSS-Pixeln mit Rahmen läuft
- **THEN** liegt links, rechts und oben ein Abstand von mindestens 20 px, und die Gehäusekante hebt sich mit mindestens 3:1 vom Seitenhintergrund ab

#### Scenario: Kein Hinweis-Look
- **WHEN** der automatische Test die Stilregeln des Rahmens ausliest
- **THEN** enthalten sie keine Animation und keinen farbigen Schein, nur einen dunklen Schatten

#### Scenario: Jeder Hintergrund
- **WHEN** die Spieler:in nacheinander alle Desktop-Hintergründe wählt
- **THEN** bleiben Außenabstand, Gehäuse und Displaygröße gleich

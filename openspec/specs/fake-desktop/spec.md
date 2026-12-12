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
Apps SHALL erst sichtbar werden, wenn die Story sie freischaltet. Eine neu freigeschaltete App MUST deutlich markiert werden, bis sie zum ersten Mal geöffnet wird: mit der Textmarkierung „Neu“ und dem Hervorhebungsrahmen nach `attention-highlight`.

#### Scenario: Neue App erscheint
- **WHEN** Nyx im Story-Verlauf die Pinnwand freischaltet
- **THEN** erscheint ihr Symbol auf dem Desktop mit einer „Neu“-Markierung und dem Hervorhebungsrahmen

#### Scenario: Neue App am Smartphone
- **WHEN** im Prolog die NEON-App auf dem Smartphone freigeschaltet wird
- **THEN** trägt ihr Symbol die „Neu“-Markierung und den Hervorhebungsrahmen, bis sie geöffnet wird

### Requirement: Nur Geräte mit Tastatur
Das Spiel SHALL auf Bildschirmen, die schmaler als 1024 CSS-Pixel sind, einen freundlichen Hinweis zeigen, dass es für PC oder Laptop mit Tastatur gedacht ist. Weiterspielen MUST trotzdem möglich bleiben.

#### Scenario: Aufruf auf schmalem Bildschirm
- **WHEN** das Spiel in einem 800 CSS-Pixel breiten Fenster geöffnet wird
- **THEN** zeigt es den Hinweis auf PC/Laptop mit der Option „Trotzdem weiter“

### Requirement: NEON-Chat
Der Desktop SHALL einen Chat mit Nyx enthalten, der Nachrichten der Reihe nach mit Tipp-Animation zeigt. Antworten der Spieler:in MUST über Auswahlknöpfe erfolgen.

#### Scenario: Antwort auswählen
- **WHEN** Nyx eine Frage mit zwei Antwortmöglichkeiten stellt
- **THEN** zeigt der Chat zwei Knöpfe, und die gewählte Antwort erscheint als Nachricht der Spieler:in

### Requirement: Notebook-Rahmen
Nach dem Wechsel vom Smartphone SHALL das Spiel den Desktop in einem Notebook-Rahmen zeigen (Display mit Rand und angedeuteter Unterseite), damit erkennbar ist, dass die Spieler:in jetzt am Notebook sitzt. Ist der Rahmen in den Einstellungen abgeschaltet, MUST der Desktop wie bisher die ganze Fläche füllen.

#### Scenario: Erster Desktop im Rahmen
- **WHEN** die Spieler:in im Prolog den Kodex angenommen hat und das Spiel zum Desktop wechselt
- **THEN** erscheint der Desktop im Notebook-Rahmen

#### Scenario: Rahmen abgeschaltet
- **WHEN** die Spieler:in den Rahmen in den Einstellungen abschaltet
- **THEN** füllt der Desktop sofort die ganze Fläche, und offene Fenster bleiben offen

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
Bei einem Fenster von 1024 × 768 CSS-Pixeln SHALL das Display mit Rahmen mindestens 94 % der Breite und 90 % der Höhe einnehmen. Bei knapperem Platz oder der Schriftgröße „Sehr groß“ SHALL der Rahmen automatisch schmal werden; automatisch ausgeblendet MUST er nie werden. Auch dann MUST ein Fenster vollständig sichtbar sein und die Taskleiste alle Einträge zeigen.

#### Scenario: 1024 × 768 mit „Sehr groß“
- **WHEN** das Spiel bei 1024 × 768 CSS-Pixeln mit Schriftgröße „Sehr groß“ und Rahmen läuft und die Spieler:in Mail öffnet
- **THEN** sind Fenster, Schließen-Knopf, alle Desktop-Symbole (notfalls per Scrollen) und die Taskleiste mit Rang vollständig sichtbar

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
Solange eine Verbindung zu einem Rechner besteht, SHALL der Desktop dessen CPU-Last und Lüfterstatus anzeigen, mit Zahl und Text zusätzlich zur Farbe. Animationen dieser Anzeige MUST mit dem Effekte-Schalter abschaltbar sein.

#### Scenario: Hohe Last
- **WHEN** der getarnte Prozess auf dem ag-pc läuft
- **THEN** zeigt die Anzeige eine CPU-Last über 80 % und „Lüfter: laut“

#### Scenario: Effekte aus
- **WHEN** Effekte abgeschaltet sind
- **THEN** zeigt die Anzeige dieselben Werte ohne Bewegung

### Requirement: Mehrere NEON-Mitglieder im Chat
Der NEON-Chat SHALL Nachrichten mehrerer NEON-Mitglieder in einem Gesprächsverlauf zeigen. Jede Nachricht MUST den Namen der Absender:in als Text tragen, nicht nur Farbe oder Bild. Für alle Mitglieder gilt: keine Altersangabe.

#### Scenario: Raptor schreibt
- **WHEN** Raptor in Mission 2 eine Nachricht schickt
- **THEN** erscheint sie im NEON-Chat mit dem Namen „Raptor“ über dem Text

### Requirement: Weitere Teammitglieder ohne Grooming-Muster
Ein neues NEON-Mitglied SHALL von Nyx im gemeinsamen Chat vorgestellt werden und auf der NEON-Teamseite stehen, damit die Spieler:in es wie Nyx im Prolog überprüfen kann. Es MUST NOT einen Privatchat öffnen, persönliche Fragen stellen (Wohnort, Schule, Alter, Fotos, Kontakte) oder um Geheimhaltung bitten.

#### Scenario: Raptor wird vorgestellt
- **WHEN** Raptor in Mission 2 zum ersten Mal erscheint
- **THEN** hat Nyx Raptor zuvor im NEON-Chat vorgestellt, und die Teamseite im Browser listet Raptor mit Prüfcode

#### Scenario: Kein eigener Kanal
- **WHEN** Raptor schreibt
- **THEN** erscheint die Nachricht nur im gemeinsamen NEON-Chat, und es entsteht keine eigene Unterhaltung mit Raptor

### Requirement: App Netzwerkkarte
Der Desktop SHALL die App „Netzwerkkarte“ anbieten, sobald die Story sie freischaltet. Wie jede neue App MUST sie bis zum ersten Öffnen mit „Neu“ und dem Hervorhebungsrahmen markiert sein. Verhalten und Bedienung der App legt die Capability `network-map` fest.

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
Der Desktop SHALL die App „Kryptolabor“ anbieten, sobald die Story sie freischaltet. Wie jede neue App MUST sie bis zum ersten Öffnen mit „Neu“ und dem Hervorhebungsrahmen markiert sein. Verhalten und Bedienung legt die Capability `crypto-lab` fest.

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

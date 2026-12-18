## ADDED Requirements

### Requirement: Einführung beim ersten Kontakt
Beim ersten Kontakt mit einem neuen Thema SHALL Nyx im NEON-Chat eine Einführungskarte „Kurz erklärt: <Thema>“ zeigen. Es gibt Karten für Terminal (Beat `m12-whoami`), Dateien und Ordner (`m2-auftrag`), Netzwerk (`m3-auftrag`) und Verschlüsselung (`m4-auftrag`). Die Karte MUST an einer gewöhnlichen Chat-Nachricht hängen und MUST NOT den Spielfortschritt, die Bedingungen eines Beats, den Fokus oder den Spielstand ändern.

#### Scenario: Terminal freigeschaltet
- **WHEN** die Spieler:in in Mission 1 den Beat `m12-whoami` erreicht
- **THEN** steht im NEON-Chat nach Nyx' Satz zum Terminal die Karte „Kurz erklärt: Terminal“

#### Scenario: Weiterspielen ohne Karte
- **WHEN** die Spieler:in die Karte nicht öffnet und im Terminal `whoami` tippt
- **THEN** geht die Story wie bisher weiter, und es zählt kein Fehlversuch

#### Scenario: Kein Fokuswechsel
- **WHEN** die Karte im Chat erscheint, während das Terminal-Fenster vorne ist
- **THEN** bleibt der Fokus in der Eingabezeile des Terminals

### Requirement: Kurze Schritte statt Textwand
Eine Einführungskarte SHALL aus 3 bis 4 Schritten bestehen, die mit „Zurück“ und „Weiter“ geblättert werden, mit der Anzeige „Schritt n von m“. Ein Schritt MUST höchstens zwei Sätze haben, im Stil admin höchstens 25 Wörter, im Stil user höchstens 18 Wörter. Alle Schritte einer Karte zusammen MUST im Stil admin höchstens 80 Wörter haben. Texte MUST gendergerecht mit Doppelpunkt formuliert und über die Content-Dateien ausgelagert sein.

#### Scenario: Blättern
- **WHEN** die Spieler:in in der Karte „Kurz erklärt: Terminal“ bei Schritt 1 „Weiter“ wählt
- **THEN** zeigt die Karte Schritt 2 und „Schritt 2 von 4“

#### Scenario: Grenzen eingehalten
- **WHEN** der Inhaltstest alle Karten im Stil admin und user auswertet
- **THEN** hat kein Schritt mehr als zwei Sätze oder mehr als die erlaubten Wörter, und keine Karte mehr als 80 Wörter

### Requirement: Führung nach Spielstil
Im Stil user SHALL die Karte aufgeklappt bei Schritt 1 erscheinen und genannte Befehle als anklickbare Vorschläge zeigen, die nur in die Eingabezeile des Terminals schreiben. In den Stilen admin und root MUST die Karte zugeklappt mit dem Knopf „Kurz erklärt“ erscheinen und keine anklickbaren Befehle zeigen. Im Stil root SHALL jeder Schritt einen zusätzlichen Satz zum Warum enthalten dürfen. Ob eine Karte aufgeklappt ist, MUST NOT gespeichert werden.

#### Scenario: Stil user
- **WHEN** die Spieler:in im Stil user die Terminal-Karte sieht
- **THEN** ist Schritt 1 sichtbar, und ein Klick auf den Vorschlag `whoami` schreibt `whoami` in die Eingabezeile des Terminals, ohne ihn auszuführen

#### Scenario: Stil admin
- **WHEN** die Spieler:in im Stil admin die Terminal-Karte sieht
- **THEN** ist nur der Titel mit dem Knopf „Kurz erklärt“ sichtbar, und nach dem Drücken erscheint Schritt 1 ohne anklickbare Befehle

#### Scenario: Neu laden
- **WHEN** die Spieler:in im Stil admin eine Karte aufklappt und das Spiel neu lädt
- **THEN** ist die Karte wieder zugeklappt

### Requirement: Werkzeuge zum Nachschlagen im Terminal
Die Terminal-Karte SHALL erklären, dass man einen Befehl tippt und mit Enter abschickt, dass `help` alle Befehle zeigt und `help <befehl>` einen Befehl genauer erklärt, dass `man` bzw. `lexikon` mit einem Begriff das Lexikon öffnet, dass Tab angefangene Namen ergänzt und Pfeil hoch den letzten Befehl zurückholt, und dass ein unbekannter Befehl nichts kaputt macht, weil der Computer nur sagt, dass er ihn nicht kennt. Sie MUST dafür nur Befehle verwenden, die in Mission 1 freigeschaltet sind.

#### Scenario: help mit Befehlsnamen
- **WHEN** die Spieler:in die Terminal-Karte durchblättert
- **THEN** nennt ein Schritt `help whoami` als Beispiel dafür, wie man einen Befehl genauer erklärt bekommt

#### Scenario: Nur Befehle aus Mission 1
- **WHEN** der Inhaltstest die Terminal-Karte prüft
- **THEN** kommen darin nur `help`, `whoami`, `clear`, `man` und `lexikon` als Befehle vor

### Requirement: Optionen einführen, ohne das Rätsel zu verraten
Die Karte zu Dateien und Ordnern SHALL erklären, dass Optionen nach dem Befehl mit Leerzeichen, Minus und Buchstabe geschrieben werden und dass `help <befehl>` verrät, welche es gibt. Keine Einführungskarte MUST die Option `-a`, Wörter mit „versteck“, „unsichtbar“, „nicht angezeigt“, einen Dateinamen mit Punkt am Anfang oder `.skingen` nennen. Das Entdecken von `ls -a` SHALL dem Versteck-Rätsel und seinen Hinweisstufen vorbehalten bleiben.

#### Scenario: Optionen erklärt
- **WHEN** die Spieler:in in Mission 2 die Karte „Kurz erklärt: Dateien und Ordner“ durchblättert
- **THEN** erfährt sie, dass Optionen mit Minus geschrieben werden und dass `help` mit dem Befehlsnamen sie auflistet

#### Scenario: Kein Spoiler
- **WHEN** der Inhaltstest alle Karten in allen drei Stilen durchsucht
- **THEN** findet er weder `-a` noch „versteck“, „unsichtbar“ oder „nicht angezeigt“ noch einen Namen, der mit einem Punkt beginnt

### Requirement: Netzwerk-Karte ohne Lösungen
Die Netzwerk-Karte SHALL IP-Adresse, Router, Datenpakete, `ipconfig` und `ping` erklären und sagen, dass nur Geräte im Auftrag angesehen werden und dass es verboten ist, fremde Geräte ohne Erlaubnis zu untersuchen. Sie MUST NOT Adressen, Ports oder Einstellungen aus den Rätseln von Mission 3 nennen und MUST NOT sagen, welches Gerät man anpingen soll. Beispieladressen MUST aus 198.51.100.0/24 oder 203.0.113.0/24 stammen.

#### Scenario: Netzwerk-Karte
- **WHEN** der Inhaltstest die Netzwerk-Karte mit den Weltdaten von Mission 3 vergleicht
- **THEN** kommt keine Adresse des Übungsnetzes und kein `router dns` darin vor

### Requirement: Verschlüsselungs-Karte ohne Lösungen
Die Verschlüsselungs-Karte SHALL Schlüssel und Caesar-Verschiebung erklären und auf Kryptolabor und `caesar` verweisen. Sie MUST NOT eine Verschiebung nennen, die modulo 26 einer Verschiebung aus Mission 4 oder ihrer Umkehrung entspricht, und MUST NOT Texte, Schlüssel oder das Wort „Tresor“ aus Mission 4 nennen.

#### Scenario: Verschlüsselungs-Karte
- **WHEN** der Inhaltstest die Verschlüsselungs-Karte mit den Konstanten der Übergabe vergleicht
- **THEN** kommt keine der Verschiebungen 7, 11, 15 oder 19 vor, und weder der Schlüssel der Übergabe noch „Tresor“

### Requirement: Lesebudget mit Karten
Der Titel einer Karte SHALL höchstens fünf Wörter haben und MUST im Lesebudget der Mission mitzählen. Die Schritte einer Karte MUST NOT im Lesebudget der Mission zählen, weil sie im Stil admin zugeklappt und freiwillig sind. Die Lesebudgets von Mission 1 bis 4 MUST im Stil admin weiterhin höchstens 900 Wörter betragen.

#### Scenario: Budget Mission 2
- **WHEN** der Budget-Test Mission 2 im Stil admin mit der neuen Karte zählt
- **THEN** zählt der Titel „Kurz erklärt: Dateien und Ordner“ mit, und die Summe bleibt höchstens 900 Wörter

### Requirement: Barrierefreie Karte
Die Karte SHALL vollständig per Tastatur bedienbar sein, ihre Knöpfe MUST echte Schaltflächen mit sichtbarem Fokus sein, und ein Schrittwechsel MUST über einen höflichen Live-Bereich angesagt werden. Abbildungen in der Karte MUST statisch sein und den Text nur ergänzen.

#### Scenario: Nur Tastatur
- **WHEN** die Spieler:in mit Tab zum Knopf „Kurz erklärt“ geht, Enter drückt und mit Tab und Enter „Weiter“ wählt
- **THEN** wird Schritt 2 angezeigt und angesagt, und der Fokus bleibt auf „Weiter“

### Requirement: Brücke zum Video
Hat der Handbuch-Eintrag eines Themas ein Erklärvideo und ist er freigeschaltet, SHALL der letzte Schritt der Karte einen Knopf „Video im Handbuch“ mit der Dauer des Videos zeigen. Er MUST das Handbuch beim Eintrag öffnen und den Fokus auf den Abspielen-Knopf setzen, ohne das Video zu starten. Ohne Video MUST der Knopf fehlen.

#### Scenario: Terminal-Video vorhanden
- **WHEN** die Spieler:in im letzten Schritt der Terminal-Karte „Video im Handbuch (1:05)“ wählt
- **THEN** öffnet sich das Handbuch beim Eintrag „Terminal“, der Fokus steht auf „Abspielen“, und nichts bewegt sich

### Requirement: Karten nutzen dieselben Bilder
Vergleiche in Einführungskarten SHALL die Bilder der gemeinsamen Bilderliste verwenden, dieselben wie Videos, Handbuch und Lexikon.

#### Scenario: Netzwerk-Karte
- **WHEN** die Netzwerk-Karte Adresse und Router mit etwas Bekanntem vergleicht
- **THEN** steht das Fachwort IP-Adresse neben dem Bild Hausnummer und das Fachwort Router neben dem Bild Postamt

### Requirement: Verschlüsselung ohne Geheimgruppe
Karten zu Verschlüsselung SHALL Verschlüsselung als Schutz vor Fremden darstellen, die unterwegs mitlesen, mit dem Bild einer Postkarte in Geheimschrift, deren Adresse lesbar und deren Text nur für die Empfänger:in lesbar ist. Den Schlüssel MUST nur Absender:in und Empfänger:in kennen. Karten MUST NOT Verschlüsselung als Geheimnis einer Gruppe darstellen, etwa „unter Freund:innen“, „nur die Eingeweihten“ oder ein Geheimbund.

#### Scenario: Wortwahl geprüft
- **WHEN** der Inhaltstest die Verschlüsselungs-Karte in allen Stilen durchsucht
- **THEN** findet er die Postkarte in Geheimschrift und keinen der Ausdrücke „Freund:innen“, „Eingeweihte“ oder „Geheimbund“

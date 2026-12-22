# app-pruefstand

## Purpose

Die App „Prüfstand“ führt Belege aus einem Auftrag zusammen: Profil, Geldweg, Schalter mit Probelauf und Prüfbogen.

## ADDED Requirements

### Requirement: App mit der Story
Der Prüfstand SHALL erst mit Mission 6 auf dem Desktop erscheinen. Jede Ansicht MUST erst in ihrem Story-Schritt erscheinen und danach lesbar bleiben. Künftige Ansichten MUST NOT als gesperrt angekündigt werden.

#### Scenario: Zu Beginn
- **WHEN** die Spieler:in den Prüfstand im Schritt „Profil“ öffnet
- **THEN** gibt es nur die Ansicht „Profil“

### Requirement: Nur gesammelte Belege
Das Profil SHALL nur Zeilen anbieten, die die Spieler:in in Terminal oder Dateien gesammelt hat. Ohne Belege MUST die Ansicht sagen, wo man sie findet.

#### Scenario: Noch nichts gesammelt
- **WHEN** die Spieler:in die Ansicht „Profil“ ohne gesammelte Zeilen öffnet
- **THEN** steht dort, dass Belege im Mitschnitt auf dem test-handy liegen

### Requirement: Prüfen auf Knopfdruck
Zuordnungen SHALL erst mit „Prüfen“ bewertet werden und bis dahin frei änderbar sein. Ein unvollständiges Prüfen MUST NOT als Fehlversuch zählen. Die Rückmeldung MUST den betroffenen Platz und einen Grund nennen, nicht die Lösung.

#### Scenario: Unvollständig
- **WHEN** die Spieler:in „Prüfen“ wählt, während ein Platz leer ist
- **THEN** nennt das Spiel den leeren Platz, und die Zahl der Fehlversuche bleibt gleich

### Requirement: Probelauf
Der Probelauf SHALL jede Zeile des Mitschnitts nach einer festgelegten Schalterbedingung neu berechnen und zu sechs einzeln benannten Zielen zeigen, welche Ziele erfüllt sind und welche Zeilen noch an Glanzwerbung gehen oder Kontakte enthalten. Eine Zeile „Bildschirm an“ MUST nur zusammen mit der Mitteilung oder Erinnerung erscheinen, die sie auslöst. Er MUST NOT nennen, welcher Schalter falsch steht, und MUST NOT als Fehlversuch zählen.

#### Scenario: Hintergrund aus
- **WHEN** die Spieler:in den Hintergrund ausschaltet und den Probelauf startet
- **THEN** ist das Ziel „Erinnerungen kommen“ nicht erfüllt, und die Fehlversuche bleiben gleich

### Requirement: Schalter nur mit Anmeldung
Der Prüfstand SHALL auf dem eigenen Laptop laufen. Nur die Ansicht „Schalter“ MUST eine Anmeldung am test-handy verlangen.

#### Scenario: Abgemeldet
- **WHEN** die Spieler:in ohne Sitzung die Ansicht „Schalter“ öffnet
- **THEN** steht dort, wie man sich anmeldet, und Profil und Geldweg bleiben lesbar

### Requirement: Keine Eingabe eigener Daten
Der Prüfstand MUST NOT ein freies Textfeld enthalten und SHALL ausschließlich Inhalte des Spiels verarbeiten.

#### Scenario: Prüfbogen füllen
- **WHEN** die Spieler:in den Prüfbogen bearbeitet
- **THEN** wählt sie nur aus vorhandenen Belegkarten

### Requirement: Bedienung mit Tastatur und Screenreader
Alle Zuordnungen und Schalter SHALL ohne Ziehen und vollständig per Tastatur bedienbar sein. Jeder Platz MUST einen zugänglichen Namen mit seinem Inhalt haben, der Geldweg MUST als geordnete Liste lesbar sein, und Farbe darf nie allein Bedeutung tragen. Ergebnisse MUST kurz über eine Live-Region angesagt werden.

#### Scenario: Probelauf mit Screenreader
- **WHEN** ein Probelauf mit fünf erfüllten Zielen und drei abfließenden Zeilen endet
- **THEN** sagt die Live-Region „5 von 6 Zielen erfüllt. 3 Zeilen fließen noch ab.“

#### Scenario: Fokus nach dem Lösen
- **WHEN** die Spieler:in mit „Prüfen“ oder „Probelauf“ eine Ansicht löst und der Knopf verschwindet
- **THEN** liegt der Fokus auf dem Ergebnis

#### Scenario: Schalter per Tastatur
- **WHEN** die Spieler:in den Standort-Schalter fokussiert und die Pfeiltasten drückt
- **THEN** wechselt die Stellung zwischen „immer“, „beim Benutzen“ und „aus“, und die Stellung steht als Text da

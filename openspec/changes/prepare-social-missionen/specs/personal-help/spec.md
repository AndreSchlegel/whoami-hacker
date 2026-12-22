# Spec Delta

## ADDED Requirements

### Requirement: Hilfe für dich dauerhaft erreichbar
Ab dem ersten Schritt von Mission 5 SHALL die Taskleiste den Knopf „Hilfe für dich“ zeigen, in jedem Beat und nach dem Ende der Geschichte. Auf dem Startbildschirm MUST er immer stehen. Er MUST auch bei offenem Overlay und in der Vorwarnung mit höchstens einer Aktion erreichbar sein. Er MUST sich in Symbol und Namen vom Tipp-Knopf „Hilfe“ unterscheiden und darf bei Platzmangel nicht in der Überlauf-Liste verschwinden.

#### Scenario: Neben dem Tipp-Knopf
- **WHEN** in Mission 5 ein Rätsel aktiv ist
- **THEN** zeigt die System-Zone „Hilfe“ und „Hilfe für dich“ als zwei Knöpfe mit verschiedenen Symbolen und zugänglichen Namen

#### Scenario: Nur Tastatur
- **WHEN** die Spieler:in den Knopf mit Tab erreicht und Enter drückt
- **THEN** öffnet sich das Panel mit dem Fokus darin, und Escape schließt es und setzt den Fokus zurück

#### Scenario: Frühere Missionen
- **WHEN** die Spieler:in Mission 2 spielt
- **THEN** gibt es den Knopf in der Taskleiste nicht

#### Scenario: Startbildschirm
- **WHEN** die Spieler:in das Spiel öffnet, mit oder ohne Spielstand
- **THEN** steht „Hilfe für dich“ auf dem Startbildschirm und öffnet dasselbe Panel

### Requirement: Inhalt des Hilfe-Panels
Das Panel SHALL in dieser Reihenfolge nennen: Notruf bei Gefahr, eine Vertrauensperson mit dem Rat, weiterzusuchen, bis jemand hilft, einen Satz zum Anfangen, dann Beratungsangebote mit Kontakt und Erreichbarkeit. Es MUST in allen Stilen denselben Text haben, höchstens 250 Wörter, und das Datum der letzten Prüfung zeigen. Es MUST sagen, dass das Kind keine Schuld hat und auch ohne Eltern dort anrufen oder schreiben kann.

#### Scenario: Angebote mit Zeiten
- **WHEN** die Spieler:in das Panel öffnet
- **THEN** stehen dort 110 und 112, die Nummer gegen Kummer 116 111 mit „Montag bis Samstag 14 bis 20 Uhr“, krisenchat.de rund um die Uhr und das Prüfdatum

#### Scenario: Anonym nur wo belegt
- **WHEN** der automatische Test die Angebote durchsucht
- **THEN** steht „anonym“ nur bei der Nummer gegen Kummer

#### Scenario: Alle Stile gleich
- **WHEN** der automatische Test das Panel in den Stilen user, admin und root rendert
- **THEN** ist der Text dreimal gleich

### Requirement: Rat für schwierige Lagen im Hilfe-Panel
Das Panel SHALL vor den Angeboten sagen, was hilft, wenn die Vertrauensperson selbst Angst macht oder Schweigen verlangt, und was bei Drohungen mit Bildern zu tun ist. Nach den Angeboten MUST stehen, dass eine besetzte Leitung nicht am Kind liegt und wohin es stattdessen schreiben kann.

#### Scenario: Drohung mit Bildern
- **WHEN** ein bedrohtes Kind das Panel öffnet
- **THEN** liest es, dass es nicht schuld ist, nichts zahlen und nichts mehr schicken soll und dass es einen Weg heraus gibt

### Requirement: Hilfe-Telefon Sexueller Missbrauch immer im Panel
Das Panel SHALL das Hilfe-Telefon Sexueller Missbrauch mit 0800 22 55 530 und allen Zeiten zeigen, von Anfang an und unabhängig vom Spielstand. Es MUST nennen, dass es an Feiertagen, am 24. und am 31. Dezember nicht besetzt ist.

#### Scenario: Schon in Mission 5
- **WHEN** die Spieler:in das Panel in Mission 5 oder auf dem Startbildschirm öffnet
- **THEN** stehen dort Nummer, die Zeiten Montag, Mittwoch, Freitag 9 bis 14 Uhr und Dienstag, Donnerstag 15 bis 20 Uhr und die freien Tage

#### Scenario: Inhalt immer gleich
- **WHEN** der automatische Test das Panel in jeder Mission und nach dem Ende der Geschichte rendert
- **THEN** ist der Text überall derselbe

### Requirement: Hilfe hinterlässt keine Spur
Das Öffnen des Panels MUST NOT gespeichert werden, weder im lokalen Speicher noch im Export-Code noch im Terminal-Verlauf. Keine Figur, Mail oder Anzeige SHALL darauf reagieren. Das Panel MUST sagen, dass sich der Browser geöffnete Webseiten trotzdem merkt.

#### Scenario: Vergleich vor und nach dem Öffnen
- **WHEN** der automatische Test das Panel öffnet und schließt
- **THEN** sind lokaler Speicher und Export-Code unverändert

### Requirement: Hilfe drängt sich nicht auf
Das Panel MUST NOT sich von selbst öffnen. Der Knopf MUST NOT leuchten, pulsieren, eine Zahl oder „Neu“ tragen.

#### Scenario: Langes Nichtstun
- **WHEN** die Spieler:in lange nichts tut
- **THEN** bleibt das Panel geschlossen und der Knopf unverändert

### Requirement: Hilfe ohne Netz
Alle Angaben SHALL als Text im Spiel stehen und ohne Internetverbindung lesbar sein. Das Panel MUST NOT Anfragen auslösen oder externe Seiten öffnen.

#### Scenario: Offline
- **WHEN** die Seite geladen ist und die Verbindung abbricht
- **THEN** zeigt das Panel weiterhin alle Nummern, Adressen und Zeiten

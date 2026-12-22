# missions/der-test Specification

## Purpose

Legt Mission 1 „Der Test“ fest. Auf schriftlichen Auftrag knackt die Spieler:in per OSINT das schwache Passwort eines erfundenen Testkontos und lernt, eine starke Passphrase zu bilden. Sie meldet den Fund verantwortungsvoll und tippt ihren ersten Terminal-Befehl.

## Requirements

### Requirement: Schriftliche Erlaubnis
Die Mission SHALL mit einer Mail von Nyx beginnen, die ausdrücklich erlaubt, das Testkonto „Friedrich Sonnberg“ auf dem NEON-Übungsserver zu testen. Sie MUST klarstellen, dass Friedrich eine von Nyx erfundene Person ist. Ohne Annahme des Auftrags startet die Mission nicht.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Auftrags-Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** werden Browser und NEON-Chat auf dem Desktop freigeschaltet

### Requirement: Öffentliches Profil erkunden
Der Browser SHALL Friedrichs Profil auf der Foto-Plattform des Übungsservers zeigen. Es enthält sammelbare lösungsrelevante Hinweise (Haustiername „Krümel“, aus einem Jubiläumspost ableitbares Jahr 2014) und mindestens drei Ablenker.

#### Scenario: Erster gesammelter Hinweis
- **WHEN** die Spieler:in den ersten Hinweis im Profil sammelt
- **THEN** schaltet Nyx die Pinnwand frei und erklärt in höchstens zwei Sätzen, wozu sie dient

### Requirement: Login-Versuche mit Rückmeldung
Die Login-Seite des Übungsservers SHALL Passwort-Versuche annehmen und jeden Fehlversuch nach dem hint-system einordnen. Groß-/Kleinschreibung und ä/ae-Varianten MUST als „fast richtig“ mit passendem Hinweis erkannt werden.

#### Scenario: Fast richtig
- **WHEN** die Spieler:in `krümel2014` eingibt
- **THEN** meldet die Seite, dass das Passwort fast stimmt und auf Groß- und Kleinschreibung geachtet wird

#### Scenario: Ablenker probiert
- **WHEN** die Spieler:in den Namen des Fußballvereins eingibt
- **THEN** meldet das Spiel, dass das nicht das Passwort ist, und zählt einen Fehlversuch

### Requirement: Der Hack gelingt
Bei Eingabe von `Krümel2014` SHALL der Login gelingen, mit einem sichtbaren Hack-Effekt (abschaltbar) und einer Einordnung in höchstens drei Sätzen, warum es so leicht war. Die Handbuch-Einträge „Passwörter“ und „OSINT“ werden freigeschaltet.

#### Scenario: Erfolgreicher Login
- **WHEN** die Spieler:in `Krümel2014` eingibt
- **THEN** zeigt das Spiel den Erfolg und Nyx' Einordnung
- **AND** die Einträge „Passwörter“ und „OSINT“ sind im Handbuch verfügbar

### Requirement: Passwort-Werkstatt
Nach dem Hack SHALL die Spieler:in in einer Werkstatt Beispielpasswörter nach Stärke sortieren und eine Passphrase aus vorgegebenen Zufallswörtern bauen. Die Werkstatt MUST NOT freie Texteingabe für Passwörter anbieten und MUST davor warnen, echte Passwörter irgendwo einzugeben.

#### Scenario: Passphrase bauen
- **WHEN** die Spieler:in vier Wortkarten zu einer Passphrase kombiniert
- **THEN** zeigt die Werkstatt im Vergleich zu `Krümel2014`, wie viel länger ein Computer zum Erraten bräuchte

### Requirement: Verantwortungsvoll melden
Die Mission SHALL mit einem Bericht an Nyx enden. Die Spieler:in wählt, welche Funde sie meldet, und entscheidet, an wen der Fund geht. Eine kodexwidrige Wahl (z. B. Screenshot in einer Gruppe teilen) MUST zu einer erklärenden Reaktion von Nyx führen und darf die Mission nicht beenden.

#### Scenario: Kodexwidrige Wahl
- **WHEN** die Spieler:in wählt, den Login-Screenshot in einer Gruppe zu posten
- **THEN** erinnert Nyx an den Kodex, erklärt die Folgen für Friedrich und lässt die Spieler:in neu wählen; die Wahl zählt nicht als Fehlversuch und bleibt im Spielstand vermerkt

#### Scenario: Gute Meldung
- **WHEN** die Spieler:in schwaches Passwort und zu viele private Infos im Profil an Nyx meldet
- **THEN** bestätigt Nyx den Bericht als Responsible Disclosure

### Requirement: Transfer ins eigene Leben
Die Mission SHALL einen freiwilligen „Check für dich“ anbieten: eine Checkliste zu eigenen Passwörtern und Profilen, die die Spieler:in nur für sich beantwortet. Antworten MUST NOT gespeichert werden.

#### Scenario: Check überspringen
- **WHEN** die Spieler:in den Check überspringt
- **THEN** geht die Mission ohne Nachteil weiter

### Requirement: Erstes whoami
Zum Abschluss SHALL Nyx das Terminal freischalten und dazu auffordern, `whoami` einzugeben. Danach steigt die Spieler:in zu Spark auf und erhält den Export-Code.

#### Scenario: Missionsabschluss
- **WHEN** die Spieler:in im Terminal `whoami` eingibt
- **THEN** zeigt das Terminal ihren Hackernamen und „Willkommen bei NEON.“
- **AND** sie steigt zum Rang Spark auf und das Spiel zeigt den Export-Code

### Requirement: root-Challenge
Die Mission SHALL eine optionale root-Challenge enthalten: Die Spieler:in schätzt ab, wie viele Versuche eine 4-stellige PIN, `Krümel2014` und eine Vier-Wort-Passphrase im Vergleich brauchen. Sie MUST in allen Spielstilen verfügbar sein und im Stil root hervorgehoben werden.

#### Scenario: Challenge übersprungen
- **WHEN** die Spieler:in die root-Challenge nicht öffnet
- **THEN** kann sie die Mission trotzdem vollständig abschließen

### Requirement: Passwort-Manager einrichten
Nach der Passwort-Werkstatt und vor dem Bericht SHALL ein eigener Beat den Passwort-Manager einführen. Nyx MUST in höchstens drei Sätzen sagen, dass sich starke Passwörter niemand merken kann und ein Passwort-Manager das übernimmt. Der Beat endet, wenn die Einrichtung abgeschlossen ist. Er schaltet den Handbuch-Eintrag „Passwort-Manager und geteilte Zugänge“ frei.

#### Scenario: Einrichtung abgeschlossen
- **WHEN** die Spieler:in nach der Werkstatt den Passwort-Manager öffnet und alle Schritte der Einrichtung bestätigt
- **THEN** zeigt der Passwort-Manager „Noch keine Zugänge“, der Handbuch-Eintrag ist freigeschaltet, und Nyx leitet zum Bericht über

#### Scenario: Werkstatt noch offen
- **WHEN** die Spieler:in in der Werkstatt erst sortiert, aber noch keine Passphrase gebaut hat
- **THEN** gibt es weder Passwort-Manager noch Handbuch-Eintrag, und eine Einrichtung ist nicht möglich

### Requirement: Check verweist auf den Passwort-Manager
Der Tipp im „Check für dich“ von Mission 1 SHALL auf den gerade eingerichteten Passwort-Manager zurückgreifen und dazu einladen, zuhause einen mit einer erwachsenen Person einzurichten. Er MUST NOT einen echten Produktnamen nennen.

#### Scenario: Tipp bei einem Ja
- **WHEN** die Spieler:in im Check eine Frage mit Ja beantwortet
- **THEN** rät der Tipp zu einer Passphrase und dazu, wie auf dem NEON-Laptop einen Passwort-Manager zu nutzen, gemeinsam mit einer erwachsenen Person eingerichtet

### Requirement: Begrenzte Lesemenge
Der Pflicht-Lesetext von Mission 1 im Stil admin MUST höchstens 900 Wörter umfassen. Gezählt werden nur Texte von Mission 1: Mail, Chat, Hack-Overlay, Werkstatt, Einrichtung des Passwort-Managers, Bericht, „Im echten Leben“, Check und Abschluss-Overlay. Jede Nachricht von Nyx MUST in admin höchstens drei Sätze haben, in user höchstens zwei.

#### Scenario: Prüfung der Textmenge
- **WHEN** der automatische Test die Pflichttexte von Mission 1 im Stil admin zählt
- **THEN** liegt die Summe bei höchstens 900 Wörtern, und Texte späterer Missionen sind nicht mitgezählt

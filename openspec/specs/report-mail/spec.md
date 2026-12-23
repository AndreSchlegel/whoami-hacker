# report-mail Specification

## Purpose

Aufträge kommen per Mail, deshalb wird auch jeder Bericht in der Mail-App verfasst und geht als Mail hinaus: Er liegt im Ordner „Gesendet“, und die Antwort der Auftraggeber:in kommt in den Posteingang. Eine eigene App „Bericht“ gibt es nicht mehr. So liegen Auftrag, Bericht und Antwort an einem Ort.

## Requirements

### Requirement: Bericht verfassen in der Mail-App
Die Mail-App SHALL einen Reiter „Bericht verfassen“ anbieten, sobald die Story ein Berichtsformular freigibt, und ihn bis zum Ende der Mission behalten. Er zeigt das Formular mit Mail-Kopf (An, Betreff), die Abschnitte zum Ankreuzen und den Knopf „Bericht senden“, nach dem Senden die Bestätigung und den „Check für dich“. Eine Antwort auf einen unpassenden Bericht SHALL direkt beim Knopf „Bericht senden“ stehen und ohne Scrollen sichtbar sein. Ohne freigegebenes Formular MUST der Reiter fehlen. Eine eigene App „Bericht“ MUST es nicht geben, weder als Symbol auf dem Desktop noch als Fensterknopf in der Taskleiste.

#### Scenario: Bericht in Mission 2
- **WHEN** die Spieler:in in Mission 2 den Prozess gestoppt hat und das Formular für Frau Demir freigegeben ist
- **THEN** hat die Mail-App die Reiter Posteingang, Gesendet und „Bericht verfassen“, und dort steht „An: Frau Demir“ mit den Abschnitten des Berichts

#### Scenario: Vor dem ersten Bericht
- **WHEN** die Spieler:in in Mission 1 die Mail-App vor dem Beat `m10-report` öffnet
- **THEN** gibt es keinen Reiter „Bericht verfassen“, und auf dem Desktop steht kein Symbol „Bericht“

#### Scenario: Erstes Öffnen nach der Freigabe
- **WHEN** ein neues Formular freigegeben ist und die Spieler:in die Mail-App zum ersten Mal danach öffnet
- **THEN** zeigt sie gleich den Reiter „Bericht verfassen“, und danach merkt sie sich den zuletzt gewählten Reiter wie bisher

### Requirement: Ordner „Gesendet“
Die Mail-App SHALL neben dem eigenen Posteingang einen Reiter „Gesendet“ anbieten, per Tastatur erreichbar wie die übrigen Reiter. Er zeigt die abgeschickten Berichte des laufenden Spielstands mit Empfänger:in, Betreff und Inhalt, die neueste zuerst. Ohne gesendete Berichte zeigt er einen kurzen Leertext.

#### Scenario: Nach Mission 2
- **WHEN** die Spieler:in in Mission 3 die Mail-App öffnet und „Gesendet“ wählt
- **THEN** stehen dort der Bericht an Nyx aus Mission 1 und der Bericht an Frau Demir aus Mission 2

### Requirement: Bericht wird zur gesendeten Mail
Beim Abschicken eines Berichts SHALL im Ordner „Gesendet“ eine Mail an die Auftraggeber:in entstehen, in Mission 1 an Nyx. Ihr Text MUST aus festen Bausteinen der Inhaltsdateien bestehen: Anrede, je Abschnitt die Überschrift und die Beschriftungen der angekreuzten Punkte, Gruß mit Hackername. Es MUST kein Freitext entstehen.

#### Scenario: Bericht an Frau Demir
- **WHEN** die Spieler:in den Bericht in Mission 2 mit den Pflichtfunden und „Passwörter ändern“ abschickt
- **THEN** zeigt „Gesendet“ eine Mail an Frau Demir mit genau diesen Funden und dieser Empfehlung

#### Scenario: Vorbelegten Punkt abgewählt
- **WHEN** die Spieler:in einen vorbelegten Punkt (etwa die Kopie aus Lenas Ordner) vor dem Abschicken abwählt
- **THEN** fehlt dieser Punkt auch in der gesendeten Mail

### Requirement: Antwort kommt als Mail
Die Antwort der Auftraggeber:in auf einen Bericht SHALL als Mail in den eigenen Posteingang kommen, mit dem bisherigen Antworttext als Inhalt. Im Reiter „Bericht verfassen“ MUST sie nicht als Sprechblase stehen, dort bleibt nur die Bestätigung des Sendens. In Mission 1 antwortet Nyx wie bisher im Chat.

#### Scenario: Antwort von Herrn Okafor
- **WHEN** die Spieler:in den Bericht in Mission 3 abschickt
- **THEN** kommt eine Mail von Herrn Okafor mit dem bisherigen Antworttext in den Posteingang, und das Mail-Symbol zeigt „1“

### Requirement: Gesendet ohne Hinweisreize
Mails im Ordner „Gesendet“ MUST NOT als ungelesen zählen, die Markierung „Neu“ tragen oder leuchten. Zahl und Hervorhebung am Mail-Symbol gelten nur für den Posteingang.

#### Scenario: Bericht abgeschickt
- **WHEN** die Spieler:in einen Bericht abschickt und die Antwort noch nicht da ist
- **THEN** zeigt das Mail-Symbol keine Zahl wegen der gesendeten Mail

### Requirement: Nur IDs gespeichert
Der Spielstand SHALL je gesendetem Bericht nur die Bericht-ID und die IDs der angekreuzten Punkte speichern, keine Texte. Unbekannte IDs MUST beim Laden verworfen werden. Der Export-Code MUST diese IDs enthalten.

#### Scenario: Export und Import
- **WHEN** die Spieler:in nach Mission 2 einen Export-Code erzeugt und in einem frischen Browser lädt
- **THEN** zeigt „Gesendet“ denselben Bericht mit denselben Punkten

### Requirement: Direkteinstieg ohne frühere Berichte
Beim Direkteinstieg über „Mission wählen“ MUST „Gesendet“ leer beginnen. Berichte und Antwort-Mails früherer Missionen MUST NOT erscheinen, auch wenn der Startzustand frühere Berichte als abgeschickt führt.

#### Scenario: Direkteinstieg in Mission 4
- **WHEN** die Spieler:in über „Mission wählen“ Mission 4 startet und „Gesendet“ öffnet
- **THEN** ist der Ordner leer, und im Posteingang steht keine Antwort auf frühere Berichte

### Requirement: Kein zusätzlicher Lesestoff
Antwort-Mails MUST den bisherigen Antworttext unverändert übernehmen und dürfen nur eine Betreffzeile von höchstens sechs Wörtern ergänzen. Die gesendete Mail wiederholt nur die angekreuzten Beschriftungen und zählt nicht zum Pflicht-Lesetext. Das Lesebudget jeder Mission MUST eingehalten bleiben.

#### Scenario: Lesebudget
- **WHEN** der automatische Test die Pflichttexte von Mission 2 bis 4 im Stil admin zählt
- **THEN** liegt jede Mission weiter bei höchstens 900 Wörtern, Betreffzeilen der Antworten eingerechnet

### Requirement: Erlaubnis als Karte
Enthält die Erlaubnis einer Auftrags-Mail die Zeile „Nicht erlaubt:“, SHALL die Mail-App sie als Karte mit zwei getrennten Feldern zeigen, jedes mit Symbol und Überschrift, nie nur durch Farbe unterschieden. Der Wortlaut MUST dem Text der Mail entsprechen; nur eine fehlende Überschrift „Erlaubt“ MAY ergänzt werden. In einem schmalen Fenster MUST „Nicht erlaubt“ unter „Erlaubt“ stehen. Die Mail zu Mission 7 und Texte ohne „Nicht erlaubt:“ MUST als unveränderter Textblock erscheinen.

#### Scenario: Auftrag der Kiste
- **WHEN** die Spieler:in die Mail mit dem Auftrag von Herrn Okafor öffnet
- **THEN** stehen „Erlaubt“ und „Nicht erlaubt“ in zwei Feldern, darunter, wann die Freigabe endet

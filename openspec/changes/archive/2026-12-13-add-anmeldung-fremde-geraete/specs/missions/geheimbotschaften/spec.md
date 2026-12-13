# Spec Delta

## MODIFIED Requirements

### Requirement: Auftrag mit Scope
Die Mission SHALL mit einer Mail beginnen, in der Nyx die Anfrage von Herrn Okafor weiterleitet. Die Mail MUST einen Erlaubnis-Block enthalten. Erlaubt: Ordner „Uebergabe“ öffnen, Notiz entschlüsseln, Prüfsummen prüfen, Postfach der Kiste lesen und markieren, Backup mit dem Schlüssel aus dem Tresor entschlüsseln. Nicht erlaubt: Links oder Anhänge öffnen, Passwörter eingeben, ausprobieren oder knacken, gegen fremde Seiten vorgehen, Mails beantworten oder löschen.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** liegt im Passwort-Manager ein neuer, aktiver Zugang für den kiste-pc, und das Kryptolabor ist freigeschaltet

#### Scenario: Nach der Anmeldung
- **WHEN** die Spieler:in sich danach am kiste-pc anmeldet
- **THEN** ist der Ordner „Uebergabe“ sichtbar, und die Arbeit an der Notiz beginnt

#### Scenario: Erlaubnis jederzeit nachlesen
- **WHEN** die Spieler:in während der Mission die Auftrags-Mail erneut öffnet
- **THEN** ist der Erlaubnis-Block unverändert lesbar

### Requirement: Weiterarbeiten im reparierten Netz
Wer aus Mission 3 kommt, SHALL in Mission 4 mit demselben Zustand auf dem kiste-pc weiterarbeiten: Die erneute Anmeldung MUST Netzwerkzustand und reparierte DNS-Einstellung unverändert lassen. Der Pfad beginnt nach der Anmeldung im Home-Ordner.

#### Scenario: Webseite bleibt erreichbar
- **WHEN** die Spieler:in nach Mission 3 den Auftrag von Mission 4 annimmt, sich am kiste-pc anmeldet und `kiste.example` im Browser aufruft
- **THEN** zeigt der Browser weiterhin die Seite der Kiste

### Requirement: Begrenzte Lesemenge
Der Pflicht-Lesetext im Stil admin MUST höchstens 900 Wörter umfassen, gezählt über Mails, Chat, Ausgaben auf dem Lösungsweg, Handbuch „Phishing erkennen“, Postfach, Bericht, Check und Overlay. Jede Nachricht von Nyx, Kiwi, Pixel oder Raptor MUST in admin höchstens drei Sätze haben, in user höchstens zwei. Jede Mail im Postfach MUST höchstens 25 Wörter haben.

#### Scenario: Prüfung der Textmenge
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** liegt die Summe bei höchstens 900 Wörtern

## ADDED Requirements

### Requirement: Zugang im Erlaubnis-Block
Der Erlaubnis-Block der Auftrags-Mail SHALL zusätzlich erlauben, sich mit dem neuen geteilten Zugang am kiste-pc anzumelden, und MUST sagen, dass die Freigabe mit dem Auftrag endet.

#### Scenario: Erlaubnis lesen
- **WHEN** die Spieler:in die Auftrags-Mail öffnet
- **THEN** nennt der Erlaubnis-Block die Anmeldung am kiste-pc mit dem geteilten Zugang und ihr Ende mit dem Auftrag

### Requirement: Bekannte Anmelde-Texte im Lesebudget
Die aus Mission 2 bekannten Anmelde- und Abmeldezeilen, der Gruß des kiste-pc und der Eintrag im Passwort-Manager SHALL nicht zum Lesebudget zählen, wenn sie dem Muster aus Mission 2 folgen und zusammen höchstens 60 Wörter haben. Neue Sätze dieser Mission zum Anmelden MUST mitgezählt werden.

#### Scenario: Prüfung der Anmelde-Texte
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** haben die nicht gezählten Anmelde-Texte zusammen höchstens 60 Wörter, und Nyx' Satz zum Zugang und der Satz im Erlaubnis-Block sind in der Summe enthalten

### Requirement: Anmelden mit dem neuen Zugang
Nach dem Annehmen SHALL ein eigener Beat auf die Anmeldung am kiste-pc mit dem Zugang aus Mission 4 warten, bevor Kiwis Notiz-Rätsel beginnt. Eine Anmeldung aus Mission 3 MUST NOT diesen Schritt erledigen. Beim Direkteinstieg MUST Nyx die Anmeldung mit dem geteilten Zugang in höchstens drei Sätzen erklären wie in Mission 2.

#### Scenario: Notiz erst nach der Anmeldung
- **WHEN** die Spieler:in den Auftrag angenommen, sich aber noch nicht angemeldet hat
- **THEN** ist der Ordner „Uebergabe“ nicht erreichbar, und Kiwi hat die Notiz noch nicht erwähnt

### Requirement: Abmelden am Ende
Nach Bericht und Check SHALL ein eigener Schritt auf das Abmelden vom kiste-pc warten, bevor das Abschluss-Overlay mit Rang Neon erscheint. Danach MUST Herr Okafor die Freigabe im Passwort-Manager beenden. Ist die Spieler:in bei Beginn des Schritts schon abgemeldet, gilt er sofort als erledigt.

#### Scenario: Abmelden vor Neon
- **WHEN** die Spieler:in nach dem Check `trennen` eingibt
- **THEN** erscheint das Abschluss-Overlay mit Rang Neon, und der Zugang aus Mission 4 zeigt „Freigabe beendet von Herrn Okafor“

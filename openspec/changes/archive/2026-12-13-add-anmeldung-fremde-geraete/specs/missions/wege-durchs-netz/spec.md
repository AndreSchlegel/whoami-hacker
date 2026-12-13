# Spec Delta

## MODIFIED Requirements

### Requirement: Auftrag mit Scope
Die Mission SHALL mit einer Mail beginnen, in der Nyx die Anfrage des erwachsenen Treff-Leiters Herrn Okafor weiterleitet. Die Mail MUST einen Erlaubnis-Block enthalten. Erlaubt: das Netz vom kiste-pc aus ansehen, Geräte des Treffs anpingen und scannen, Router-Einstellungen ansehen und die DNS-Einstellung korrigieren. Nicht erlaubt: Geräte von Gästen anpingen, scannen oder öffnen, andere Router-Einstellungen ändern, Passwörter ausprobieren. Ohne Annahme startet die Mission nicht.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** liegt im Passwort-Manager ein aktiver Zugang für den kiste-pc, und die Netzwerkkarte wird freigeschaltet

#### Scenario: Erlaubnis jederzeit nachlesen
- **WHEN** die Spieler:in während der Mission die Auftrags-Mail erneut öffnet
- **THEN** ist der Erlaubnis-Block unverändert lesbar

### Requirement: Begrenzte Lesemenge
Der Pflicht-Lesetext im Stil admin MUST höchstens 900 Wörter umfassen. Dazu zählen Mails, Chat, Terminal-Ausgaben auf dem Lösungsweg, Handbuch „Ports“, Bericht, Check und Abschluss-Overlay. Jede Nachricht von Nyx, Pixel oder Raptor MUST in admin höchstens drei Sätze haben, in user höchstens zwei.

#### Scenario: Prüfung der Textmenge
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** liegt die Summe bei höchstens 900 Wörtern

## ADDED Requirements

### Requirement: Zugang im Erlaubnis-Block
Der Erlaubnis-Block der Auftrags-Mail SHALL zusätzlich erlauben, sich mit dem geteilten Zugang am kiste-pc anzumelden, und MUST sagen, dass die Freigabe mit dem Auftrag endet.

#### Scenario: Erlaubnis lesen
- **WHEN** die Spieler:in die Auftrags-Mail öffnet
- **THEN** nennt der Erlaubnis-Block die Anmeldung am kiste-pc mit dem geteilten Zugang und ihr Ende mit dem Auftrag

### Requirement: Bekannte Anmelde-Texte im Lesebudget
Die aus Mission 2 bekannten Anmelde- und Abmeldezeilen, der Gruß des kiste-pc und der Eintrag im Passwort-Manager SHALL nicht zum Lesebudget zählen, wenn sie dem Muster aus Mission 2 folgen und zusammen höchstens 60 Wörter haben. Neue Sätze dieser Mission zum Anmelden MUST mitgezählt werden.

#### Scenario: Prüfung der Anmelde-Texte
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt
- **THEN** haben die nicht gezählten Anmelde-Texte zusammen höchstens 60 Wörter, und Nyx' Satz zum Zugang und der Satz im Erlaubnis-Block sind in der Summe enthalten

### Requirement: Anmelden am kiste-pc
Nach dem Annehmen SHALL ein eigener Beat auf die Anmeldung am kiste-pc warten, bevor die Orientierung im Netz beginnt. Wer aus Mission 2 kommt, bekommt von Nyx höchstens einen Satz dazu. Beim Direkteinstieg MUST Nyx die Anmeldung mit dem geteilten Zugang in höchstens drei Sätzen erklären wie in Mission 2.

#### Scenario: Aus Mission 2
- **WHEN** die Spieler:in nach Mission 2 den Auftrag annimmt
- **THEN** sagt Nyx in einem Satz, dass der Zugang im Passwort-Manager liegt, und nach der Anmeldung beginnt die Orientierung im Netz

#### Scenario: Ping vor der Anmeldung
- **WHEN** die Spieler:in nach dem Annehmen, aber vor der Anmeldung `ping 10.0.0.1` eingibt
- **THEN** antwortet das Terminal, dass sie auf ihrem Laptop ist und sich mit `verbinde kiste-pc` anmeldet, und der Beat bleibt bei der Anmeldung

### Requirement: Abmelden am Ende
Nach Bericht und Check SHALL ein eigener Schritt auf das Abmelden vom kiste-pc warten, bevor das Abschluss-Overlay erscheint. Danach MUST Herr Okafor die Freigabe im Passwort-Manager beenden. Ist die Spieler:in bei Beginn des Schritts schon abgemeldet, gilt er sofort als erledigt.

#### Scenario: Abmelden
- **WHEN** die Spieler:in nach dem Check `trennen` eingibt
- **THEN** erscheint das Abschluss-Overlay, und der Zugang für kiste-pc aus Mission 3 zeigt „Freigabe beendet von Herrn Okafor“

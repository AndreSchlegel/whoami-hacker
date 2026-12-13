# Spec Delta

## MODIFIED Requirements

### Requirement: Auftrag mit Scope
Die Mission SHALL mit einer Mail beginnen, in der Nyx die Anfrage der erwachsenen AG-Leiterin Frau Demir weiterleitet. Die Mail MUST einen Erlaubnis-Block mit Erlaubtem (ag-pc untersuchen, Dateien und Programme ansehen, verdächtige Programme anhalten) und Nicht-Erlaubtem (Dateien löschen ohne Rücksprache, private Ordner ohne Zustimmung öffnen) enthalten. Ohne Annahme startet die Mission nicht.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** liegt im Passwort-Manager ein aktiver Zugang für den ag-pc, die Dateien-App ist freigeschaltet, und das Terminal ist noch nicht verbunden

#### Scenario: Erlaubnis jederzeit nachlesen
- **WHEN** die Spieler:in während der Mission die Auftrags-Mail erneut öffnet
- **THEN** ist der Erlaubnis-Block unverändert lesbar

### Requirement: Begrenzte Lesemenge
Der Pflicht-Lesetext im Stil admin (Mails, Chat, Dateien auf dem Lösungsweg, `help ls`, Handbuch „Prozesse“, Anmelde- und Abmeldezeilen, Eintrag im Passwort-Manager, Bericht, Check, Abschluss-Overlay) MUST höchstens 900 Wörter umfassen. Jede Nachricht von Nyx oder Raptor MUST in admin höchstens drei Sätze haben, in user höchstens zwei.

#### Scenario: Prüfung der Textmenge
- **WHEN** der automatische Test die Pflichttexte der Mission im Stil admin zählt, einschließlich Anmeldung, Gruß des ag-pc, Abmeldung und Eintrag im Passwort-Manager
- **THEN** liegt die Summe bei höchstens 900 Wörtern

## ADDED Requirements

### Requirement: Zugang im Erlaubnis-Block
Der Erlaubnis-Block der Auftrags-Mail SHALL zusätzlich erlauben, sich mit dem geteilten Zugang am ag-pc anzumelden, und verbieten, den Zugang weiterzugeben. Er MUST sagen, dass die Freigabe mit dem Auftrag endet.

#### Scenario: Erlaubnis lesen
- **WHEN** die Spieler:in die Auftrags-Mail von Mission 2 öffnet
- **THEN** nennt der Erlaubnis-Block die Anmeldung mit dem geteilten Zugang, das Verbot, ihn weiterzugeben, und das Ende der Freigabe mit dem Auftrag

### Requirement: Erste Fernanmeldung
Nach dem Annehmen SHALL ein eigener Beat die erste Anmeldung einführen. Nyx MUST in höchstens drei Sätzen sagen, dass Frau Demir den Zugang im Passwort-Manager geteilt hat statt per Mail oder Chat und wie man sich anmeldet. Der Beat endet mit der Anmeldung am ag-pc. Die Suche nach `Probleme.txt` MUST erst danach beginnen.

#### Scenario: Anmeldung gelingt
- **WHEN** die Spieler:in nach dem Annehmen `verbinde ag-pc` eingibt und den Zugang aus dem Passwort-Manager einfügt
- **THEN** zeigt das Terminal den Gruß des ag-pc, der Prompt lautet `ag@ag-pc:~$`, und Nyx gibt den Auftrag, Frau Demirs Notizen zu finden

#### Scenario: Ohne Terminal
- **WHEN** die Spieler:in im Stil user im Passwort-Manager „Anmelden“ wählt
- **THEN** gelingt die Anmeldung genauso, und die Mission geht weiter

### Requirement: Abmelden am Ende
Nach Bericht und Check SHALL Nyx in einem Satz bitten, sich vom ag-pc abzumelden, damit der Laptop wieder der AG gehört. Das Abschluss-Overlay MUST erst nach dem Abmelden erscheinen. Danach MUST Frau Demir die Freigabe im Passwort-Manager beenden. Ist die Spieler:in bei Beginn des Schritts schon abgemeldet, gilt er sofort als erledigt.

#### Scenario: Abmelden
- **WHEN** die Spieler:in nach dem Check `trennen` eingibt
- **THEN** steht sie wieder auf ihrem Laptop, das Abschluss-Overlay erscheint, und der Zugang für den ag-pc zeigt „Freigabe beendet von Frau Demir“

#### Scenario: Schon abgemeldet
- **WHEN** die Spieler:in sich schon vor dem Abschicken des Berichts abgemeldet hat und den Check schließt
- **THEN** erscheint das Abschluss-Overlay ohne weiteren Schritt

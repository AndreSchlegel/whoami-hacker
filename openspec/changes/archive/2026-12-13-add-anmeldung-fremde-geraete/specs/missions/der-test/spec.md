# Spec Delta

## ADDED Requirements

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

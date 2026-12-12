# Spec Delta

## ADDED Requirements

### Requirement: Einträge zu Mission 4
Mission 4 SHALL die Einträge „Caesar und Häufigkeit“, „Prüfsummen und Hashes“, „Schlüssel statt Geheimverfahren“ und „Phishing erkennen“ freischalten, jeden zu Beginn des Beats, der ihn braucht. Inhalte, die schon in „Passwörter“ oder „Fake-Kontakte erkennen“ stehen, MUST NOT wiederholt, sondern verlinkt werden.

#### Scenario: Caesar-Eintrag
- **WHEN** die Spieler:in nach der Annahme des Auftrags „Caesar und Häufigkeit“ öffnet
- **THEN** erklärt der Eintrag die Verschiebung, die 25 möglichen Schlüssel und dass im Deutschen E der häufigste Buchstabe ist

### Requirement: Hashes als Einbahnstraße
Der Eintrag „Prüfsummen und Hashes“ SHALL erklären, dass eine Prüfsumme ein Fingerabdruck ist, dass gute Dienste Passwörter nur als Hash speichern und dass man einen Hash nicht zurückrechnen, sondern nur raten kann. Er MUST NOT eine Anleitung zum Raten oder Knacken enthalten und MUST sagen, dass die Prüfsumme im Spiel vereinfacht ist.

#### Scenario: Eintrag öffnen
- **WHEN** die Spieler:in den Eintrag öffnet
- **THEN** steht dort, dass ein echter Dienst dein Passwort selbst nicht kennt und deshalb nie per Mail danach fragt

### Requirement: Schlüssel statt Geheimverfahren
Der Eintrag „Schlüssel statt Geheimverfahren“ SHALL erklären, dass bei moderner Verschlüsselung das Verfahren öffentlich und nur der Schlüssel geheim ist, dass Durchprobieren aussichtslos ist und dass der Schlüssel auf einem anderen Weg kommen soll als die verschlüsselte Datei.

#### Scenario: Zweiter Weg
- **WHEN** die Spieler:in den Eintrag im Schlüssel-Beat öffnet
- **THEN** steht dort, dass Datei und Schlüssel nicht in derselben Nachricht reisen

### Requirement: Phishing erkennen wird gebraucht
Der Eintrag „Phishing erkennen“ SHALL vor dem Postfach-Rätsel freigeschaltet sein und vier Warnzeichen nennen: Absenderadresse passt nicht, Linkziel passt nicht zum Linktext, Druck oder Geschenk, Frage nach Passwort, Code oder Geld. Er MUST sagen, dass ein Zeichen allein nicht reicht. Die erste Hinweisstufe des Postfach-Rätsels MUST auf ihn verweisen.

#### Scenario: Postfach-Rätsel
- **WHEN** das Postfach-Rätsel in Mission 4 beginnt
- **THEN** ist der Eintrag „Phishing erkennen“ freigeschaltet und nennt die vier Warnzeichen
- **AND** die erste Hinweisstufe verweist auf diesen Eintrag

### Requirement: Phishing im echten Leben
Der Eintrag „Phishing erkennen“ SHALL einen Abschnitt „Im echten Leben“ enthalten: nicht klicken, sondern die Seite selbst aufrufen; nach einem Klick oder einer Eingabe sofort eine erwachsene Person einbeziehen und das Passwort ändern. Die Vertiefung MUST sagen, dass Zurückschlagen auch gegen Betrüger:innen verboten ist (§ 202a, § 303b StGB).

#### Scenario: Abschnitt Im echten Leben
- **WHEN** die Spieler:in den Eintrag öffnet
- **THEN** enthält er einen Abschnitt „Im echten Leben“ mit dem Rat, nach einem Klick eine erwachsene Person einzubeziehen

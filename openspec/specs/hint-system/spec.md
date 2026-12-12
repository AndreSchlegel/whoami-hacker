# hint-system Specification

## Purpose

Stellt sicher, dass Kinder allein zu Hause nie in einer Sackgasse landen. Nyx bietet gestaffelte Hilfe an, und jede Eingabe bekommt eine sinnvolle, ermutigende Rückmeldung.

## Requirements

### Requirement: Drei Hinweisstufen
Jedes Rätsel SHALL drei Hinweisstufen haben: (1) eine Richtung, (2) einen konkreten Tipp, (3) die Lösung mit kurzer Erklärung. Hinweise MUST der Reihe nach freigegeben werden.

#### Scenario: Hinweise der Reihe nach
- **WHEN** die Spieler:in beim Passwort-Rätsel zweimal Hilfe anfordert
- **THEN** zeigt Nyx zuerst die Richtung und beim zweiten Mal den konkreten Tipp
- **AND** die Lösung wird erst bei der dritten Anforderung angeboten

### Requirement: Hilfe jederzeit abrufbar
Das Spiel SHALL in jedem Rätsel einen dauerhaft sichtbaren Hilfe-Knopf anbieten, unabhängig vom Spielstil.

#### Scenario: Hilfe im Stil root
- **WHEN** eine Spieler:in im Stil root den Hilfe-Knopf drückt
- **THEN** erhält sie die nächste Hinweisstufe

### Requirement: Proaktive Hilfe
Nyx SHALL von sich aus Hilfe anbieten, wenn eine Spieler:in an einem Rätsel hängt: im Stil user nach 2 Fehlversuchen oder 60 Sekunden ohne Fortschritt, im Stil admin nach 3 Fehlversuchen oder 120 Sekunden. Im Stil root MUST Hilfe nur auf Anfrage erscheinen.

#### Scenario: Angebot nach Fehlversuchen
- **WHEN** eine Spieler:in im Stil admin dreimal ein falsches Passwort eingibt
- **THEN** erscheint neben dem Hilfe-Knopf eine Sprechblase von Nyx mit einem Hilfe-Angebot, das man annehmen oder ignorieren kann

### Requirement: Keine Strafen
Hinweise und Fehlversuche MUST NOT zu Punktabzug, Zeitstrafen, Sperren oder Game Over führen.

#### Scenario: Lösung angesehen
- **WHEN** eine Spieler:in die Lösung eines Rätsels ansieht
- **THEN** kann sie normal weiterspielen und erhält dieselben Freischaltungen wie ohne Lösung

### Requirement: Fehlversuche als Erkenntnis
Das Spiel SHALL auf falsche Eingaben mit einer Rückmeldung reagieren, die einordnet, was der Versuch gezeigt hat oder woran es liegen könnte. Eine bloße Fehlermeldung MUST vermieden werden.

#### Scenario: Falsches Passwort mit Muster
- **WHEN** die Spieler:in ein Passwort nur aus einem Namen ohne Zahl versucht
- **THEN** erhält sie eine Rückmeldung, die das Ergebnis als Erkenntnis einordnet, etwa dass das Passwort offenbar noch etwas zusätzlich enthält

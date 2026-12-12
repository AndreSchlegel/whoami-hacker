# Spec Delta

## ADDED Requirements

### Requirement: Weiterspielen in neuen Missionen
Ein Spielstand, der am Ende einer Mission steht, SHALL nach einem Update des Spiels in der neu hinzugekommenen Mission weiterlaufen. Spielstände und Export-Codes älterer Formate MUST beim Laden migriert werden, ohne Fortschritt, Hinweise, Rang oder Entscheidungen zu verlieren.

#### Scenario: Stand vom Ende von Mission 1
- **WHEN** eine Spieler:in einen Spielstand lädt, der nach Mission 1 auf dem Abschluss-Overlay stand
- **THEN** setzt das Spiel dort fort und führt nach dem Schließen zum Beginn von Mission 2

#### Scenario: Alter Export-Code
- **WHEN** eine Spieler:in einen Export-Code im Format vor Mission 2 einfügt
- **THEN** wird er gelesen, und die Bericht-Wahl aus Mission 1 bleibt erhalten

### Requirement: Fortschritt auf dem fremden Rechner speichern
Der Spielstand SHALL Verbindung, aktuellen Pfad, gestoppte Prozesse und erteilte Zustimmungen speichern, damit Mission 2 nach dem Neuladen am selben Punkt weitergeht.

#### Scenario: Neuladen nach dem Stoppen
- **WHEN** die Spieler:in nach dem Stoppen des getarnten Prozesses die Seite neu lädt
- **THEN** ist der Prozess weiterhin gestoppt, und die Systemanzeige zeigt eine niedrige Last

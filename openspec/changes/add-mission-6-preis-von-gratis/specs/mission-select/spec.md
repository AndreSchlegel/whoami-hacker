# mission-select

## ADDED Requirements

### Requirement: Mission 6 in der Missionsauswahl
Mission 6 „Der Preis von gratis“ SHALL mit einem Startzustand mit Rang Neon, Mail, Handbuch, Terminal und eingerichtetem Passwort-Manager auswählbar sein. Alles Weitere schaltet der erste Schritt der Mission frei. Der Startzustand MUST NOT den Prüfstand, einen aktiven Zugang oder Netz- und Krypto-Befehle früherer Missionen enthalten.

#### Scenario: Direkt starten
- **WHEN** die Spieler:in Mission 6 in der Auswahl startet
- **THEN** wartet die Auftrags-Mail, und der Prüfstand fehlt noch auf dem Desktop

### Requirement: Mission 6 ohne Lösungen früherer Missionen
Startzustand und Pflichttexte von Mission 6 MUST NOT Passwörter, Schlüssel, Namen von Tätern oder andere Lösungen aus anderen Missionen verraten.

#### Scenario: Prüfung der erreichbaren Texte
- **WHEN** der Test alle Texte sammelt, die nach dem Direktstart erreichbar sind
- **THEN** enthält keiner eine als Lösung gekennzeichnete Angabe einer anderen Mission

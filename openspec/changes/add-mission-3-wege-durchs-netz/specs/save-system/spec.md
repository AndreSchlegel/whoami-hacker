# Spec Delta

## ADDED Requirements

### Requirement: Netzwerkzustand speichern
Der Spielstand SHALL den Zustand im Netz des verbundenen Rechners speichern: entdeckte, gescannte und markierte Geräte sowie den eingetragenen DNS-Server. Er MUST nur Kennungen aus den Inhaltsdaten enthalten, keine Eingaben. Ein Spielstand oder Export-Code mit unbekannten Kennungen MUST mit einer verständlichen Meldung abgelehnt werden, ohne den bestehenden Spielstand zu verändern.

#### Scenario: Neuladen nach dem DNS-Fix
- **WHEN** die Spieler:in nach `router dns 192.0.2.53` die Seite neu lädt
- **THEN** bleibt die Verbindung ins Internet hergestellt, die Karte zeigt dieselben Geräte, und `kiste.example` ist im Browser erreichbar

#### Scenario: Manipulierter Netzwerkzustand
- **WHEN** ein Export-Code im Netzwerkzustand eine Kennung wie `__proto__` oder ein unbekanntes Gerät enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert

### Requirement: Weiterspielen vom Ende von Mission 2
Ein Spielstand, der am Ende von Mission 2 steht, SHALL nach dem Update in Mission 3 weiterlaufen. Spielstände und Export-Codes im Format vor Mission 3 MUST migriert werden. Dabei MUST die Ethik-Wahlen aus Mission 1 und 2, Rang, Hinweise und Handbuch erhalten bleiben.

#### Scenario: Stand vom Ende von Mission 2
- **WHEN** eine Spieler:in einen Spielstand lädt, der nach Mission 2 auf dem Abschluss-Overlay stand
- **THEN** setzt das Spiel dort fort und führt nach dem Schließen zur ungelesenen Mail von Mission 3

#### Scenario: Grenz-Wahl bleibt erhalten
- **WHEN** eine Spieler:in einen Export-Code vom Ende von Mission 2 mit der Wahl „Frau Demir fragen“ lädt und Mission 3 beginnt
- **THEN** erinnert Nyx an diese Wahl

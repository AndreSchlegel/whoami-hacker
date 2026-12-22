# Spec Delta

## ADDED Requirements

### Requirement: Artikel zu Feeds aus Mission 5
Das Lexikon SHALL einen Artikel „Feeds und Empfehlungen“ mit den Begriffen Algorithmus, Empfehlung, endloses Scrollen, automatisches Abspielen und Serie enthalten. Er MUST als vereinfacht gekennzeichnet sein und MUST NOT die Lösungsgewichte aus Mission 5, Gesundheitsaussagen oder echte App-Namen enthalten.

#### Scenario: Begriff nachschlagen
- **WHEN** die Spieler:in im Lexikon „Algorithmus“ sucht
- **THEN** führt die Suche zum passenden Begriff in „Feeds und Empfehlungen“

#### Scenario: Kein Spoiler
- **WHEN** der Spoiler-Test den Artikel prüft
- **THEN** findet er keine Einstellung aus der Lösung von Mission 5

# Spec Delta

## ADDED Requirements

### Requirement: Werkzeug im Lexikon nachschlagen
Jeder sichtbare Reiter des Kryptolabors SHALL neben seiner Beschriftung einen Knopf haben, der das Lexikon beim passenden Begriff öffnet. Der Knopf MUST ohne sichtbaren Text auskommen, einen zugänglichen Namen „{Reiter} im Lexikon nachschlagen“ tragen, per Tastatur bedienbar sein und MUST fehlen, solange der Begriff noch nicht freigeschaltet ist.

#### Scenario: Häufigkeit nachschlagen
- **WHEN** die Spieler:in im Reiter „Häufigkeit“ den Knopf „Häufigkeit im Lexikon nachschlagen“ wählt
- **THEN** zeigt das Lexikon-Fenster den Begriff „Häufigkeitsanalyse“, und nach dem Schließen liegt der Fokus wieder auf dem Knopf

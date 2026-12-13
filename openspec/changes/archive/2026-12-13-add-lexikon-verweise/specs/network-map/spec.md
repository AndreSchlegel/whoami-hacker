# Spec Delta

## ADDED Requirements

### Requirement: Aktion im Lexikon nachschlagen
Die Aktionen „Anpingen“, „Scannen“, „Einstellungen“ und „DNS ändern“ im Detailfeld der Netzwerkkarte SHALL je einen Knopf haben, der das Lexikon beim passenden Begriff öffnet („Ping“, „Portscan“, „Router-Verwaltung“). Der Knopf MUST ohne sichtbaren Text auskommen, den zugänglichen Namen „{Aktion} im Lexikon nachschlagen“ tragen und per Tastatur bedienbar sein. Er MUST fehlen, solange der Begriff nicht freigeschaltet ist, und MUST in der Listenansicht gleichwertig vorhanden sein.

#### Scenario: Scannen nachschlagen
- **WHEN** die Spieler:in im Detailfeld eines Geräts „Scannen im Lexikon nachschlagen“ wählt
- **THEN** zeigt das Lexikon-Fenster den Begriff „Portscan“ mit dem Rechtshinweis

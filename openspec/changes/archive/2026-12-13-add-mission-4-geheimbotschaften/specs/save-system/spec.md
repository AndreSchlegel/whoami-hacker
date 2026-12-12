# Spec Delta

## ADDED Requirements

### Requirement: Krypto-Zustand speichern
Der Spielstand SHALL speichern, welche Dateien per Prüfsumme bestätigt und welche entschlüsselt sind und welche Mails als Phishing markiert wurden. Er MUST nur Kennungen aus den Inhaltsdaten enthalten, keine Eingaben und keinen Schlüssel. Ein Spielstand oder Export-Code mit unbekannten Kennungen MUST abgelehnt werden, ohne den bestehenden Stand zu verändern.

#### Scenario: Neuladen nach dem Markieren
- **WHEN** die Spieler:in zwei Phishing-Mails markiert hat und die Seite neu lädt
- **THEN** sind beide weiterhin markiert, und das Postfach-Rätsel steht am selben Punkt

#### Scenario: Manipulierter Krypto-Zustand
- **WHEN** ein Export-Code im Krypto-Zustand eine Kennung wie `__proto__` oder eine unbekannte Mail enthält
- **THEN** meldet das Spiel, dass der Code nicht gelesen werden konnte, und der bestehende Spielstand bleibt unverändert

### Requirement: Kein Schlüssel im Export-Code
Der Export-Code SHALL weder den Schlüssel aus Mission 4 noch Eingaben im Kryptolabor enthalten. Die Schlüssel-Karte auf der Pinnwand MUST nur als Kennung gespeichert werden.

#### Scenario: Export nach dem Entschlüsseln
- **WHEN** die Spieler:in nach dem Entschlüsseln einen Export-Code erzeugt
- **THEN** enthält der dekodierte Code den Schlüssel nicht im Klartext

### Requirement: Weiterspielen vom Ende von Mission 3
Ein Spielstand, der am Ende von Mission 3 steht, SHALL nach dem Update in Mission 4 weiterlaufen. Spielstände und Export-Codes im Format vor Mission 4 MUST migriert werden. Dabei MUST die Ethik-Wahlen aus Mission 1 bis 3, Rang, Hinweise, Handbuch und der Zustand im Netz der Kiste erhalten bleiben.

#### Scenario: Stand vom Ende von Mission 3
- **WHEN** eine Spieler:in einen Spielstand lädt, der nach Mission 3 auf dem Abschluss-Overlay stand
- **THEN** setzt das Spiel dort fort und führt nach dem Schließen zur ungelesenen Mail von Mission 4

#### Scenario: Grenz-Wahl bleibt erhalten
- **WHEN** eine Spieler:in einen Export-Code vom Ende von Mission 3 mit der Wahl „Aushang vorschlagen“ lädt und Mission 4 beginnt
- **THEN** erinnert Nyx an diese Wahl

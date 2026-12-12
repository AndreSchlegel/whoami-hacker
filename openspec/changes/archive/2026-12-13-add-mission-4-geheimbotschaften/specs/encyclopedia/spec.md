# Spec Delta

## ADDED Requirements

### Requirement: Artikel zu Hashes aus Mission 4
Das Lexikon SHALL einen Artikel „Hashes und Prüfsummen“ im Themenblock Passwörter und Kryptografie enthalten: Fingerabdruck einer Datei, Prüfsumme beim Download, gehashte Passwörter, Einbahnstraße. Er MUST NOT Werkzeugnamen oder Anleitungen zum Knacken enthalten und MUST NOT Inhalte des Artikels „Passwörter und Passphrasen“ wiederholen, sondern darauf verweisen.

#### Scenario: Artikel öffnen
- **WHEN** die Spieler:in im Lexikon „Hashes und Prüfsummen“ öffnet
- **THEN** erklärt die Kurzfassung in 80 bis 150 Wörtern, was eine Prüfsumme ist und warum man einen Hash nicht zurückrechnen kann

### Requirement: Erweiterungen ohne Wiederholung
Der Artikel „Verschlüsselung“ SHALL in der Vertiefung um „Verfahren öffentlich, Schlüssel geheim“ und „Schlüssel auf einem anderen Weg schicken“ ergänzt werden. „Phishing und Social Engineering“ SHALL um Doppelgänger-Adressen und das Ansehen des Linkziels ergänzt werden. Schon vorhandene Sätze MUST NOT doppelt vorkommen.

#### Scenario: Verschlüsselung vertieft
- **WHEN** die Spieler:in im Artikel „Verschlüsselung“ die Vertiefung öffnet
- **THEN** steht dort, dass das Verfahren jede:r kennen darf und nur der Schlüssel geheim bleibt

### Requirement: Zurückhacken im Rechtshinweis
Der Artikel „Hacker:innen-Ethik und Recht“ SHALL in der Vertiefung sagen, dass auch Angriffe auf Betrüger:innen verboten sind, mit Verweis auf § 303b StGB (Computersabotage).

#### Scenario: Hack-back
- **WHEN** die Spieler:in die Vertiefung des Artikels liest
- **THEN** steht dort, dass Zurückhacken ebenfalls strafbar ist

### Requirement: Beispielnamen nur aus reservierten Domains
Beispiele für Absender und Links im Lexikon SHALL nur Namen auf `.example` oder `.test` verwenden. Sie MUST NOT Lösungen aus Mission 4 enthalten (Prüfsumme, Schlüssel, Dateinamen, Verschiebung der Notiz).

#### Scenario: Spoiler-Prüfung
- **WHEN** der automatische Test die Lexikon-Artikel gegen die Lösungsmarker von Mission 4 prüft
- **THEN** findet er keinen Marker

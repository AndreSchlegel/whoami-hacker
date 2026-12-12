# Spec Delta

## ADDED Requirements

### Requirement: Artikel zu Netzen aus Mission 3
Das Lexikon SHALL die Artikel „Ports und Dienste“ und „WLAN und Heimnetz“ im Themenblock zu Netzen enthalten. „WLAN und Heimnetz“ MUST erklären, was WLAN-Namen und Gerätenamen über Menschen verraten, wozu ein getrenntes Gästenetz gut ist und dass Einstellungen am Router zuhause eine erwachsene Person vornimmt. Der Artikel „IP-Adresse und DNS“ SHALL in der Vertiefung `ping` und `traceroute` als Begriffe erklären, ohne Befehlsfolgen aus Missionen.

#### Scenario: Suche nach WLAN
- **WHEN** die Spieler:in „wlan“ in das Suchfeld tippt
- **THEN** zeigt die Übersicht den Artikel „WLAN und Heimnetz“

### Requirement: Scans im Lexikon nur mit Rechtshinweis
Jeder Artikel, der Scannen oder Ports als Angriffsfläche erwähnt, SHALL auf die Erlaubnis sowie auf § 202a und § 202c StGB hinweisen. Er MUST NOT echte Scan-Werkzeuge mit Aufrufen oder Optionen zeigen.

#### Scenario: Artikel Ports
- **WHEN** die Spieler:in den Artikel „Ports und Dienste“ öffnet
- **THEN** steht darin, dass man fremde Geräte nur mit Erlaubnis scannt, mit Verweis auf § 202a und § 202c

### Requirement: Beispieladressen nur aus reservierten Bereichen
Beispiel-Adressen und -Namen in Artikeln SHALL aus reservierten Bereichen stammen (`192.0.2.0/24`, `198.51.100.0/24`, `203.0.113.0/24`, private Bereiche, `.example`, `.test`). Sie MUST NOT Lösungen aus Missionen sein (z. B. die DNS-Adresse oder Gerätenamen aus Mission 3). Links MUST weiter nur auf Hosts der Whitelist zeigen.

#### Scenario: Lösungsadresse im Artikel
- **WHEN** ein Artikeltext eine Lösungsadresse aus Mission 3 enthält
- **THEN** schlägt der Spoiler-Test fehl

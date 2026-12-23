# Gremium: Was macht das Spiel besser? (23.12.2026)

Drei Agenten haben das Spiel aus drei Blickwinkeln geprüft und je acht Vorschläge gemacht: [Spielspaß](spielspass.md), [Lernen und Verstehen](lernen.md), [Gestaltung](gestaltung.md). Danach hat jede Stimme alle drei Listen gelesen und zehn Punkte verteilt (höchstens fünf auf eigene Vorschläge). Kein Kind hat getestet; die Wirkung ist Einschätzung.

## Punkte

| Thema (S, L, G = Nummer in der jeweiligen Liste) | Punkte | Entscheidung |
|---|---|---|
| Weg eines Namens, Karte korrigieren (L1), dazu Gerätesymbole (G6) und Kiste-Webseite (G7) | 5 | bauen |
| Warnzeichen antippen (L2) | 5 | bauen |
| Missionsende: Bühne, Signet, drei Merkbilder (G1, G2, S6, L4) | 4 | bauen |
| Übungskiste auf dem eigenen Laptop (S1) | 4 | Stufe 1 bauen |
| Bilder in Handbuch und Lexikon (G4, L5) | 3 | bauen |
| Hack-Momente verändern die Welt (S3, L7 klein) | 3 | bauen |
| Geheimschrift live knacken (S4) | 2 | bauen |
| Erlaubnis als Karte (G3) | 2 | bauen |
| Terminal antwortet auf Quatsch (S2) | 1 | bauen |
| Fotobox mit Bildern (G5) | 1 | bauen |

Schon vorher beschlossen und gebaut: der fremde Rechner in einem eigenen Fenster „Fernwartung“ (L3). Ohne Extra-Punkte, aber als kleine Beigabe dabei: Werbefenster zum Anklicken (aus S7).

## Einwände, die gelten

- **Missionsende nicht aufsummieren:** sichtbar nur Bühne, ein Satz und drei Bilder. Neue Werkzeuge und Spielstand-Code zugeklappt.
- **Mission 3:** Nach der Reparatur leuchtet das Nachschlagen des Namens, nicht die Leitung. Die Leitung war nie kaputt.
- **Mission 2:** Die Systemanzeige bleibt klein. Nach `kill` zeigt sie nur „beendet“ und „Datei noch da“.
- **Bild zu Prozessen:** kein übergroßes Zahnrad, das lehrte „viel CPU = böse“. Stattdessen gleicher Name an zwei Orten.
- **Keine zusätzliche Schranke vor Mission 5.**

## Zurückgestellt

Feed-Labor als Feed (S5), Bericht als Netzplan und anderer Einstieg in Mission 4 (S8), schiebbare Häufigkeits-Balken (L6), Übungsecke im Handbuch (L8), Übungsnetz und freier Fall in der Übungskiste (S1, Stufe 2).

## Umsetzung und Prüfung

Gebaut in sechs Paketen (Fernwartung und Mission 2, Karte, Krypto, Abschluss, Bilder, Übungskiste), danach zwei unabhängige Reviews (Code und Spiellogik; Schutz, Sprache, Didaktik) und ein Browser-Durchgang.

**Behoben nach den Reviews (kein Muss, 5 Soll):**

- „Verbindung trennen“ ohne offenes Terminal ließ den Fokus verschwinden. Jetzt erscheint immer das eigene Terminal.
- Zwei Pakete stritten um eine CSS-Klasse, dadurch hatten die Rangzeichen einen zu dicken Kern.
- „test hilfe“, „hack hilfe“, „112“, „Notruf“ und ähnliche einfache Hilferufe nennen im Terminal jetzt den Weg zu Menschen (vorher „unbekannter Befehl“).
- Das Bild zu Prozessen steht nur noch im Handbuch. Im Lexikon hätte es den Kniff von Mission 2 verraten.
- Die Fundstelle „Daten“ in der Speicher-Mail ist eindeutig: „Geben Sie Ihr Passwort ein“.
- Dazu kleine Punkte: Werbefenster bleiben nicht stehen, Tastaturfokus in den Werbefenstern, keine Lüfteranzeige am Smartphone, Startszene auch auf Laptop-Höhe sichtbar, tote Reste entfernt.

**Nachgerechnet:** 91.749 Eingaben alt gegen neu: Kein Hilferuf, der vorher Hilfe auslöste, bekommt jetzt etwas anderes. Alle Lösungen der Übungskiste stimmen. Die Texte der Missionen 7 und 8 sind unverändert; geändert hat sich dort nur, dass das Terminal auf „hilfe“ den Weg zu Menschen nennt und unbekannte Wörter nicht mehr als Fehlversuch zählen.

**Offen:** Kinder-Playtest, Screenreader, Kontrastmodus im echten Browser, Ziehen am Caesar-Rad mit dem Finger. In der Mail „Neues Passwort für alle Mitglieder“ gilt „Druck“ bewusst nicht als Zeichen. Das Türen-Bild zu Ports zeigt zwei Nummern, die in der Tabelle fehlen.

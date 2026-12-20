# Review: Erklärvideos Dateien, Internet, DNS, Ports, Geheimschrift (2026-12-20)

Change: `add-themen-einfuehrungen-und-erklaervideos`, Abschnitte 3–7 und 9.1. Branch `claude/goofy-einstein-2d01bf`, sieben Commits (dda1d83 … 9d2b18f).

## Inhalt

| Video | Metapher | Länge |
|---|---|---|
| Dateien | Schubladen | 1:17 |
| Internet | Postsystem | 1:26 |
| DNS | Telefonbuch | 1:01 |
| Ports | Türen | 1:05 |
| Geheimschrift | Postkarte in Geheimschrift, Caesar-Scheibe | 1:07 |

Dazu Bilder in den Karten Dateien, Netzwerk und Verschlüsselung. Player und Szenen werden als eigener Chunk per `import()` nachgeladen.

Entschieden: Die Terminal-Karte bleibt ohne Bild, weil ein Standbild getippter Befehle nicht mehr sagt als der Text.

## Fachliche Prüfung und Didaktik-Abnahme (Subagent)
Dateien, Internet, DNS und Ports sind freigegeben, die Geheimschrift nach einer Korrektur.

**Muss, behoben:** „Probier es mit eigenen Wörtern aus“ ging im Spiel nicht. Neu heißt es: „Im Kryptolabor oder mit caesar schiebst du die Buchstaben einer Datei zurück. Eigene Wörter probierst du am besten auf Papier aus.“

**Sollte, übernommen:**
- Hinkt-Szene Internet: Pakete statt Postkarten, mitlesen kann nur, wer am Weg liegt.
- ping: „tabu“ statt „verboten“, denn ein einzelnes ping ist kein § 202a.
- DNS: „Nachricht“ statt „Post“, wegen des Bildbruchs.
- Ports: „nur mit Erlaubnis“.

**Kann:** alle übernommen. Dazu gehört auch die Grooming-Nähe in `handbook.ts`, wo „mit Freund:innen“ zu „zum Beispiel in der Klasse“ wurde.

## Code-Review (Subagent)
**CSP:** Der Chunk wird per `import()` mit leerer Abhängigkeitsliste geladen. Das fällt unter `script-src 'self'`, es gibt kein `fetch`.

**Muss, behoben:** Bei einem Ladefehler blieb „Video wird geladen …“ für immer stehen, etwa nach einem neuen Deploy mit altem Chunk-Hash. Jetzt erscheint ein Fehlerhinweis mit der Textfassung, und der nächste Versuch lädt neu. Ein Test deckt das ab.

**Sollte, behoben:**
- Kartenbilder blinken nie.
- forced-colors: Antwortkarte und Baumlinien.
- Der Test „Port, nicht Tür“ prüft jetzt alle Texte der übrigen Videos und Karten, ohne Datei-Ausnahme.
- Ein Brücken-Test deckt den noch nicht geladenen Chunk ab.

**Kann, übernommen:**
- Der Ladehinweis erscheint erst nach 300 ms.
- Der Chunk wird schon beim Mount der Karte angestoßen.
- `formatTime` liegt in einer eigenen Datei, die Uhr wandert in den Chunk.

## Browser-Check (Orchestrator, gebaut, 1280 × 800, Spielstand Ende M4)
- Der Chunk lädt erst beim Öffnen eines Videos, ohne CSP-Meldung.
- Alle fünf Videos spielen und stehen in der Pause still.
- Eine im ersten Durchgang gemeldete laufende Animation beim DNS-Video ließ sich nicht wiederholen, vermutlich war es ein kurzer Übergang.
- Die Bilder von Postkarten-Netz und Caesar-Scheibe sind lesbar. Der Innenring der Scheibe ist nach dem Befund nun weniger gedrängt.
- Die Konsole ist ohne Fehler.

Nicht im Browser geprüft: der Ladefehler (nur per Test), forced-colors, Screenreader, Schriftgrößen „Normal“ und „Groß“.

## Prüfung
1977 Tests grün, `tsc -b` grün, Build grün. Hauptbündel 723,9 KB, Chunk 19,3 KB (gzip 6,6 KB).

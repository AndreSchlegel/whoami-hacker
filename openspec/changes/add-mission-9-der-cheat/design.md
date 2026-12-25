# Design

- **D1 Ein Kern.** `logic/arcade/core.ts` rechnet ohne Uhr, Zufall und DOM. Mission, Schnellstart und Werkstatt haben keine eigene Spiellogik.
- **D2 Zugweise.** Halten einer Taste wiederholt Züge gedrosselt (höchstens 8 je Sekunde). Kein Modus mit eigener Uhr.
- **D3 Der Reducer urteilt.** Die Oberfläche meldet Züge und Zahlen, `engine/arcade.ts` rechnet nach. Kein Fehlversuch.
- **D4 Speichern.** Nur Register: `m9-runde` (letzte ehrliche Runde, kein Bestwert), `m9-bau-*`, `m9-grenze`, `m9-bau-karte`. Keine Züge.
- **D5 Platz.** Nach Mission 8, `m9-ende` als letzter Beat. Ist `mission.closed:m9` schon gesetzt, rückt der Stand nach Mission 8 still dorthin.
- **D6 Mitnehmen.** `keepArcade` übernimmt eine feste, kurze Liste; „Neues Spiel“ auf der Startseite beginnt leer.
- **D7 Wörter.** Das Ziel heißt „Ausgang“: „Tür“ ist im Spiel für Ports gesperrt.

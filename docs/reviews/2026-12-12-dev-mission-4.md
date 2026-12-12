# Umsetzung Mission 4 „Geheimbotschaften“

Change: `openspec/changes/add-mission-4-geheimbotschaften/`. Branch: Worktree `agent-a3fb7846228a72da5`, abgezweigt von `main` @ `f92e0fb`. F1–F5 sind wie empfohlen umgesetzt. Nichts gepusht, nichts gemergt, nichts archiviert.

## Ergebnis

| Prüfung | Ergebnis |
|---|---|
| `npx vitest run` | 39 Dateien, **1137 Tests grün**, zweimal hintereinander ohne Flake (vorher 906; alle alten Tests laufen weiter, einige mussten angepasst werden, siehe unten) |
| `npx tsc -b` | grün |
| `npm run build` | grün (nur der bekannte Hinweis zur Chunk-Größe) |
| `openspec validate add-mission-4-geheimbotschaften --strict` | gültig |

Tasks 1.1–6.4 sind in `tasks.md` abgehakt. **6.5 ist offen** (manueller Browser-Durchlauf, siehe unten).

**Lesebudget** Mission 4 im Stil admin, Pflichtweg (b) ohne Challenge, gezählt wie in Mission 3 (`src/content/mission4.content.test.ts`): **897 von 900 Wörtern**. Aufteilung: Mail 115, Chat 262, Ausgaben 55, Handbuch „Phishing erkennen“ 74, Postfach (6 Mails) 105, Mail Okafor 17, Bericht 94, Check 85, Overlay 90. Die erste Fassung lag bei 1069 Wörtern. Gekürzt wurden Chat-Texte in admin, drei Postfach-Mails, Bericht, Check, Rückblick, die Freischaltliste von Neon und `end.note.4`. Luft bleibt praktisch keine.

## Die fünf Lehren aus Mission 3, jeweils mit Test

1. **Nichts wirkt vor seinem Beat.** Ordner `Uebergabe`/`Downloads` und Kiwis Gruß sind per Flag unsichtbar. `pruefsumme` vergleicht erst mit `m4.hash.open`, `entschluessele` wirkt erst mit `m4.key.open`, Markieren erst mit `m4.postfach`. Reiter im Labor gibt es nur zu freigeschalteten Befehlen. Tests: `mission4.story.test.ts` („Keine Aktion wirkt vor ihrem Beat“), `crypto.test.ts` 3.4/3.5, `mission4.engine.test.ts` 2.4.
2. **Jeder Tipp hat genau ein Ziel.** `TIP_TARGET` ist exportiert und um `tip.m4.mail`, `tip.m4.chat` und `tip.m4.postfach` ergänzt. Tests: Liste der M4-Tipps gegen `TIP_TARGET`, „nach Auftrag annehmen leuchtet nur der Chat“, „im Postfach-Beat leuchtet nur die Mail-App“.
3. **Challenges früherer Missionen nur in ihrem Kontext.** Getestet: Weder die Autostart- noch die Weg-Challenge erscheint im Terminal von Mission 4, weder beim Direkteinstieg noch aus Mission 3 (Stil root). Kiwis Gruß wirkt nur in `m4-bericht` und nur bis zum Abschicken.
4. **Fokus, Reiter, Live-Region.** Neue Komponente `src/ui/Tabs.tsx` mit Roving-Tabindex, Pfeiltasten, Pos1 und Ende, genutzt im Labor und in der Mail-App. Escape in der Detailansicht des Postfachs gibt den Fokus an den Listeneintrag zurück. Nach dem Markieren bleibt der Fokus auf dem Knopf. Die Live-Regionen sagen nur einen Satz. Alles mit Komponententests abgedeckt.
5. **Layout bei 1024 × 768, „Sehr groß“, Rahmen.** Alle neuen Bereiche ohne feste Mindestbreite, mit Umbruch (`flex-wrap`, `min-width: 0`, `overflow-wrap: anywhere`). jsdom rechnet kein Layout, deshalb prüft der Test die CSS-Regeln. Der Sichttest im Browser gehört zu 6.5.

## Neue und geänderte Dateien (Auswahl)

- **Engine:**
  - `types.ts`: Verträge, `CRYPTO_EVENTS`, `CRYPTO_FAIL_EVENTS`, `CRYPTO_LINE_KEYS`
  - `reducer.ts`: `connect` idempotent, Effekt `clue`, `mailMark`, `applyCrypto`, Phishing-Prüfung nach Stilwechsel
  - `persistence.ts`: v9, Migration, `cryptoState`, `cwd` per Flag
  - Fixture `fixtures/saveV8.ts`: drei Stände vom Ende von Mission 3, aus echtem Durchspiel erzeugt
- **Logik:**
  - `crypto.ts` und `cryptoCommands.ts` (neu)
  - Flags in `fs.ts`
  - Anbindung in `terminal.ts`: Maskierung, `hashcat`/`john` gesperrt
- **Inhalte:**
  - `uebergabe.ts` und `postfach.ts` (neu)
  - Beats, Texte, Mails, Handbuch, Bericht `botschaften`, Pinnwand-Karten, Missionsauswahl `m4`, Rang Neon
  - Lexikon: `hashes-pruefsummen` sowie Ergänzungen in `verschluesselung`, `phishing` und `ethik-recht`
- **Oberfläche:**
  - `apps/Kryptolabor.tsx` und `Tabs.tsx` (neu)
  - Postfach der Kiste in `apps/Mail.tsx`
  - Flags in `apps/Dateien.tsx`
  - Terminal: `caesar.line` mit sammelbaren Stellen, Leuchtschrift „ENTSCHLÜSSELT“
  - Hilfe-Panel: „Mail zeigen“
  - Bericht: Rückmeldung von Raptor
  - Rangübersicht und Overlay für Rang 4, CSS
- **Tests (neu):**
  - `engine/mission4.engine.test.ts`
  - `logic/crypto.test.ts`
  - `content/mission4.content.test.ts`, `content/mission4.story.test.ts`
  - `ui/mission4.ui.test.tsx`, `ui/mission4.integration.test.tsx`
  - Helfer `test/m4.ts`
  - Der Netzwerk-Test in `logic/net.test.ts` sucht jetzt auch nach `crypto.subtle`.

## Abweichungen vom Design, mit Begründung

1. **Netz-Texte gelten als erreichbar nur mit Netz-Befehl.**
   - Umgesetzt in `missionStart.ts`: Die Texte des Netzes zählen für den Lösungsdaten-Test nur dann als erreichbar, wenn `state.net` existiert *und* ein Netz-Befehl freigeschaltet ist.
   - Grund: Beim Direkteinstieg baut `connect kiste-pc` (A2) einen Netzzustand auf, obwohl Mission 4 keine Netz-Befehle hat (A9). Ohne die Änderung meldete der Test Lösungen aus Mission 3 („router dns …“), die man gar nicht zu sehen bekommt.
2. **`connect` setzt `crypto` bei jedem Verbinden**, auch mit dem ag-pc, sofern es `null` ist. Das ist harmlos (leere Listen) und hält den Reducer einfach.
3. **Der Schlüssel steht auf der Pinnwand-Karte.** Das Label der Karte `schluessel` enthält den Schlüssel als Text. So lässt er sich tippen, wenn man nicht mit „•••“ arbeitet. Im Terminal, im Verlauf, im Spielstand und im Export erscheint er nie (getestet). Die Karte lebt nur im Spielzustand als ID; den Text liefern die Inhaltsdaten.
4. **`setSettings` nimmt optional `now`.** Fehlt es, nimmt der Reducer `Date.now()`, weil die Phishing-Prüfung nach einem Stilwechsel einen Zeitstempel für Ereignisse braucht. Einstellungen und Hilfe-Panel übergeben `now` ausdrücklich.
5. **Sammelbare Stellen der Notiz hängen an der Ausgabe, nicht an den Dateizeilen.** Prüfsumme und Tresor-Satz sind nur in der Ausgabe von `caesar 7` sammelbar (Zeilenschlüssel `caesar.line`). Die Datei selbst bleibt Zeichensalat. Das entspricht R1, nur die technische Ablage ist anders.
6. **`entschluessele` prüft die Prüfsumme vor dem Verschlüsselt-Status.** Für die gefälschte Datei `webseite-backup-neu.kiste` (ohne Inhalt) kommt deshalb „Prüf erst die Prüfsumme.“ statt „ist nicht verschlüsselt“. Das passt besser zur Lektion.
7. **Postfach-Zähler „x von y“ nur im Stil user** (A7). Für Labor und Postfach gibt es zusätzlich eigene Live-Regionen mit Namen („Ergebnis“, „Meldung“).
8. **Kinderquelle zu Hashes** (A10): Einen Kinderartikel speziell zu Hashes gibt es nicht. Nachtrag 2026-12-13 siehe unten.
9. **Entfernte UI-Texte:** `end.note.3` und `rank.milestone.later` (Ausblick ohne „später“). Alte Tests wurden entsprechend angepasst.

## Angepasste alte Tests

- Version 8 → 9: `contracts`, `persistence`, `mission3.engine`
- Ende der Story `m3-flare` → `m4-neon`: `engine.test`, `mission2.integration`
- Mission-3-Abschnitt endet jetzt vor `m4-post`: `mission3.content`, `mission3.story`
- Meilenstein und Ausblick (`nach Mission 4`): `content`, `missionStart`, `ui`
- Lexikon jetzt mit 14 Artikeln; Missionsliste mit `m4`

Jede Anpassung bildet eine gewollte Änderung ab, keine Abschwächung.

## Offen

- **6.5 Manueller Durchlauf im Browser** (alle drei Stile, nur Tastatur, Screenreader-Stichprobe im Kryptolabor und im Postfach, Zeiten je Beat, Notiz in `docs/playtest.md`). Ich habe absichtlich keine Server gestartet. Bitte besonders prüfen:
  - Layout von Labor und Mail-App mit zweitem Postfach bei 1024 × 768, „Sehr groß“ und Rahmen
  - Lesbarkeit des Caesar-Rads
  - Dass das Leuchten von „ENTSCHLÜSSELT“ nach drei Pulsen aufhört
- Workflow-Folgeaufgaben aus `tasks.md`: Didaktik-Review, Lektorat, QA-Abnahme mit Playtest, Nachträge in `ARBEITSWEISE.md` und `ENTSCHEIDUNGEN.md`, Archivierung.

## Nachtrag 2026-12-13: Review-Funde behoben

Alle Prüfungen sind grün:
- `npx vitest run`: 40 Dateien, **1188 Tests**, zweimal ohne Flake
- `tsc -b`, `npm run build`, `openspec validate --strict`

**Lesebudget jetzt 895 von 900 Wörtern** (Chat 256, Check 89, sonst unverändert).

### Muss

- **M1 Chips und Hinweise mit Ordner.** Alle Chips und H2/H3-Texte von Mission 4 nennen jetzt `~/Uebergabe/…` bzw. `~/Downloads/…`. Die Pfade kommen aus der neuen Konstante `UEBERGABE_ARG` in `uebergabe.ts`.
  - Neuer generischer Test `src/content/hintChips.test.ts` für alle Missionen: Jeder Chip jeder Stufe wird zu Beginn seines Rätsels ausgeführt, aus den Durchspielen von M2, M3 und M4 im Stil user. Erwartet: kein „Pfad unbekannt“ und kein Fehlversuch.
  - Dazu ein Test, dass jedes Rätsel mit Chips vorkommt.
  - Für M4 zusätzlich: H3 löst `caesar`, `pruefsumme` und `gruss` auch aus dem v8-Stand, und jeder Chip steht wörtlich in seiner Hinweisstufe.

### Soll

- **S1 Schlüssel erst nach der Wahl.** `entschluessele` nimmt einen Schlüssel, getippt oder „•••“, erst an, wenn die Karte `schluessel` auf der Pinnwand liegt (gesetzt durch die Wahl „Telefon“). Vorher kommt „Der Schlüssel liegt noch bei Herrn Okafor. Wie soll er zu uns kommen?“, ohne Fehlversuch. Regressionstest steht in Story und Logik.
- **S2 Maskierung überall.** `runCommand` ersetzt jedes Vorkommen des Schlüssels in der Eingabe durch „•••“, ohne Beachtung der Schreibweise (`hideKey`), bevor Echo, Verlauf und Ausführung entstehen. Ein getippter richtiger Schlüssel wirkt damit wie „•••“, also nur mit Karte.
  - Tests decken ab: zwei Teile, vertauschte Argumente, `cat`, Pipe in Kleinschreibung, vor der Wahl, unbekannter Befehl.
  - Geprüft wird jeweils, dass der Schlüssel weder im Verlauf noch in den Zeilen noch in `saveLocal` steht.
- **S3** „ENTSCHLÜSSELT“ im Terminal nutzt `glow3` (drei Pulse). Der Test prüft jetzt `glow3` und schließt `glow` aus. Die Banner aus M2 und M3 bleiben unverändert.
- **S4 Live-Region im Labor mit Lernsatz.**
  - Häufigkeit: „Häufigster Buchstabe: L.“
  - Caesar: „Verschiebung 7: Der Text ist lesbar.“ bzw. „… noch Zeichensalat.“
  - Prüfsumme ohne Vergleich: „Prüfsumme: 4B7D-2E90.“
  - Die UI-Tests prüfen den Wortlaut.
- **S5 Lösungsdaten-Test sieht Dateien.** `reachableTexts` nimmt jetzt alle sichtbaren und zugänglichen Dateien des verbundenen Rechners auf, auch versteckte, mit Flags. Der Test fand damit sofort `192.0.2.53` und `10.0.0.53` im Direkteinstieg M4.
  - Fix: Der Ordner `~/Notizen` auf dem kiste-pc trägt das Flag `mail.action:kiste-anfrage`. Wer Mission 3 angenommen hat, sieht ihn wie bisher, auch aus alten v8-Ständen, denn das Flag steht in jedem M3-Stand. Beim Direkteinstieg in M4 fehlt er.
  - Mission 3 verbindet erst mit diesem Flag, dort ändert sich also nichts.
  - Abweichung 1 (Netztexte nur mit Netz-Befehl) bleibt. Die Begründung gilt nur für Netzausgaben, Dateien prüft der Test jetzt selbst.
- **S6** Browser-Durchlauf und Kinderquelle übernimmt der Orchestrator.

### Browser-Befunde

- **B1** Das Rad steckt in einer Hülle mit `aria-hidden`. Das SVG ist ebenfalls `aria-hidden`, mit `role="presentation"`. Ein Test stellt sicher, dass kein Ring-Buchstabe im Zugänglichkeitsbaum steht. Gleichwertig ist „A wird zu …“, jetzt auch als `aria-valuetext` des Drehfelds.
- **B2 Rad und „caesar alle“ lesbar.**
  - Rad: neue Geometrie (viewBox 200, innerer Ring r = 56) und Schrift 10 bzw. 12 Einheiten statt 7, Breite bis 12 rem. Ein Test prüft den Platz je Buchstabe (mindestens 1,2 Zeichenbreiten) und die Abstände der Ringe.
  - `caesar alle` zeigt bei „Groß“ und „Sehr groß“ eine Verschiebung je Zeile, im Terminal und im Labor.
- **B3 Tipp neben der Icon-Fläche.** Der Tipp steht jetzt rechts neben der Icon-Fläche, auf Höhe des Ziels, mit Pfeil nach links. Ist das Display zu schmal, steht er wie bisher unter dem Ziel. Die reine Funktion `tipPlacement` ist getestet.
  - Der bestehende Notebook-Test war absichtlich auf die alte Lage geschrieben und prüft jetzt die neue.

### Kann (15)

Umgesetzt, jeweils mit Test:
1. Dieselbe echte Mail zählt nur einmal als Fehlversuch. Die Live-Region sagt die Erklärung beim zweiten Mal erneut an (erst leeren, dann setzen).
2. Bei einer schon als abweichend geprüften Datei sagt `entschluessele` „Die Prüfsumme passt nicht. Diese Datei öffnen wir nicht.“ statt „Prüf erst …“ (neuer Zeilenschlüssel `decrypt.mismatch`).
3. `setSettings` hat `now` als Pflichtfeld, ohne Rückfall auf `Date.now()`. Damit ist Abweichung 4 erledigt.
4. Im Drehfeld wendet Enter an, und `aria-valuetext` lautet „3, A wird zu D“.
5. Die Häufigkeitstabelle kommt aus der eigenen Ausgabe, nicht aus der aktuellen Dateiauswahl.
6. Der Reiter „Schlüssel“ zeigt nur geprüfte Dateien und hat eine eigene Auswahl.
7. Beim Öffnen einer Mail im Postfach springt der Fokus auf die Überschrift der Detailansicht.
8. „Mail zeigen“ öffnet die Mail-App im Reiter „Postfach der Kiste“ (neue Brücke `showKisteInbox`).
9. `mail.kiste.blocked` verweist auf „Linkziel zeigen“.
10. Die CSS-Tests lesen `styles.css` von der Platte (wie `theme.test.ts`), ohne `if (css)`. Wichtig: Die alten `import.meta.glob`-Prüfungen waren tatsächlich leer, weil Vitest CSS leer ausliefert. Das betrifft auch `mission3.ui.test.tsx` 5.5. Dort habe ich nichts geändert, es ist ein Folgepunkt.
11. Didaktik:
    - Kiwi und Lexikon sagen jetzt „Ein echter Dienst braucht/fragt … nie per Mail“, statt die Mail-Regel aus dem Hash abzuleiten.
    - Der Check zeigt das Linkziel „Maus darüber, am Handy lange drücken“.
    - Das Handbuch hat in der Vertiefung den Satz zum Handy.
12. Die R5-Antwort (a) lautet „Er mailt ihn uns“, Kiwis Antwort ist angepasst.
13. Rad und `caesar alle`: siehe B2.
14. `n` in Krypto-Zeilen ist streng dezimal (`1e0`, `0x1`, `01` werden verworfen).
15. Der Testtitel lautet jetzt „Migration v7 → aktuell“.

Bewusst nicht umgesetzt:
- **Kann 14, zweiter Teil:** Die Ladeprüfung der Krypto-Zeilen beachtet keine Flags. `sanitizeTermLine` kennt den Spielstand nicht, und ein manipulierter Stand zeigt höchstens Kiwis Gruß als Text, ohne Wirkung (kein Ereignis, keine Karte). Kosten und Nutzen passen nicht.
- **Kann 8, zweiter Teil:** „Mail zeigen“ öffnet nicht gleich die erste unmarkierte Phishing-Mail. Das nähme die Prüfung vorweg, H3 nennt die Mails ohnehin.

### Lexikon (Nachtrag Orchestrator)

- Kinderquelle im Artikel „Hashes und Prüfsummen“ ist jetzt Internet-ABC „Passwort“ statt „E-Mail“. Einen Kinderartikel zu Hashes gibt es bei Internet-ABC und Klexikon nicht (404).
- Am 2026-12-13 hat der Orchestrator alle Links der Mission-4-Artikel geprüft, alle liefern HTTP 200: Wikipedia „Prüfsumme“, „Hashfunktion“ und „Kryptographische Hashfunktion“, Klexikon „Geheimschrift“, Internet-ABC „Phishing“ und „Cybergrooming“, BSI „Passwortdiebstahl durch Phishing“.
- `checkedAt` ist dort auf 2026-12-13 gesetzt. Der Vermerk steht auch in `tasks.md` (4.11).

### Weiter offen

- 6.5 Manueller Durchlauf (Orchestrator).
- Leere CSS-Prüfungen in `mission3.ui.test.tsx` (siehe Kann 10).

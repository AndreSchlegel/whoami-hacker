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
8. **Kinderquelle zu Hashes weiter offen** (A10). Als Kinderquelle dient Internet-ABC „E-Mail“, dazu kommen drei Wikipedia-Links. Prüfdatum ist der 2026-12-12, übernommen aus der Linkprüfung in design.md (in dieser Umsetzung gab es keinen Netzzugriff).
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
- Kinderquelle zu Hashes (siehe Abweichung 8).
- Workflow-Folgeaufgaben aus `tasks.md`: Didaktik-Review, Lektorat, QA-Abnahme mit Playtest, Nachträge in `ARBEITSWEISE.md` und `ENTSCHEIDUNGEN.md`, Archivierung.

# Review Mission 4 „Geheimbotschaften“

- **Branch:** `worktree-agent-a3fb7846228a72da5`, Diff `main...HEAD` (7 Commits, 65 Dateien, +4508/−132)
- **Worktree:** `/Users/andre/Workspace/hacker-school/.claude/worktrees/agent-a3fb7846228a72da5`
- **Change:** `openspec/changes/add-mission-4-geheimbotschaften/`
- **Reviewer:** lesend, keine Änderungen im Repo. Datum 2026-12-13.

## Prüfläufe

- `npx tsc -b`: grün.
- `npx vitest run`: 39 Dateien, alle grün (Exit 0).
- Eigene Probe-Tests liefen außerhalb des Repos, mit eigener Vitest-Konfiguration im Scratchpad (`probe/*.test.ts`). Sie importieren `src/test/m4.ts`, `fixtures/saveV8.ts` und `HINT_CHIPS` und spielen Sonderwege mit dem echten Reducer durch. Die Ergebnisse stehen bei den Funden.

## Gesamturteil

Die Umsetzung ist sorgfältig und nimmt die Lehren aus Mission 3 sichtbar auf:
- Die Flags `m4.hash.open` und `m4.key.open` sowie die Sichtbarkeit von Dateien per Flag verhindern, dass Rätsel vor ihrem Beat gelöst werden.
- Nachschlagen läuft konsequent über `Map` bzw. `hasOwn`.
- `Tabs.tsx` bringt Roving-Tabindex und Pfeiltasten.
- Die Ausgabe der eigenen Labor-Aktion bleibt erhalten, auch wenn danach im Terminal getippt wird.
- Der Spielstand v9 ist streng validiert.

Es gibt **einen Muss-Fund**: Die Lösungs-Chips und die Hinweistexte H2 und H3 nennen Dateien ohne Ordner. Vom Startordner aus ergeben sie „Pfad unbekannt“ und zählen als Fehlversuch. Dazu kommen **sechs Soll-Funde**. Zwei davon gehören zur Fehlerklasse aus M3 „Aktion vor ihrem Beat bzw. am Lernschritt vorbei“ und „Lücke im generischen Test“. Hinzu kommen eine Lücke in der Schlüssel-Maskierung, das endlose Leuchten im Terminal, eine Live-Region, die nicht der Spec entspricht, und der offene manuelle Durchlauf.

---

## Muss

### M1 Lösungs-Chips und Hinweise H2/H3 funktionieren vom Startordner aus nicht

**Fundstellen:**
- `src/content/de/texts.ts:649-653` (`HINT_CHIPS`):
  - `haeufigkeit notiz-technik-ag.txt`
  - `caesar alle notiz-technik-ag.txt`
  - `caesar 7 notiz-technik-ag.txt`
  - `pruefsumme webseite-backup.kiste 4B7D-2E90`
  - `entschluessele webseite-backup.kiste •••`
  - `caesar alle gruss-von-kiwi.txt`
  - `caesar 11 gruss-von-kiwi.txt`
- `src/content/de/texts.ts:599-627` (`HINTS` H2/H3 von `caesar`, `pruefsumme`, `gruss`): dieselben Eingaben ohne Ordner.
- `src/engine/reducer.ts` (`connect`): Der Pfad nach `connect kiste-pc` ist `/home/kiste`. Die Dateien liegen in `~/Uebergabe/`.

**Nachweis per Probe, in allen drei Stilen und auch aus allen drei v8-Ständen (cwd `/home/kiste`):**

| Chip | Ergebnis |
|---|---|
| `caesar 7 notiz-technik-ag.txt` | `path.unknown`, Fehlversuch 1 |
| `haeufigkeit …`, `caesar alle …` | `path.unknown`, Fehlversuch 1 |
| `pruefsumme webseite-backup.kiste 4B7D-2E90` | `path.unknown`, Fehlversuch 1 |
| `pruefsumme ~/Downloads/…` | funktioniert (einziger Chip mit vollem Pfad) |
| `entschluessele webseite-backup.kiste •••` | `path.unknown`, Fehlversuch 1 |
| `caesar 11 gruss-von-kiwi.txt` (und `alle`) | `path.unknown`, Fehlversuch 1 |

**Folgen:**
- Ein Kind, das im Stil user nicht weiterkommt, bekommt in H3 die Lösung als Chip. Wer den Chip nutzt, bekommt eine Fehlermeldung und einen weiteren Fehlversuch. Damit bricht die Hilfe genau dort, wo sie gebraucht wird.
- `path.unknown` schlägt nichts vor, weil `suggestName` nur im aktuellen Ordner sucht.
- Kein Softlock, denn Kryptolabor und `cd Uebergabe` funktionieren. Die Hinweis-Leiter ist für Terminal-Spieler:innen aber kaputt.
- Der Test in `mission4.content.test.ts:270` prüft nur, dass es Chips gibt, nicht, ob sie funktionieren. Die Hilfsfunktion `M4_INPUT` benutzt dagegen `Uebergabe/…`. Deshalb ist der Fehler nicht aufgefallen.

**Fix:**
- Alle Chips und H2/H3-Texte auf `~/Uebergabe/<datei>` umstellen, analog zu `~/Downloads/…`.
- Neuer Test: Jeder Chip von Mission 4 wird im Zustand zu Beginn seines Beats mit `term4` ausgeführt (Direkteinstieg und v8-Stand). Erwartet: kein `path.unknown`, kein Fehlversuch, und H3 erfüllt das `until` des Beats bzw. erzeugt `caesar.read:gruss`.
- Den Test am besten generisch auch für M2 und M3 schreiben.

---

## Soll

### S1 Schlüssel ohne die Wahl in R5 nutzbar: Der Lernschritt „zweiter Weg“ wird übersprungen (`src/logic/cryptoCommands.ts:122-135`, `src/content/de/story.ts:622-631`)

- `entschluessele` prüft nur `m4.key.open` und `verified`. Ein getippter Klartext-Schlüssel wirkt auch dann, wenn die Karte `schluessel` noch nicht auf der Pinnwand liegt.
- **Probe:** Im Beat `m4-schluessel` vor jeder Wahl eingegeben: `entschluessele Uebergabe/webseite-backup.kiste MOND-KICKER-TEE-42`. Ergebnis:
  - `decrypt.ok:backup`, der Beat springt nach `m4-bericht`.
  - `clues` bleibt `[]`.
  - Im Chat bleibt die Frage mit allen drei Antworten offen. Wählt man später „Telefon“, passiert nichts mehr, weil die `on`-Handler nur in `m4-schluessel` gelten.
- **Voraussetzung:** Man kennt den Schlüssel schon, etwa aus einem früheren Durchlauf. „Mission wählen“ lädt ausdrücklich zum Wiederholen in einem anderen Stil ein (`end.note.4`). Es ist dieselbe Fehlerklasse wie M1 in Mission 3 (Wirkung vor dem eigenen Lernschritt), nur schwerer auszulösen.
- **Fix:**
  - Jede Schlüssel-Eingabe (auch `•••`) setzt die Karte `CLUE_KEY` bzw. ein Flag voraus, das `choice:m4-schluessel-telefon` setzt (z. B. `m4.key.received`).
  - Vorher antwortet das Spiel „Der Schlüssel liegt noch bei Herrn Okafor. Wie soll er zu uns kommen?“, ohne Fehlversuch und ohne `decrypt.wrong`.
  - Regressionstest „Schlüssel getippt vor der Wahl“ in `mission4.story.test.ts`.

### S2 Schlüssel-Maskierung lückenhaft: Klartext landet in Verlauf, Zeilen und Spielstand (`src/logic/cryptoCommands.ts:170-179`, `maskSecret`)

`maskSecret` maskiert nur das dritte Token, und auch nur bei mindestens drei Tokens. Per Probe bleibt der Schlüssel in diesen Fällen in `terminal.history` und `terminal.lines` stehen, also auch im localStorage:
- `entschluessele MOND-KICKER-TEE-42`: zwei Tokens. Zusätzlich steht er in `crypto.usage`.
- `entschluessele MOND-KICKER-TEE-42 Uebergabe/webseite-backup.kiste`: Argumente vertauscht. Maskiert wird die Datei. Der Schlüssel steht in `history` und in `path.unknown` mit `name=<Schlüssel>`.
- `cat MOND-KICKER-TEE-42` und andere Befehle.

Der Export-Code enthält das Terminal nicht und ist deshalb sauber (Test 6.4). D11 und die Spec verlangen aber, dass der Schlüssel nie in Verlauf oder Zeilen gespeichert wird.

**Fix:**
- In `runCommand` jedes Vorkommen von `BACKUP_KEY` im gesamten Eingabetext durch `•••` ersetzen (ohne Beachtung der Schreibweise), bevor `echo` und `history` entstehen und bevor Parameter in Zeilen gelangen.
- Das ist unabhängig von Befehl und Position und hält trotzdem die Eingabe-Semantik: `•••` steht dann für die Karte bzw. wird nach S1 abgelehnt.
- Probe-Fälle als Test ergänzen (`engine/mission4.engine.test.ts:254` deckt nur die normale Reihenfolge ab).

### S3 „ENTSCHLÜSSELT“ leuchtet im Terminal endlos (`src/ui/apps/Terminal.tsx:56-58`, `src/ui/styles.css:320`)

- Das Terminal rendert `crypto.hack` mit der Klasse `glow`, also `animation: glow 2s infinite`. Nur das Kryptolabor nutzt `glow3`.
- Die Spec (`crypto-lab`, „Ruhiger Hack-Effekt“) und D4 verlangen höchstens drei Pulse.
- Der Test `mission4.ui.test.tsx:235` schreibt `glow` sogar fest.
- Bei „Effekte aus“ und `prefers-reduced-motion` greift die globale Regel, das ist korrekt.
- **Fix:** Für `crypto.hack` im Terminal `glow3` verwenden und den Test auf `glow3` umstellen. Optional für `hack` und `net.hack` angleichen.

### S4 Live-Region im Labor erfüllt das Spec-Szenario „Häufigster Buchstabe: L.“ nicht (`src/ui/apps/Kryptolabor.tsx:134-141`, `RESULT_KEYS` Zeile 26)

- Bei `haeufigkeit` und `caesar <n>` sagt die Live-Region nur „Fertig, das Ergebnis steht unter ‚Ausgabe‘.“
- Die Spec (`crypto-lab`, Szenario „Häufigkeit mit Screenreader“) verlangt den Satz „Häufigster Buchstabe: L.“
- Für Screenreader-Nutzer:innen ist das genau der Lernschritt. Ohne Ansage müssen sie in die Tabelle navigieren.
- **Fix:**
  - `liveSentence` erzeugt bei `freq.row` „Häufigster Buchstabe: {letter}.“
  - Bei der richtigen Caesar-Verschiebung kommt z. B. die erste entschlüsselte Zeile bzw. „Lesbar!“.
  - Den UI-Test 5.5 entsprechend schärfen.

### S5 Generischer Lösungsdaten-Test blind für das Dateisystem des verbundenen Rechners: M3-Lösungen in M4 lesbar (`src/logic/missionStart.ts:85-104`, `src/content/de/kiste.ts:229, 234`)

- `reachableTexts` berücksichtigt bei `dateien` und `terminal` keine Dateiinhalte des verbundenen Rechners.
- Nach „Auftrag annehmen“ im Direkteinstieg M4 ist `kiste-pc` verbunden, und Dateien sowie `cat` sind frei.
- `~/Notizen/anbieter.txt` zeigt `192.0.2.53` und `~/Notizen/technik-ag.txt` zeigt `10.0.0.53`. Beide sind Lösungsmarker von M3 (`KISTE_SOLUTION_MARKERS`).
- Die Prüfung „Keine Lösungsmarker aus M1–M3 im Startprofil von M4“ ist damit formal grün, sachlich aber nicht erfüllt.
- Abweichung 1 des Dev-Berichts (Netztexte nur mit Netz-Befehl) ist für sich vertretbar. Die Begründung „man bekommt sie gar nicht zu sehen“ trifft auf die Notizen aber nicht zu.
- **Fix:**
  - `reachableTexts` um die sichtbaren Dateizeilen von `state.remote` erweitern (`listDir` bzw. `readFile` mit Flags, rekursiv, nur bei Zugriff `full`).
  - Danach bewusst entscheiden: die M3-Notizen beim Direkteinstieg M4 per Flag ausblenden, z. B. nur sichtbar ohne `start.direct:m4` bzw. mit einem M3-Flag. Oder sie mit Begründung in `DELIBERATELY_VISIBLE.m4` aufnehmen. Der Spoiler ist mild, weil `router` den Anbieter-DNS in M3 ohnehin zeigt. Er soll aber eine Entscheidung sein und kein blinder Fleck.

### S6 Manueller Durchlauf 6.5 offen (Dev-Bericht „Offen“)

- Es gab weder einen Browser-Sichttest noch einen Durchlauf nur mit Tastatur, eine Screenreader-Stichprobe im Labor und im Postfach oder eine Zeitmessung. Die Layout-Aussagen beruhen nur auf CSS-Regex-Tests.
- Die Kinderquelle zu Hashes ist offen (A10). Die Links wurden aus der Prüfung in design.md übernommen und in der Umsetzung nicht erneut abgerufen.
- **Fix:** Vor dem Merge nachholen, wie bei M3 (S4 dort), mit Notiz in `docs/playtest.md`. Besonders prüfen: Kann 9 und 13 unten sowie, ob der Hinweis-Knopf „Mail zeigen“ hilft (Kann 8).

---

## Kann (15)

1. **Echte Mail mehrfach markieren zählt jedes Mal als Fehlversuch** (`src/engine/reducer.ts` `mailMark`, `src/ui/apps/Mail.tsx` `mark`).
   - Dreimal „Rechnung“ ergibt `fails 3` (Probe).
   - Die Live-Region sagt den gleichen Satz nicht erneut an, weil sich ihr Text nicht ändert.
   - Vorschlag: Pro Mail nur einmal zählen, z. B. mit `mail.kept:<id>` als Flag-Prüfung vor `fail`. Die Live-Region vor dem Setzen kurz leeren.
2. **„Prüf erst die Prüfsumme.“ auch nach geprüfter Abweichung** (`cryptoCommands.ts:127-129`, Abweichung 6).
   - Für `webseite-backup-neu.kiste` bzw. `-alt` stimmt der Satz nicht mehr, wenn die Spieler:in schon „stimmt nicht überein“ gesehen hat.
   - Besser: Bei `hash.diff:<id>` als Flag „Die Prüfsumme passt nicht. Diese Datei öffnen wir nicht.“
3. **`setSettings` mit optionalem `now` und `Date.now()` im Reducer** (`reducer.ts:29, 277`).
   - `GameContext.act` hängt `now` immer an (`GameContext.tsx:44`). Die ausdrücklichen `now` in `Settings.tsx` und `HintPanel.tsx` sind deshalb überflüssig, und der Rückfall greift nur in Tests.
   - Vertretbar, aber unnötig unrein. Besser: `now` als Pflichtfeld, kein Rückfall.
4. **Drehfeld** (`Kryptolabor.tsx:65-93`):
   - Enter wendet nicht an. Das Spec-Szenario „Pfeiltasten … und Enter“ verlangt das wörtlich.
   - Es fehlt `aria-valuetext` (z. B. „7, A wird zu H“). „A wird zu H“ ist nicht mit dem Drehfeld verknüpft.
5. **Häufigkeits-Tabelle folgt der aktuellen Auswahl statt dem ausgeführten Befehl** (`Kryptolabor.tsx:196`). Wechselt man nach „Buchstaben zählen“ die Datei, passt die Tabelle nicht mehr zur „Ausgabe“.
6. **Prüfsumme und Schlüssel teilen sich die Dateiauswahl** (`Kryptolabor.tsx:151, 293`). Wer zuletzt `webseite-backup-neu.kiste` geprüft hat, sieht im Reiter „Schlüssel“ diese Datei vorgewählt und bekommt „Prüf erst die Prüfsumme.“ Besser: Der Reiter „Schlüssel“ zeigt nur verifizierte Dateien.
7. **Postfach: Fokus bleibt beim Öffnen in der Liste** (`Mail.tsx` `open`). Im Stil root sind das bis zu 7 Tab-Schritte bis zur Detailansicht. Das ist dieselbe Klasse wie Kann 5 in M3. Vorschlag: Fokus auf die Überschrift der Detailansicht (`tabIndex=-1`).
8. **„Mail zeigen“ öffnet „Mein Postfach“** (`HintPanel.tsx:158-162`, `Mail.tsx` `useState<Box>('own')`). Die H3-Hilfe im Stil user landet im falschen Reiter. Vorschlag: per Bridge den Reiter „Postfach der Kiste“ und die erste unmarkierte Phishing-Mail öffnen.
9. **`mail.kiste.blocked` verweist nicht auf „Linkziel zeigen“** (`ui.ts`). Die Spec (mailbox-review, Szenario „Link geklickt“) verlangt den Verweis. Ergänzung: „… Nutz ‚Linkziel zeigen‘.“
10. **CSS-Tests mit `if (css)`** (`mission4.ui.test.tsx:226ff., 467ff.`): Liefert `import.meta.glob` nichts (Pfad geändert), laufen die Tests ohne jede Prüfung grün. Besser: `expect(css).not.toBe('')`.
11. **Didaktik-Feinschliff** (`texts.ts`):
    - `kiwi.m4.hashpw` und `realLife` im Lexikon: „Deshalb fragt kein echter Dienst per Mail danach“ ist als Begründung schief. Der Hash erklärt, warum ein Dienst dein Passwort nicht kennt, nicht, warum er nicht per Mail fragt. Vorschlag: „… Er braucht es nie per Mail.“
    - `check.botschaften.absender` und Handbuch: „Maus über den Link“. Für die vielen Handy-Nutzer:innen fehlt „am Handy: lange drücken, nicht tippen“, mit dem Zusatz, dass man das zusammen mit einer erwachsenen Person ansieht.
12. **R5-Antwort (a) „dieselbe Mail wie das Backup“** (`texts.ts` `choice.m4-schluessel-mail`): Das echte Backup kam nie per Mail. Klarer wäre: „Er mailt ihn uns.“ bzw. „Er legt ihn in den Ordner Uebergabe.“
13. **Lesbarkeit bei „Sehr groß“**:
    - `caesar alle` erzeugt bis zu 58 Zeichen Monospace je Zeile. Bei 22 px und Fensterbreite von ca. 680 px Inhalt bricht das um (`.krypto-output` mit `pre-wrap`), und die Zweispalten-Tabelle zerfällt.
    - Die Buchstaben des Rads sind bei Standardgröße ca. 8 px (`font-size: 7px` in viewBox 120 auf 9 rem). Das Rad ist zwar `aria-hidden`, für Sehende aber kaum lesbar.
    - Vorschlag: `caesar alle` einspaltig oder mit Zeilenumbruch je Verschiebung; Rad-Schrift ≥ 9 px in der viewBox.
14. **Ladeprüfung der Krypto-Zeilen ignoriert Flags** (`cryptoCommands.ts` `cryptoLineValid`/`lineFile`):
    - Ein manipulierter Stand kann eine `caesar.line` für `gruss-von-kiwi.txt` vor `m4.challenge` mitbringen. Sie wird dann als Klartext angezeigt.
    - `n` ist nicht streng geprüft (`1e0`, `0x1` gehen durch). Wirkung nur kosmetisch.
    - Vorschlag: `n: /^\d{1,2}$/` und `visiblePath` mit den geladenen Flags.
15. **Test-Titel** `mission3.engine.test.ts:151` „Migration v7 → v8“ erwartet jetzt Version 9. Inhaltlich korrekt, aber der Titel sollte „v7 → aktuell“ heißen.

---

## Geprüft ohne Befund

**Beats und Reihenfolge:**
- `m4-post` → `m4-neon` wie D4.
- Die Freischaltungen liegen jeweils im eigenen Beat:
  - Caesar und Häufigkeit mit dem Auftrag
  - `pruefsumme` und `m4.hash.open` in Beat 3
  - `m4.postfach` in Beat 4
  - `entschluessele` und `m4.key.open` in Beat 6
  - Bericht und `m4.challenge` in Beat 7
- Per Probe belegt:
  - Vergleichen vor Beat 3 ergibt `notYet`.
  - Markieren vor Beat 4 bzw. unsichtbarer Mails und `__proto__` ändert nichts.
  - `gruss` ist vor Beat 7 „Pfad unbekannt“.
  - Nach dem Abschicken des Berichts löst `gruss` keine Reaktion mehr aus.
- Kein Softlock je Stil: Notiz, Prüfsumme und Postfach sind in user, admin und root lösbar. Ein Stilwechsel prüft `phish.done` neu. Probe root → user mit 2 Markierungen ergibt `m4-grenze`. Bei user → root bleibt das Rätsel offen.
- Der Direkteinstieg ist bis Neon lösbar (6.2).

**Krypto-Zustand und Reducer:**
- `applyCrypto` übernimmt nur Zustände, die `validCryptoState` besteht: bekannte IDs, keine Doppelten, Länge begrenzt, `decrypted ⊆ verified`.
- Fehlversuche gibt es genau bei `decrypt.wrong` und `mail.kept:*`, höchstens einen je Eingabe. Die Wissensfragen in R5 zählen über `fail`. Grenz-Wahlen, `hash.*`, `caesar.try`, `mail.blocked` und `cmd.blocked` zählen nicht.
- `connect` ist idempotent, das reparierte Netz aus M3 bleibt erhalten.
- Der Effekt `clue` ist idempotent, über `hasOwn` abgesichert und begrenzt.

**Spielstand v9:**
- Die Migration 8→9 setzt `crypto: null`.
- `cryptoState` lehnt Fremdes ab.
- `cwd` in einem unsichtbaren Ordner wird auf Home gesetzt.
- `CRYPTO_LINE_PARAMS` und `cryptoLineValid` prüfen Datei, Zeile und Werte.
- Der Export enthält kein Terminal und keinen Schlüssel (Test 6.4, Probe: der Zustand enthält nach dem Entschlüsseln per Karte keinen Klartext).
- Fixtures aus einem echten Durchspiel. Alle drei kommen mit cwd `/home/kiste` in `m4-post` an.

**Härtung:** `Map` bzw. `hasOwn` in `uebergabe.ts`, `postfach.ts`, `cryptoCommands.ts` (`HANDLERS`, `hostOf`, `CRYPTO_VALUE_CHECKS`, `marks`), im Reducer (`clue`) und in `BLOCKED` (`hashcat`, `john`). Eingaben werden auf 64 Zeichen gekürzt, die Verschiebung strikt geprüft, der Wert per Regex.

**Kein Freitext:** Im Labor gibt es nur das Wertfeld. Es nimmt ausschließlich Hex-Ziffern und Bindestrich an (`CHECKSUM_RE`, `maxLength 9`). Die Vorführung arbeitet nur mit Knöpfen, der Schlüssel kommt nur über die Karte.

**Kein Netzwerk:** Der statische Test schließt jetzt auch `crypto.subtle` aus. Links und Anhänge sind Knöpfe ohne Navigation. Alle Adressen enden auf `.example` bzw. `.test`. „Netzwelle“ ist erfunden, es gibt keine Logos.

**CSP:** `style={{ width }}` für Balken wird per CSSOM gesetzt. Dafür gibt es Präzedenzfälle, deshalb ist es mit `style-src 'self'` verträglich. Kein Inline-Skript, keine externen Ressourcen.

**Sachliche Korrektheit:**
- Caesar: 25 Verschiebungen, Beispiel E→H = 3 korrekt.
- Häufigkeitsanalyse: über 1000 Jahre alt.
- Notiz: E ist eindeutig am häufigsten (Inhaltstest).
- Kerckhoffs 1883 korrekt.
- 2¹²⁸ ≈ 3,4·10³⁸ = 340 Sextillionen, „länger als das Universum alt“ und „mehr als Sandkörner“ stimmen.
- Hash als Einbahnstraße, Kollisionen erwähnt, SHA-256 hat 64 Zeichen.
- Prüfsumme „vereinfacht“ benannt.

**Phishing-Merkmale:** Es gibt vier Zeichen, und „ein Zeichen allein reicht nicht“ ist mit der Mail `uebung` belegt. Doppelgänger-Adresse (`klste`), Linktext und Linkziel sind getrennt.

**Transfer:** Der Check bezieht sich auf das eigene Postfach, mit einer erwachsenen Person, „kein Grund für Ärger“, und es wird nichts gespeichert.

**Leitplanken:**
- Herr Okafor fragt nur offen.
- Raptor zieht in allen vier Wegen selbst die Grenze (Stopp bzw. „Gut so“) und gibt auch die Rückmeldung zu „fluten“.
- „lahmlegen“ setzt nur ein Flag und belohnt nichts. Danach stehen nur (b) und (c) zur Wahl.
- § 202a und § 303b stehen in Handbuch und Lexikon.
- Kein Erwachsener fordert zu Verbotenem auf. Die Gutschein-Mail ist als Phishing einer Fälschung „Herr Okafor“ gekennzeichnet.

**Abschluss:** Es gibt ein Overlay. `end.note.4` kommt ohne Datum, ohne „bald“ und ohne Teaser aus. Die Rangübersicht sagt „höchster Rang“ ohne Ausblick.

**Gendern:** Durchgehend mit Doppelpunkt (Absender:innen, Betrüger:innen, Betreiber:innen, Freund:innen, NACHFOLGER:INNEN). „Benutzer:“ in `login-liste.txt` ist eine technische Feldbezeichnung und vertretbar.

**Startprofil:** Bezogen auf Handbuch, Mails, Chat und Terminal-Texte ist es sauber (generischer Test). Einschränkung siehe S5.

**Barrierefreiheit:**
- Gemeinsame `Tabs`-Komponente mit Roving-Tabindex, Pfeiltasten, Pos1 und Ende sowie `aria-controls` und `aria-labelledby`. Damit ist S2 aus M3 behoben.
- Das Drehfeld hat `aria-valuemin`, `aria-valuemax` und `aria-valuenow`.
- Rad und Balken sind `aria-hidden`, dazu gibt es eine gleichwertige Tabelle mit `caption`.
- Postfach:
  - Escape gibt den Fokus an den Listeneintrag zurück.
  - Der Markier-Knopf bleibt fokussiert, mit `aria-pressed`.
  - Die Live-Region sagt einen Satz.
  - Das Linkziel wird per `aria-live` eingeblendet.
- Die Ausgabe zeigt genau den Block der eigenen Aktion, über Objekt-Identität der Zeilen. Damit ist S5 aus M3 behoben.

**Layout (CSS-Beurteilung 1024 × 768, „Sehr groß“ = 22 px, Fenster ≈ `dw − 8rem`):**
- Labor:
  - Alle Bereiche nutzen `flex-wrap` und `min-width: 0`.
  - Das Rad ist `min(9rem, 40%)`.
  - Auswahlfelder haben `max-width: 100%`.
  - Die Ausgabe nutzt `pre-wrap` mit `overflow-wrap: anywhere`.
  - Kein waagerechtes Scrollen zu erwarten.
- Mail: Bis 64 rem Viewport ist die Liste `minmax(9rem, 35%)` breit, Adressen und Ziele brechen um. Das ist plausibel.
- Lesbarkeit: siehe Kann 13. Der Sichttest steht noch aus (S6).

---

## Fehlerklassen aus Mission 3 im Vergleich

| M3-Fund | M4 |
|---|---|
| M1 Aktion vor ihrem Beat (DNS vor der Grenze) | Systematisch gelöst (Flags je Beat, Tests). Rest: Schlüssel vor der Wahl in R5 (**S1**) |
| S1 Fokus-Rückgabe | Postfach gelöst, Labor ohne Detailansicht. Rest: Fokus beim Öffnen (Kann 7) |
| S2 Reiter ohne Pfeiltasten | gelöst (`Tabs.tsx`) |
| S3 Layout | CSS defensiv; Lesbarkeit `caesar alle` und Rad (Kann 13) |
| S4 6.5 offen | **wieder offen (S6)** |
| S5 Live-Region zeigt Fremdes oder zu viel | gelöst; neu: Inhalt entspricht nicht dem Spec-Satz (**S4**) |
| Kann 1 Fehlversuch-Zählung | ähnlich: wiederholtes Markieren einer echten Mail (Kann 1) |
| Kann 3 manipulierter Stand | `crypto` streng geprüft; kosmetisch Kann 14 |
| Kann 7 Testausnahme zu breit | neu: Test blind für Dateisystem (**S5**), CSS-Tests mit `if (css)` (Kann 10) |
| Hinweis-Chips nie ausgeführt | **neu: M1** |

## Abweichungen laut Dev-Bericht

1. **`missionStart` mit Netztexten nur bei Netz-Befehl:** vertretbar. In M4 gibt es weder Netzwerkkarte noch Netz-Befehle, die Netzausgaben sind also wirklich nicht erreichbar. Die Begründung reicht aber nicht für das Dateisystem (S5). `NET_COMMANDS` sollte sich aus derselben Quelle speisen wie die Handler (`NET_TARGET_COMMANDS` + `ipconfig`/`router`), damit ein künftiger Netz-Befehl nicht durchrutscht.
2. **`connect` setzt `crypto` auch beim ag-pc:** harmlos und vertretbar.
3. **Schlüssel im Label der Pinnwand-Karte:** vertretbar. R5 sieht ohnehin vor, dass Nyx ihn im Chat nennt. Gespeichert wird nur die ID. Weil man ihn dann abtippen kann, wiegen S2 und S1 schwerer.
4. **`setSettings` mit `Date.now()` als Rückfall:** funktional korrekt, aber unnötig. `act` liefert `now` immer mit. Besser als Pflichtfeld (Kann 3).
5. **Sammelbare Stellen hängen an der Ausgabe:** vertretbar und didaktisch stimmig. Die Datei bleibt Zeichensalat.
6. **Prüfsumme vor dem Verschlüsselt-Status:** im Grundsatz vertretbar. Die Meldung passt aber nicht, nachdem die Abweichung schon festgestellt wurde (Kann 2).
7. **Zähler nur in user, eigene Live-Regionen:** vertretbar.
8. **Kinderquelle zu Hashes offen:** vertretbar als bekanntes Risiko. Sie muss vor dem Archivieren erledigt sein (S6).
9. **`end.note.3` und `rank.milestone.later` entfernt:** vertretbar. `end.note.4` ist kürzer als D12, enthält aber kein Druckelement.

## Tests

**Angepasste Alttests, nicht aufgeweicht.** Jede Änderung bildet eine gewollte Inhaltsänderung ab:
- Version 9
- Story-Ende `m4-neon`
- Abschnitt M3 begrenzt bis vor `m4-post`
- Meilenstein „nach Mission 4“
- Zählerstände in Lexikon und Handbuch
- Missionsliste

Der M3-Overlay-Text verliert `end.note.3` korrekt. Die Prüfungen selbst bleiben gleich streng. Im Netzwerk-Test ist das Verbot sogar verschärft (`crypto.subtle`).

**Neue Tests sind breit und sinnvoll:**
- Story je Grenz-Weg und Stil
- „Nichts wirkt vor seinem Beat“
- Fehlversuche positiv und negativ
- v9 mit Manipulation
- Export ohne Schlüssel
- UI-Tastatur und Fokus
- `TIP_TARGET`
- Durchspiel ab v8 mit Neuladen

**Lücken:**
- Chips und Hinweise werden nie ausgeführt (M1).
- Schlüssel vor der Wahl (S1).
- Maskierung nur in der normalen Reihenfolge (S2).
- Der Test schreibt das endlose `glow` fest (S3).
- Die Live-Region wird nur auf „ein Satz“ geprüft, nicht auf den Inhalt (S4).
- Der generische Lösungsdaten-Test sieht keine Dateien (S5).
- Die CSS-Tests sind durch `if (css)` möglicherweise leer (Kann 10).

# Tasks

Arbeitsweise: test-first. Jede Aufgabe schreibt zuerst den fehlschlagenden Test, dann die Umsetzung.

Ablauf:
- Gruppe 1 legt die Verträge fest und kommt zuerst.
- Danach laufen die Gruppen 2 (`src/engine`), 3 (`src/logic`), 4 (`src/content/de`) und 5 (`src/ui`) parallel. Jede Gruppe ändert nur ihren Dateibereich und bringt ihre Tests mit.
- Gruppe 6 prüft nur die Integration.

Voraussetzung: Die Fragen F1–F5 (`docs/reviews/2026-12-12-plan-mission-4-fragen.md`) sind beantwortet. Bei abweichenden Antworten passt der Orchestrator vor Gruppe 4 design.md und die Specs an (design.md, „Open Questions“).

## 1. Verträge (eine Person, vor allen anderen)

- [x] 1.1 In `src/engine/types.ts` die neuen Werte und Typen anlegen, noch ohne Verhalten:
  - Werte: `Speaker` `kiwi`, `AppId` `kryptolabor`, `MissionId` `m4`
  - Typen: `CryptoState`, `GameState.crypto`, `FsNode.flag?`, `FsNode.blob?`, Effekt `{ type: 'clue'; id }`, `SAVE_VERSION` 9

  Prüfung: `npm run build` (tsc) läuft ohne Fehler, alle bestehenden Tests grün.
- [x] 1.2 Inhaltsschemata `MailboxDef` und `InboxMailDef`, die Ereignisnamen aus design.md D14/A5 als `CRYPTO_EVENTS` neben `NET_EVENTS` und die neuen Zeilenschlüssel des Terminals als Liste festlegen. Die Fehlversuchs-Ereignisse kommen als Konstante dazu, die der Reducer auch benutzt (Lehre aus Mission 3, Kann 6). Prüfung: Kompilier-Test mit je einem Beispielobjekt in `contracts.test.ts`, Build grün.

## 2. Engine (`src/engine`)

- [x] 2.1 `connect` auf den bereits verbundenen Host ändert nichts (Pfad, Prozesse, `net`), und `crypto` wird beim Verbinden auf den leeren Zustand gesetzt, falls es `null` ist. Prüfung: Unit-Tests für kiste-pc → kiste-pc (repariertes DNS bleibt), ag-pc → kiste-pc (wie bisher) und Direkteinstieg.
- [x] 2.2 Effekt `clue`: legt eine Pinnwand-Karte aus den Inhaltsdaten an, idempotent, unbekannte IDs werden ignoriert. Prüfung: Unit-Tests für zweimaliges Ausführen und für `__proto__`.
- [x] 2.3 `terminalRun` übernimmt `crypto` aus dem Terminal-Ergebnis, nur mit bekannten IDs und Grenzen aus `limits.ts`. Prüfung: Unit-Tests für `verified`, `decrypted` und Grenzwerte.
- [x] 2.4 Reducer-Aktion `mailMark { id }`:
  - nur sichtbare Mails des Postfachs (Stil beachten)
  - Phishing → `marked` und `mail.marked:<id>`, danach `phish.done`, falls alle sichtbaren markiert sind
  - echte Mail → `mail.kept:<id>`, Fehlversuch, keine Änderung
  - die Aktion `settings` prüft `phish.done` nach einem Stilwechsel erneut

  Prüfung: Unit-Tests für Phishing, echte Mail, doppelt, unsichtbare Mail, `__proto__` sowie den Stilwechsel user → root mit offenem Rätsel.
- [x] 2.5 Fehlversuche: `decrypt.wrong`, `mail.kept:*`, `path.unknown`, `choice:m4-schluessel-mail` und `choice:m4-schluessel-alle` zählen. Nicht zählen `caesar.try`, `hash.diff`, `hash.other`, `decrypt.unverified`, `mail.blocked`, `crypto.invalid`, `cmd.blocked:*` und `choice:m4-grenze-*`, und sie tragen nicht zum Stilwechsel-Vorschlag bei. Prüfung: Unit-Tests, die `fails` und `totalFails` vor und nach jedem Ereignis vergleichen.
- [x] 2.6 Spielstand v9 in `persistence.ts`:
  - Migration v8→v9 (`crypto: null`)
  - Ladeprüfung von `crypto`: nur IDs aus `uebergabe.ts` bzw. `postfach.ts`, über `Object.hasOwn` bzw. `Map`, keine Doppelten, `decrypted` ⊆ `verified`
  - `cwd` in einem Ordner, dessen Flag fehlt, wird auf den Home-Ordner gesetzt
  - Export-Code mit `crypto`, ohne Schlüssel

  Prüfung:
  - neue Fixture `fixtures/saveV8.ts` (Ende Mission 3 im Beat `m3-flare` mit offenem Abschluss-Overlay, je ein Stand mit `m3.grenze.scan`+`m3.grenze.aushang`, `m3.grenze.aushang` und `m3.grenze.melden`, `remote` kiste-pc, repariertes DNS) lädt
  - Export→Import-Rundweg funktioniert
  - ein manipuliertes `crypto` mit `__proto__`, `constructor` oder einer unbekannten ID wird abgelehnt, und der bestehende Stand bleibt unverändert
  - der dekodierte Export-Code enthält den Schlüssel nicht
- [x] 2.7 Nach dem Laden eines v8-Stands vom Ende von Mission 3 rückt das Spiel nach `overlay.closed:mission-3-end` in `m4-post`. `net` und `remote` bleiben erhalten. Prüfung: Unit-Test mit `saveV8.ts` und den echten Beats.
- [x] 2.8 `rank` 4 mit `final: true` öffnet das Abschluss-Overlay `mission-4-end`. Prüfung: Unit-Test auf den `overlay`-Zustand.

## 3. Logik (`src/logic`)

- [x] 3.1 `crypto.ts`: `caesarShift`, `frequencies`, `practiceChecksum` (FNV-1a 32 Bit → `XXXX-XXXX`) und `fileChecksum`. Prüfung: Unit-Tests für Hin- und Rückweg je Verschiebung 0–25, Umlaute und Satzzeichen unverändert, gleiche Eingabe gibt gleichen Wert, ein geänderter Buchstabe ändert mindestens 4 von 8 Stellen (für den vorbereiteten Satz der Vorführung), keine Netzwerk- oder Zeit-API.
- [x] 3.2 Sichtbarkeit per Flag in `fs.ts`: `listDir`, `resolvePath`, `readFile` und `completePath` überspringen Knoten ohne gesetztes Flag. Prüfung: Unit-Tests vor und nach `m4.uebergabe` bzw. `m4.challenge`, `cd Uebergabe` vorher als unbekannter Pfad, Vervollständigung zeigt nichts Verborgenes.
- [x] 3.3 Handler `caesar <n> <datei>` und `caesar alle <datei>`: strikte Zahl 0–25, höchstens 13 Zeilen bei „alle“, Ereignisse `caesar.try` und `caesar.read`. `caesar.read:gruss` nur mit `m4.challenge` und ohne `report.sent:botschaften`. Die Ausgabe der Notiz markiert Prüfsumme und Tresor-Satz als sammelbar. Prüfung: Unit-Tests für `caesar 7`, `caesar 3`, `caesar 26`, `caesar 07`, `caesar -1`, `caesar alle`, `caesar 7 __proto__`, `caesar 11 gruss-von-kiwi.txt` vor, während und nach dem Bericht-Beat.
- [x] 3.4 Handler `haeufigkeit` (sechs Buchstaben, Balken aus `#`, höchstens 8 Zeilen) und `pruefsumme <datei> [wert]` mit `hash.shown`, `hash.match`, `hash.diff` und `hash.other`. Der Vergleich ist erst mit `m4.hash.open` aktiv. Prüfung: Unit-Tests für die Notiz, echtes Backup, gefälschte Datei, altes Backup, Wert in falschem Format, `pruefsumme constructor`, Vergleich vor Beat 3.
- [x] 3.5 Handler `entschluessele <datei> <schluessel>`: nur mit `m4.key.open`, nur für Dateien in `verified`, Schlüssel unabhängig von Groß- und Kleinschreibung, Ereignisse `decrypt.ok`, `decrypt.wrong` und `decrypt.unverified`. Prüfung: Unit-Tests für die Lösungsfolge, falschen Schlüssel, gefälschte Datei, ungeprüftes Backup, vor Beat 6, `toString` als Schlüssel.
- [x] 3.6 Schlüssel maskieren: `runCommand` speichert bei `entschluessele` die `in`-Zeile und den Verlaufseintrag mit „•••“. `sanitizeTermLine` und `renderTermLine` kennen die neuen Zeilenschlüssel, und der Parameter `file` wird gegen den Dateibaum geprüft. Prüfung: Unit-Tests für Verlauf, gespeicherte Zeile, manipulierte Zeilen (`file: '__proto__'`, unbekannte Datei).
- [x] 3.7 Freischaltung und Sperren: `GAME_COMMANDS` um die vier Befehle ergänzen, „Brauchst du gerade noch nicht“ vor der Freischaltung, `hashcat` und `john` in `BLOCKED` ohne „Meintest du …?“ und ohne Fehlversuch, `| grep` mit allen vier Befehlen. Prüfung: Unit-Tests `hashcat login-liste.txt`, `john`, `pruefsumme` vor Beat 3, `caesar alle notiz-technik-ag.txt | grep HALLO`.
- [x] 3.8 `visibleInbox(style)` und `isPhishingDone(style, marked)`. Prüfung: Unit-Tests je Stil (user 3 Mails mit 2 Phishing, admin 6 mit 3, root 7 mit 4) und Stilwechsel mit gleichbleibenden IDs.
- [x] 3.9 Statischer Test erweitern: `src/logic` und `src/ui` verwenden weder `fetch`, `XMLHttpRequest`, `WebSocket`, `RTCPeerConnection`, `EventSource`, `sendBeacon` noch `crypto.subtle`. Prüfung: Test schlägt bei einem eingefügten Fund an.

## 4. Inhalte (`src/content/de`)

- [x] 4.1 Lesebudget-Test um eine Zählfunktion für Mission 4 ergänzen. Er zählt die Pflichttexte im Stil admin nach design.md D13, schlägt bei mehr als 900 Wörtern fehl, prüft die Satzgrenzen (admin ≤ 3, user ≤ 2 je Nachricht von Nyx, Kiwi, Pixel, Raptor) und höchstens 25 Wörter je Mail im Postfach. Prüfung: Test läuft und ist zunächst rot, solange Texte fehlen. Die Tests für Mission 2 und 3 bleiben grün.
- [x] 4.2 `uebergabe.ts`: Dateien nach design.md D6 mit Flags, Geheimtext der Notiz und von Kiwis Gruß, Prüfsummen der `.kiste`-Dateien, Schlüssel, Inhalt des Backups, `login-liste.txt`, Einhängen in den Dateibaum des kiste-pc, `UEBERGABE_SOLUTION_MARKERS`. Prüfung: Inhaltstest, dass
  - Notiz und Gruß mit 7 bzw. 11 genau den Klartext ergeben
  - E im Klartext eindeutig der häufigste Buchstabe ist
  - die Notiz die Prüfsumme des echten Backups enthält und alle Prüfsummen verschieden sind
  - alle Namen ASCII sind und Lösungsdateien höchstens fünf Zeilen haben
  - es nirgends ein Klartext-Passwort gibt
- [x] 4.3 `postfach.ts`: sieben Mails nach design.md D5/R3 mit Absenderadresse, Linktext und Linkziel, Anhang, `minStyle`, Erklärung für echte Mails. Der Test „nur reservierte Adressen und Namen“ gilt auch für diese Datei und für `uebergabe.ts`. Prüfung: Inhaltstest für die Zahlen je Stil, mindestens eine echte Mail mit Dringlichkeit, jede Phishing-Mail mit mindestens zwei Warnzeichen, jeder Name mit Punkt auf `.example` oder `.test`, keine echte Marke aus einer Prüfliste.
- [x] 4.4 Mail `kiste-uebergabe` mit Erlaubnis-Block (D1) und Mail `kiste-frage` von Herrn Okafor (D8). Prüfung: Inhaltstest, dass „Links oder Anhänge“, „Passwörter“ und „gegen fremde Seiten oder Server“ im Nicht-Erlaubt-Teil stehen und „Postfach“ und „Schlüssel aus meinem Tresor“ im Erlaubt-Teil.
- [x] 4.5 Texte je Stil:
  - Nyx stellt Kiwi vor; Kiwi und Raptor schreiben nur in der Ich-Form
  - Erinnerungszeile nach D9
  - Grenz-Moment nach D8 mit Raptors Satz in allen drei Wegen
  - Schlüsselweg nach R5, Hack-Einordnung, Kiwis Satz zu gehashten Passwörtern (D7)
  - `SPEAKERS.kiwi` mit dem Code aus `TEAM`

  Prüfung:
  - Lesebudget-Test grün
  - verbotene Wörter: Altersangaben; in Erinnerungs-, Grenz- und Raptor-Texten „falsch“, „Fehler“, „schlecht“, „enttäuscht“, „hättest“
  - Kiwi- und Raptor-Texte ohne Fragen nach Wohnort, Schule, Alter, Fotos oder Kontakten und ohne „sag niemandem“
- [x] 4.6 Hinweisstufen H1–H3 für `caesar`, `pruefsumme`, `phishing`, `schluessel`, `report-botschaften` und `gruss` (mit Chips für den Stil user, Schlüssel maskiert) sowie der Hilfe-Text für die Grenze. Prüfung: Inhaltstest, dass jedes Rätsel drei Stufen hat und H1 von `phishing` auf das Handbuch „Phishing erkennen“ verweist.
- [x] 4.7 Handbuch-Einträge „Caesar und Häufigkeit“, „Prüfsummen und Hashes“, „Schlüssel statt Geheimverfahren“ und „Phishing erkennen“ (vier Warnzeichen, „Im echten Leben“, § 202a und § 303b in der Vertiefung). Prüfung: Inhaltstest auf Kernsatz, ≤ 5 Sätze Kurzfassung, vier Warnzeichen, keine wörtliche Wiederholung von Sätzen aus „Passwörter“ und „Fake-Kontakte erkennen“.
- [x] 4.8 `reports.ts`: Bericht `botschaften` nach D10:
  - Pflichtfunde, Ablenker und die Haltungs-Option „fluten“ (ohne Fehlversuch, Antwort von Raptor)
  - Einträge abhängig von `m4.grenze.melden` und `m4.grenze.warnen`
  - Check nach D10 (Brücke, Absender und Linkziel, kein Dienst fragt nach dem Passwort, „kein Grund für Ärger“)

  Prüfung: Inhaltstest für Pflichtfunde, Ablenker und die Bestandteile des Checks.
- [x] 4.9 Beats `m4-post` bis `m4-neon` in `story.ts` nach D4:
  - Freischaltungen: Beat 1 `caesar` und `haeufigkeit`, Beat 3 `pruefsumme` mit `m4.hash.open`, Beat 4 `m4.postfach`, Beat 6 `entschluessele` mit `m4.key.open`
  - `m4-post` schaltet Chat, Browser, Pinnwand und Dateien idempotent frei, den Bericht erst `m4-bericht`
  - je Beat höchstens ein Tipp mit Eintrag in `TIP_TARGET`
  - Weg (a) der Grenze bietet danach nur (b) und (c) an
  - `RANK_INFO[4]` mit Freischaltungen, Meilenstein „nach Mission 4“, `end.note.4` statt `end.note.3`

  Prüfung: Story-Test spielt alle vier Grenz-Wege (a+b, a+c, b, c) bis `m4-neon` durch und prüft:
  - nie zwei Overlay-Beats hintereinander
  - jede beat-beendende Aktion vor ihrem Beat wirkungslos (Regressionstest je Beat)
  - nach (a) keine Abkürzung mehr wählbar, ohne Fehlversuch
  - Beat 7 endet auch ohne Challenge
- [x] 4.10 Missionsauswahl: Eintrag `m4` in `MISSIONS` nach A9 mit `solutionMarkers` aus `uebergabe.ts`, Titel und spoilerfreiem Satz. Prüfung:
  - der generische Lösungsdaten-Test ist für `m4` grün (Startzustand und Zustand nach dem ersten Beat)
  - kein Marker aus Mission 1 bis 3 im Startprofil, auch nicht in Handbuch-Einträgen
- [x] 4.11 Lexikon nach design.md A10:
  - neuer Artikel „Hashes und Prüfsummen“
  - Vertiefung von „Verschlüsselung“, „Phishing und Social Engineering“ und „Hacker:innen-Ethik und Recht“ erweitert, ohne doppelte Sätze
  - Spoiler-Liste um die Marker aus `uebergabe.ts` ergänzt
  - Links nur aus `ALLOWED_HOSTS`, jeder Link vor Aufnahme nach `docs/ENZYKLOPAEDIE-PFLEGE.md` auf Inhalt und Zielgruppe geprüft und mit Prüfdatum eingetragen

  Prüfung: Lexikon-Tests grün (Aufbau, 80–150 Wörter Kurzerklärung, Whitelist, Spoiler). Erreichbarkeit der Kandidaten am 2026-12-12 per Abruf geprüft (design.md A10).

  Nachtrag 2026-12-13 (Orchestrator): Alle Links der Mission-4-Artikel per Abruf geprüft, alle HTTP 200. Geprüft wurden Wikipedia „Prüfsumme“, „Hashfunktion“ und „Kryptographische Hashfunktion“, Klexikon „Geheimschrift“, Internet-ABC „Phishing“ und „Cybergrooming“ sowie die BSI-Seite zu Phishing. Einen Kinderartikel speziell zu Hashes gibt es bei Internet-ABC und Klexikon nicht (404). Kinderquelle im Artikel „Hashes und Prüfsummen“ ist deshalb Internet-ABC „Passwort“ (statt „E-Mail“), passend zu gehashten Passwörtern. `checkedAt` ist entsprechend auf 2026-12-13 gesetzt.

## 5. Oberfläche (`src/ui`)

- [x] 5.1 App Kryptolabor mit Tablist (Roving-Tabindex, Pfeiltasten, Pos1, Ende), nur freigeschaltete Reiter, Desktop-Symbol und Fenster. Prüfung: Komponententest vor und nach den Freischaltungen in Beat 1, 3 und 6, Tastaturtest für die Reiter.
- [x] 5.2 Reiter „Caesar-Rad“ (Drehfeld 0–25, Rad `aria-hidden`, Text „A wird zu H“) und „Häufigkeit“ (Balken `aria-hidden`, Tabelle). Die Aktionen laufen über den Terminal-Runner, mit Anzeige „Gleicher Befehl im Terminal“. Prüfung: Komponententest, dass Labor und Terminal dieselben Ereignisse liefern, plus Rollen- und Namensabfragen (`getByRole`).
- [x] 5.3 Reiter „Prüfsumme“ mit Wertfeld (Muster, höchstens 9 Zeichen), „Von der Pinnwand übernehmen“ und der Vorführung „Ein Buchstabe ändert alles“ ohne Freitext. Prüfung: Komponententest für Vergleich, Übernahme und Vorführung. Ein Test sucht im ganzen Labor nach Freitextfeldern außer dem Wertfeld und schlägt bei einem Fund an.
- [x] 5.4 Reiter „Schlüssel“: Gegenüberstellung als Text, „Schlüssel von der Pinnwand einsetzen“ erst mit der Karte, Anzeige mit „•••“, Hack-Effekt „ENTSCHLÜSSELT“ (höchstens drei Pulse, abschaltbar, ohne Overlay) und Inhaltsliste des Backups. Prüfung: Komponententest mit Effekten an und aus sowie mit `prefers-reduced-motion`.
- [x] 5.5 Live-Region und Ausgabe im Labor: Live-Region nur ein Satz. Der Bereich „Ausgabe“ zeigt genau den Block der eigenen Aktion, auch wenn danach im Terminal getippt wird. Prüfung: Komponententest mit Terminal-Eingabe nach einer Labor-Aktion.
- [x] 5.6 Mail-App: Reiter „Mein Postfach“ und „Postfach der Kiste“ erst mit `m4.postfach`. Detailansicht mit voller Adresse, „Linkziel zeigen“, gesperrtem Link und Anhang, „Als Phishing markieren“ (`aria-pressed`), Fokus-Rückgabe mit Escape, kurze Live-Region, kein Antworten oder Löschen. Prüfung: Komponententests und Tastaturtest „Mail öffnen, Linkziel zeigen, markieren nur mit Tastatur“.
- [x] 5.7 Dateien-App zeigt Ordner mit Flag erst nach Freigabe, ohne Neuladen. Prüfung: Komponententest bei offenem Fenster.
- [x] 5.8 NEON-Chat mit Kiwi als Absender:in (Name als Text), keine Unterhaltung „kiwi“. Teamseite listet Kiwi mit Prüfcode, ohne Altersangabe. Wahl-Antworten ohne ✖. `TIP_TARGET` hat für `tip.m4.mail`, `tip.m4.chat` und `tip.m4.postfach` je genau ein Ziel. Prüfung: Komponententests, dazu ein Test, dass beim Auftrag nur ein Symbol leuchtet.
- [x] 5.9 Hilfe-Panel: in der Grenze von Mission 4 der Verweis auf den Auftrag. Im Stil user die Chips mit maskiertem Schlüssel und der Knopf „Mail zeigen“. Prüfung: Komponententest.
- [x] 5.10 Abschluss-Overlay `mission-4-end` mit Rang Neon, Freischaltungen, Rückblick, Export-Code, Pause und `end.note.4`. Rangübersicht mit Neon als „Dein Rang“, ohne Hinweis auf weitere Ränge. Prüfung: Komponententest, dass „bald“ und „demnächst“ nicht vorkommen, und Fokus im Overlay.
- [x] 5.11 Layout: Kryptolabor und Mail-App mit zweitem Postfach bei 1024 × 768 mit „Sehr groß“ und Rahmen. Ohne waagerechtes Scrollen lesbar, das Fenster bleibt im Display. Prüfung: Komponententest mit Containergröße. Der Browser-Check folgt in 6.5.

## 6. Integration

- [x] 6.1 Durchspiel-Test von Mission 4 je Stil (user, admin, root) auf Basis von `saveV8.ts`:
  - je ein Grenz-Weg pro Stil, alle vier Wege insgesamt abgedeckt
  - Stilwechsel mitten im Postfach-Rätsel (user → root)
  - Neuladen nach dem Prüfsummen-Vergleich und nach dem Entschlüsseln

  Prüfung: Test endet auf Rang Neon und Abschluss-Overlay. `kiste.example` bleibt die ganze Zeit erreichbar.
- [x] 6.2 Durchspiel-Test Direkteinstieg Mission 4 (Missionsauswahl) im Stil admin bis `m4-neon`, ohne Erinnerungszeile von Nyx und ohne Netz-Befehle. Prüfung: Test grün.
- [x] 6.3 Durchspiel-Tests für die Spielarten:
  - Stil user nur mit Kryptolabor, Mail-App und Chips, ohne getippte Befehle außer den Chips
  - Stil root nur mit getippten Befehlen, ohne Labor, Markieren im Postfach ausgenommen

  Prüfung: beide Tests erreichen `m4-neon`.
- [x] 6.4 Netzwerk- und Speicherprüfung:
  - Mission 4 stellt keine Netzwerkanfragen, auch nicht bei angeklickten Links und Anhängen im Postfach
  - der Export-Code enthält keine Terminal-Eingaben, keinen Schlüssel und keine Check-Antworten

  Prüfung: bestehender Netzwerk-Test erweitert, Inhaltsprüfung des Export-Codes.
- [x] 6.5 Manueller Durchlauf im Browser in allen drei Stilen. Dazu ein Durchlauf nur mit Tastatur und eine Stichprobe mit Screenreader (VoiceOver oder NVDA) im Kryptolabor und im Postfach der Kiste. Zeitmessung je Beat. Prüfung: Notiz in `docs/playtest.md` mit Zeiten (Stil admin ≤ 31 Min. geschätzt) und Befunden zur Bedienbarkeit. Browser-Check Orchestrator 2026-12-13: Direkteinstieg admin, 1024×768 Sehr groß, vollständig bis Rang Neon (Caesar, Prüfsummen, Postfach, Grenze mit lahmlegen→Raptor, Telefon-Schlüssel, ENTSCHLÜSSELT 3 Pulse, Bericht, Abschluss); Screenreader-Stichprobe und Zeitmessung offen → Kinder-Playtest

## Workflow follow-up

- Vor Gruppe 4 die Antworten auf F1–F5 einarbeiten (Orchestrator).
- Didaktik-Review der Texte zu Phishing, Grenz-Moment (§ 303b) und gehashten Passwörtern, Lektorat der Mission-4-Texte.
- QA-Abnahme und Playtest mit 10-Jährigen: Verständnis von Caesar, Prüfsumme und Schlüssel, Bedienung des Kryptolabors, Wirkung von Raptors Grenz-Moment, Wirkung des MVP-Abschlusses.
- `docs/ARBEITSWEISE.md` (Zwischenstand) und `docs/ENTSCHEIDUNGEN.md` (Nachtrag Mission 4) nach der Abnahme nachziehen.
- Change nach Abnahme archivieren.

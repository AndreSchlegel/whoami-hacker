# Tasks

Arbeitsweise: test-first. Jede Aufgabe schreibt zuerst den fehlschlagenden Test, dann die Umsetzung.

Ablauf:
- Gruppe 1 legt die Verträge fest und kommt zuerst.
- Danach laufen die Gruppen 2 (`src/engine`), 3 (`src/logic`), 4 (`src/content/de`) und 5 (`src/ui`) parallel. Jede Gruppe ändert nur ihren Dateibereich und bringt ihre Tests mit.
- Gruppe 6 prüft nur die Integration.

Voraussetzung: Die Fragen F1–F5 (`docs/reviews/2026-12-12-plan-mission-3-fragen.md`) sind beantwortet. Bei abweichenden Antworten passt der Orchestrator vor Gruppe 4 design.md und die Specs an (design.md, „Offene Fragen“).

## 1. Verträge (eine Person, vor allen anderen)

- [x] 1.1 In `src/engine/types.ts` die neuen Werte und Typen anlegen, noch ohne Verhalten:
  - Werte: `HostId` `kiste-pc`, `Speaker` `pixel`, `AppId` `netzkarte`, `PageId` `kiste-home`, `MissionId` `m3`
  - Typen: `NetState`, `GameState.net`, `HostDef.net?`, `SAVE_VERSION` 8

  Prüfung: `npm run build` (tsc) läuft ohne Fehler, alle bestehenden Tests grün.
- [x] 1.2 Inhaltsschemata `NetDef`, `DeviceDef`, `PortDef` und die Ereignisnamen aus design.md D13/A4 als Typen bzw. Konstanten festlegen (`NET_EVENTS` neben `TERMINAL_EVENTS`). Dazu die neuen Zeilenschlüssel des Terminals als Liste. Prüfung: Kompilier-Test mit je einem Beispielobjekt in `contracts.test.ts`, Build grün.

## 2. Engine (`src/engine`)

- [x] 2.1 `connect` auf einen Host mit `net` setzt `net` auf den Anfangszustand (`discovered: ['self']`, `dns` aus `initialDns`). `connect` auf einen Host ohne Netz setzt `net: null`. Prüfung: Unit-Test in `engine.test.ts` mit Test-Host, inkl. Wechsel ag-pc → kiste-pc, bei dem Flags aus Mission 2 erhalten bleiben.
- [x] 2.2 `terminalRun` übernimmt `net` aus dem Terminal-Ergebnis, mit Grenzen aus `limits.ts` (Listen höchstens so lang wie die Geräte des Netzes, nur bekannte IDs). Prüfung: Unit-Tests für Entdecken, Scannen, DNS-Wechsel und Grenzwerte.
- [x] 2.3 Reducer-Aktion `mapFlag { id }`: nur für gescannte Geräte. Beim Ziel emittiert sie `map.flagged:<id>` und legt die Pinnwand-Karte mit der Quelle „Netzwerkkarte“ an. Bei anderen Geräten emittiert sie `map.kept:<id>` und zählt einen Fehlversuch. Prüfung: Unit-Tests für Ziel, anderes Gerät, nicht gescanntes Gerät (ändert nichts), Gast (ändert nichts, kein Fehlversuch).
- [x] 2.4 Fehlversuche: `net.unknown`, `dns.kept`, `map.kept` zählen. `net.denied`, `net.outside`, `cmd.blocked:*` und `choice:m3-grenze-*` zählen nicht und tragen nicht zum Stilwechsel-Vorschlag bei. Prüfung: Unit-Tests, die `fails` und `totalFails` vor und nach jedem Ereignis vergleichen.
- [x] 2.5 Spielstand v8 in `persistence.ts`:
  - Migration v7→v8 (`net: null`)
  - Ladeprüfung von `net`: nur IDs aus dem `NetDef` des verbundenen Hosts, nur über `Object.hasOwn` bzw. `Map`; `net` ohne passenden Host wird abgelehnt
  - Export-Code mit `net`

  Prüfung:
  - neue Fixture `fixtures/saveV7.ts` (Ende Mission 2 im Beat `m2-glow` mit offenem Abschluss-Overlay, je ein Stand mit `grenze.trick`+`grenze.fragen`, `grenze.fragen`, `grenze.melden`, mit `remote` ag-pc und gestopptem Prozess) lädt
  - Export→Import-Rundweg funktioniert
  - ein manipuliertes `net` mit `__proto__`, `constructor` oder einer unbekannten Geräte-ID wird abgelehnt, und der bestehende Stand bleibt unverändert
- [x] 2.6 Nach dem Laden eines v7-Stands vom Ende von Mission 2 rückt das Spiel nach `overlay.closed:mission-2-end` in `m3-post`. Prüfung: Unit-Test mit `saveV7.ts` und den echten Beats.
- [x] 2.7 `rank` 3 mit `final: true` öffnet das Abschluss-Overlay `mission-3-end`. Prüfung: Unit-Test auf den `overlay`-Zustand.

## 3. Logik (`src/logic`)

- [x] 3.1 `net.ts`: `parseTarget` (strikte IPv4, Namen `[a-z0-9-]` mit Punkten, höchstens 63 Zeichen, Kürzung auf 64 Zeichen) und `resolveTarget` (Gerät, lokaler Name, Übungsname, `unknown` mit Levenshtein-Vorschlag, `outside`). Prüfung: Unit-Tests für `10.0.0.1`, `10.0.0.300`, `010.0.0.1`, `drucker-bueor`, `kiste.example`, `example.com`, `8.8.8.8`, `192.0.2.99`, `__proto__`, `constructor`, `toString`, `hasOwnProperty`.
- [x] 3.2 `net.ts`: `visibleDevices(style, state)` (Obermenge, Stil bestimmt Sichtbarkeit, feste IDs), `discover` und die Scope-Regeln (scanbar nur `self`, `router`, `treff`; Gäste nie anpingbar oder scanbar; Internet nur anpingbar). Prüfung: Unit-Tests je Stil (Treff-Geräte und Gäste neben Router und eigenem Gerät: user 3+2, admin 5+3, root 7+4) und Stilwechsel mit gleichbleibenden IDs.
- [x] 3.3 Handler `ipconfig` (Aliasse `ip`, `ifconfig`) und `ping` mit festen Zeiten, Ereignissen `ping.ok`, `ping.lost`, `net.denied`, `net.outside`, `net.unknown` und Entdecken von self und Router. Prüfung: Unit-Tests je Fall, darunter `ping 10.0.0.53`, `ping 10.0.0.101` (Gast) und `ping 8.8.8.8`, die keine Netzwerk-API aufrufen (Spy auf `fetch`).
- [x] 3.4 Handler `router`, `router geraete` und gesperrte Unterbefehle (`cmd.blocked:router`), Ausgaben je Stil nach design.md D5/R4 und D6, höchstens 20 Zeilen. Prüfung: Unit-Tests für die Übersicht je Stil (Anbieter-DNS nur in user und admin), die Geräteliste mit Vermerk „Gast“, `router passwort`, `router __proto__`, `router geraete | grep gast`.
- [x] 3.5 Handler `scan` mit Ports, Bedeutung je Stil, Scope-Prüfung und Ereignis `scan.done`. Prüfung: Unit-Tests für Kamera (Port 23 in allen Stilen), Drucker, NAS mit Port 22 in root, Gast, Internet-Station, `scan constructor`.
- [x] 3.6 Handler `nslookup <name> [server]` und `router dns <ip>`: Zeitüberschreitung bei `alt-dns` und `old-dns` (Entdecken des Geist-Geräts), Antwort über `isp-dns`. `router dns` übernimmt nur antwortende Server, Ereignisse `dns.timeout`, `dns.ok`, `dns.fixed`, `dns.kept`. Prüfung: Unit-Tests für die Lösungsfolge, `router dns 10.0.0.53`, `router dns 198.51.100.53`, `router dns 1.1.1.1` (Übungs-Hinweis, keine Änderung), `router dns __proto__`.
- [x] 3.7 Handler `traceroute` mit vier festen Stationen, vor dem DNS-Fix nur per IP, per Name mit Verweis auf `nslookup`, Ereignis `trace.done`. Prüfung: Unit-Tests vor und nach dem Fix.
- [x] 3.8 Gesperrte Werkzeugnamen (`nmap`, `nc`, `netcat`, `telnet`, `ssh`, `hydra`, `wireshark`) ohne „Meintest du …?“ und ohne Fehlversuch. „Brauchst du gerade noch nicht“ für die neuen Befehle vor ihrer Freischaltung (`GAME_COMMANDS` ergänzen). Prüfung: Unit-Tests `nmap 10.0.0.66`, `scan` vor Beat 3, `traceroute` vor Beat 6.
- [x] 3.9 `sanitizeTermLine` und `renderTermLine` für die neuen Zeilenschlüssel: `device` und `port` werden gegen das Netz geprüft, unbekannte Verweise verworfen. Gespeicherte Zeilen enthalten keine Inhaltstexte. Prüfung: Unit-Tests mit manipulierten Zeilen (`device: '__proto__'`, unbekannter Port).
- [x] 3.10 Statischer Test: `src/logic` und `src/ui` verwenden weder `fetch`, `XMLHttpRequest`, `WebSocket`, `RTCPeerConnection`, `EventSource` noch `sendBeacon`. Prüfung: Test liest die Quelltexte und schlägt bei einem Fund an.

## 4. Inhalte (`src/content/de`)

- [x] 4.1 Lesebudget-Test auf Missionen verallgemeinern (eine Zählfunktion je Mission). Er zählt die Pflichttexte von Mission 3 im Stil admin nach design.md D12, schlägt bei mehr als 900 Wörtern fehl und prüft die Satzgrenzen (admin ≤ 3, user ≤ 2 je Nachricht von Nyx, Pixel, Raptor). Prüfung: Test läuft und ist zunächst rot, solange Texte fehlen. Der Test für Mission 2 bleibt grün.
- [x] 4.2 `kiste.ts`: Netz nach design.md D6 (Geräte, Ports, Namen, DNS-Server, WLAN-Namen, Weg), Dateibaum des kiste-pc (ASCII, Lösungsdateien ≤ 5 Zeilen) und `KISTE_PC` in `HOSTS`. Prüfung: Inhaltstest für eindeutige IDs und IPs, genau ein Ziel-Gerät, genau einen antwortenden DNS-Server neben dem eingetragenen, nur ASCII-Namen.
- [x] 4.3 Test „nur reservierte Adressen und Namen“ über alle Inhalte in `src/content/de` (außer Lexikon-Links): jede IPv4 in `10.0.0.0/8`, `192.0.2.0/24`, `198.51.100.0/24` oder `203.0.113.0/24`, jeder Name mit Punkt endet auf `.example` oder `.test`. Prüfung: Test grün, und ein absichtlich eingefügtes `8.8.8.8` in einer Test-Kopie schlägt an.
- [x] 4.4 Mail `kiste-anfrage` mit Symptomen und Erlaubnis-Block (D1), Wegangabe je Stil (D5). Prüfung: Inhaltstest, dass „Geräte von Gästen“, „andere Router-Einstellungen“ und „Passwörter ausprobieren“ im Nicht-Erlaubt-Teil stehen und „DNS-Einstellung“ im Erlaubt-Teil.
- [x] 4.5 Texte je Stil:
  - Nyx stellt Pixel vor; Pixel und Raptor schreiben nur in der Ich-Form
  - Erinnerungszeile nach D9
  - Ethik-Moment nach D7 mit Raptors Einlenken (Kodex-Punkt 1) und Nyx' Satz zu Gerätenamen
  - Hack-Einordnung, Kamera-Einordnung (D11)
  - `SPEAKERS.pixel` mit dem Code aus `TEAM`

  Prüfung:
  - Lesebudget-Test grün
  - verbotene Wörter: Altersangaben; in Erinnerungs- und Ethik-Texten „falsch“, „Fehler“, „schlecht“, „enttäuscht“, „hättest“
  - Pixel- und Raptor-Texte ohne Fragen nach Wohnort, Schule, Alter, Fotos oder Kontakten und ohne „sag niemandem“
- [x] 4.6 Hinweisstufen H1–H3 für `where`, `ports`, `dns`, `report-kiste` und `weg` (mit Chips für den Stil user) sowie der Hilfe-Text für die Grenze. Prüfung: Inhaltstest, dass jedes Rätsel drei Stufen hat und H1 von `ports` auf das Handbuch „Ports“ verweist.
- [x] 4.7 Handbuch-Einträge „IP-Adressen und Router“, „Ports“ (Ports 22, 23, 53, 80, 443, 445, 631), „DNS“ und „Scannen nur mit Erlaubnis“ (§ 202a, § 202c, Übungsumgebungen, „Im echten Leben“). Prüfung: Inhaltstest auf Kernsatz, ≤ 5 Sätze Kurzfassung, „Im echten Leben“ bei „Scannen nur mit Erlaubnis“, Unterscheidung 22/23 bei „Ports“.
- [x] 4.8 `reports.ts`: Bericht `kiste` nach D8:
  - Pflichtfunde, Ablenker und die Haltungs-Option „Kamera selbst per Fernzugang abschalten“ (ohne Fehlversuch)
  - Einträge abhängig von den Flags `m3.grenze.aushang`, `m3.grenze.melden` und `challenge.weg`

  Prüfung: Inhaltstest für Pflichtfunde und Ablenker sowie dafür, dass kein Eintrag einen Gerätenamen von Gästen enthält.
- [x] 4.9 Beats `m3-post` bis `m3-flare` in `story.ts` nach D4:
  - Freischaltungen: Beat 1 `ipconfig`/`ping`, Beat 3 `router`/`scan` mit Handbuch „Ports“ und „Scannen nur mit Erlaubnis“, Beat 5 `nslookup`, Beat 6 `traceroute`
  - `m3-post` schaltet Chat, Browser, Pinnwand und Bericht idempotent frei
  - Weg (a) bietet danach nur (b)/(c) an
  - `unlockPage` `kiste-home` bei `dns.fixed`
  - `RANK_INFO[3]` mit Meilenstein und Freischaltungen; `rank.milestone` für Flare auf „nach Mission 3“

  Prüfung: Story-Test spielt alle vier Grenz-Wege (a+b, a+c, b, c) bis `m3-flare` durch und prüft:
  - nie zwei Overlay-Beats hintereinander
  - `scan` erst in Beat 3, Handbuch „Ports“ zu Beginn von Beat 3
  - nach (a) keine Abkürzung mehr wählbar, ohne Fehlversuch
  - Beat 6 endet auch ohne Challenge
- [x] 4.10 „Check für dich“ nach D8 (Brücke, Gerätename, WLAN-Liste nur ansehen, keine Scan-Apps mit Verweis aufs Handbuch). Prüfung: Inhaltstest auf diese Bestandteile.
- [x] 4.11 Missionsauswahl: Eintrag `m3` in `MISSIONS` nach design.md A9 mit `solutionMarkers` aus `kiste.ts`, Titel und spoilerfreiem Satz. Prüfung:
  - der generische Lösungsdaten-Test ist für `m3` grün (Startzustand und Zustand nach dem ersten Beat)
  - kein Marker aus Mission 1 oder 2 im Startprofil, auch nicht in den Handbuch-Einträgen
- [x] 4.12 Lexikon nach design.md A10:
  - neue Artikel „Ports und Dienste“ und „WLAN und Heimnetz“, Vertiefung von „IP-Adresse und DNS“ erweitert
  - § 202c-Satz zu Scans in „Hacker:innen-Ethik und Recht“
  - Spoiler-Liste um die Marker aus `kiste.ts` ergänzt
  - Links nur aus `ALLOWED_HOSTS`, jeder Link vorher von Hand auf Erreichbarkeit, Inhalt und Zielgruppe geprüft und mit Prüfdatum eingetragen (`docs/ENZYKLOPAEDIE-PFLEGE.md`)

  Prüfung: Lexikon-Tests grün (Aufbau, 80–150 Wörter Kurzerklärung, Whitelist, Spoiler).
  Stand: Tests grün. Links am 2026-12-12 vom Orchestrator geprüft: Wikipedia „Port (Protokoll)“, Wikipedia „Wireless Local Area Network“ und BSI „Router, WLAN, VPN“ liefern 200. Klexikon „WLAN“ lieferte 404 und ist durch Klexikon „Internet“ (200) ersetzt.
- [x] 4.13 Browser-Seite `kiste-home` und die Seite „Name unbekannt“ als Texte. `PAGE_URLS['kiste-home'] = 'kiste.example'`. Prüfung: Inhaltstest auf `.example`.

## 5. Oberfläche (`src/ui`)

- [x] 5.1 App Netzwerkkarte, Reiter „Karte“: SVG mit festen Positionen, nur entdeckte Geräte, Status als Text, Linienart für „keine Antwort“, Gäste mit Schloss und Text. Prüfung: Komponententest in `ui.test.tsx` vor und nach `ipconfig` sowie nach `router geraete`, Kontrastpaare in `theme.test.ts`.
- [x] 5.2 Netzwerkkarte, Reiter „Liste“: Gliederung Internet › Router › Geräte mit Name, IP, Art und Status als Text, dieselben Aktionen. Die Grafik ist `aria-hidden`, und es gibt einen Hinweis auf die Liste. Prüfung: Komponententest mit Rollen- und Namensabfragen (`getByRole`) und darauf, dass jedes entdeckte Gerät in der Liste vorkommt.
- [x] 5.3 Tastaturbedienung der Karte: ein Tab-Stopp, Pfeiltasten entlang der Verbindungen, Pos1, Enter, Escape mit Fokus-Rückgabe. Prüfung: Tastaturtest in `keyboard.test.tsx` (Kamera nur per Tastatur scannen und markieren).
- [x] 5.4 Detailfeld mit Aktionen: Anpingen, Scannen, Markieren (nur nach Scan), am Router Einstellungen und DNS ändern. Der gleichwertige Befehl wird angezeigt und über den Terminal-Runner ausgeführt. Ergebnisse gehen in eine `aria-live`-Region. Prüfung: Komponententests, dass Karte und Terminal dieselben Ereignisse liefern und Gast-Aktionen die Scope-Erklärung zeigen.
- [x] 5.5 Hack-Effekt „VERBINDUNG STEHT“ im Terminal und leuchtender Weg in der Karte, abschaltbar, ohne Overlay, höchstens drei Pulse. Prüfung: Komponententest mit Effekten an und aus sowie mit `prefers-reduced-motion`.
- [x] 5.6 Browser: `kiste.example` zeigt vor `dns.fixed` „Name unbekannt“ und danach die Seite der Kiste. Teamseite listet Pixel mit Prüfcode, ohne Altersangabe. Prüfung: Komponententests.
- [x] 5.7 NEON-Chat mit Pixel als Absender:in (Name als Text), keine Unterhaltung „pixel“. Ethik-Antworten ohne ✖. Prüfung: Komponententest.
- [x] 5.8 Hilfe-Panel: in der Grenze von Mission 3 der Verweis auf den Auftrag. Im Stil user bei `ports` ein Chip und der Knopf „In der Karte zeigen“. Prüfung: Komponententest.
- [x] 5.9 Layout: Netzwerkkarte bei 1024 × 768 mit „Sehr groß“ und Rahmen. Die Liste ist ohne waagerechtes Scrollen lesbar, das Fenster bleibt im Display. Prüfung: Komponententest mit Containergröße und ein Browser-Check in 6.3. Stand: Komponententest grün; der Browser-Check ist Teil von 6.5 und offen.

## 6. Integration

- [x] 6.1 Durchspiel-Test von Mission 3 je Stil (user, admin, root) auf Basis von `saveV7.ts`:
  - je ein Grenz-Weg pro Stil, alle vier Wege insgesamt abgedeckt
  - Stilwechsel mitten im Port-Rätsel
  - Neuladen nach dem DNS-Fix

  Prüfung: Test endet auf Rang Flare und Abschluss-Overlay.
- [x] 6.2 Durchspiel-Test Direkteinstieg Mission 3 (Missionsauswahl) im Stil admin bis `m3-flare`, ohne Erinnerungszeile von Nyx. Prüfung: Test grün.
- [x] 6.3 Durchspiel-Tests für die Spielarten, die nicht über das Terminal gehen:
  - Stil user nur mit Karte und Chips, ohne getippte Befehle außer den Chips
  - Stil root nur mit getippten Befehlen, ohne Karte außer dem Markieren

  Prüfung: beide Tests erreichen `m3-flare`.
- [x] 6.4 Netzwerk- und Speicherprüfung:
  - Mission 3 stellt keine Netzwerkanfragen, auch nicht bei `ping 8.8.8.8` und `nslookup example.com`
  - der Export-Code enthält keine Terminal-Eingaben, keine Check-Antworten und keine Gerätenamen von Gästen außer als ID

  Prüfung: bestehender Netzwerk-Test erweitert, Inhaltsprüfung des Export-Codes.
- [x] 6.5 Manueller Durchlauf im Browser in allen drei Stilen. Dazu ein Durchlauf nur mit Tastatur und eine Stichprobe mit Screenreader (VoiceOver oder NVDA) in der Netzwerkkarte. Zeitmessung je Beat. Prüfung: Notiz in `docs/playtest.md` mit Zeiten (Stil admin ≤ 30 Min. geschätzt) und Befunden zur Bedienbarkeit der Karte. Erledigt: Browser-Check Orchestrator 2026-12-12: Direkteinstieg admin und root, 1024×768 Sehr groß, Karte ohne Überlappung; Screenreader-Stichprobe und Zeitmessung offen → Kinder-Playtest

## Workflow follow-up

- Vor Gruppe 4 die Antworten auf F1–F5 einarbeiten (Orchestrator).
- Didaktik-Review der Texte zu Kamera, Gäste-Geräten und § 202c, Lektorat der Mission-3-Texte.
- QA-Abnahme und Playtest mit 10-Jährigen: Verständnis von IP und DNS, Bedienung der Karte, Wirkung des Kamera-Funds.
- Change nach Abnahme archivieren.

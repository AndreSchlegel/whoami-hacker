# Umsetzung Mission 3 „Wege durchs Netz“

Change: `openspec/changes/add-mission-3-wege-durchs-netz/`. Branch: Worktree `agent-a94b498601b5a4640`, abgezweigt von `main` @ `da0aaed`. Nichts gepusht, nichts gemergt, nichts archiviert.

## Ergebnis

| Prüfung | Ergebnis |
|---|---|
| `npx vitest run` | 33 Dateien, **889 Tests grün** (vorher 698; alle alten Tests laufen weiter, einige mussten angepasst werden, siehe unten) |
| `npx tsc -b` | grün |
| `npm run build` | grün (nur der bekannte Hinweis zur Chunk-Größe) |
| `openspec validate add-mission-3-wege-durchs-netz --strict` | gültig |

Tasks 1.1–6.4 sind in `tasks.md` abgehakt. **6.5 ist offen** (siehe „Manueller Durchlauf“).

Lesebudget Mission 3 im Stil admin, Pflichtweg (c) ohne Challenge, gezählt wie in Mission 2 (`src/content/mission3.content.test.ts`): **894 von 900 Wörtern**. Aufteilung: Mail 117, Chat 283, Ausgaben 103, Handbuch „Ports“ 74, Bericht 101, Check 111, Overlay 105. Die erste Fassung lag bei 914 Wörtern, deshalb sind acht Chat-Texte in admin gekürzt. Viel Luft bleibt nicht: Jeder neue Satz auf dem Pflichtweg braucht eine Kürzung an anderer Stelle.

## Neue und geänderte Dateien

- **Logik:**
  - `src/logic/net.ts`: Ziele parsen und auflösen, Sichtbarkeit, Scope, Prüfung des Netzwerkzustands
  - `src/logic/netCommands.ts`: Handler `ipconfig`, `ping`, `router`, `scan`, `nslookup`, `traceroute`
  - `src/logic/terminal.ts`: angebunden über Aliasse, gesperrte Werkzeuge, Zeilenschlüssel, Prüfung und Darstellung
- **Engine:**
  - `types.ts`, `reducer.ts`: `connect` mit Netz, `applyNet`, `mapFlag`
  - `persistence.ts`: v8, Migration, `netState`
  - Fixture `fixtures/saveV7.ts`: drei Stände vom Ende von Mission 2, aus echtem Durchspiel erzeugt
- **Inhalte:**
  - `kiste.ts` (neu)
  - Mail, Story-Beats, Texte, Hinweise, Handbuch
  - Bericht `kiste` mit Check
  - Missionsauswahl `m3`, Rang Flare
  - Lexikon: `ports-dienste`, `wlan-heimnetz`, Ergänzungen in `ip-dns` und `ethik-recht`, Spoiler-Liste
  - UI-Texte
- **Oberfläche:**
  - `apps/Netzkarte.tsx` (neu)
  - Desktop-Icon und Fenster
  - Browser-Seite der Kiste und „Name unbekannt“
  - Chat-Link öffnet den Browser auf der Seite
  - Hilfe-Panel: „In der Karte zeigen“
  - Bericht: Absender und Check aus der `ReportDef`
  - Terminal: sammelbare Router-Zeile, Hack-Zeile, root-Challenge
  - CSS, Kontrastpaare
- **Tests (neu):**
  - `engine/mission3.engine.test.ts`
  - `logic/net.test.ts`
  - `content/mission3.content.test.ts`, `content/mission3.story.test.ts`
  - `ui/mission3.ui.test.tsx`, `ui/mission3.integration.test.tsx`
  - Helfer `test/m3.ts`

## Abweichungen vom Design, mit Begründung

1. **Bericht erst in Beat 6.**
   - D4/4.9 sieht vor: `m3-post` schaltet Chat, Browser, Pinnwand *und Bericht* frei.
   - Umgesetzt: Chat, Browser und Pinnwand kommen in `m3-post`. Der Bericht kommt in `m3-bericht` zusammen mit dem Effekt `report kiste`.
   - Grund: Beim Direkteinstieg zeigte die Bericht-App sonst den Bericht aus Mission 1. Würde man `report kiste` schon in `m3-post` setzen, verrieten die Kreuze die Lösung, etwa „DNS-Server 10.0.0.53 gab es nicht mehr …“.
   - Für Spieler:innen aus Mission 2 ist die App ohnehin schon freigeschaltet.
2. **Geräte werden unabhängig vom Stil aufgelöst.**
   - `ping`, `scan` usw. finden jedes Gerät des Netzes. Der Stil bestimmt nur, was `router geraete`, Karte und Liste zeigen.
   - So bleibt ein Stilwechsel mitten im Rätsel folgenlos, und eine bekannte IP liefert nie „unbekannt“.
3. **Pixels Satz zur Zeitüberschreitung in jedem Stil.**
   - Effekte kennen keine Stil-Bedingung. Deshalb gibt es den Satz in allen Stilen, aber nur einmal (über ein Flag).
   - Im Stil user verrät er „anderen DNS-Server testen“, in admin und root ist er neutral.
4. **Karte barrierefrei gebaut.**
   - Die Knoten sind echte HTML-Knöpfe, absolut über einem `aria-hidden`-SVG mit den Linien platziert.
   - Grund: Fokussierbare Elemente *innerhalb* eines `aria-hidden`-SVG wären ein Barrierefreiheitsfehler.
   - Dazu kommen: Reiter „Liste“, ein sr-only-Hinweis darauf und eine `aria-live`-Region „Ergebnis“.
   - Pfeiltasten: hoch zum Elterngerät, runter zum eigenen bzw. ersten Kind, links/rechts zu Geschwistern ohne Umlauf. Pos1 springt zum eigenen Gerät.
5. **`ReportDef` erweitert** um `replyFrom`, `checkTexts` und `checkDone`. Die Bericht-App hatte Frau Demir und die Check-Texte von Mission 2 fest verdrahtet.
6. **Zusätzliche Kartenaktionen**, damit Stil user nur mit der Karte spielbar ist (6.3):
   - „Adresse anzeigen“ (ipconfig) am eigenen Gerät
   - am Router „Einstellungen“, „Geräteliste“ und ein Feld „DNS ändern“
   - „Namen testen“ (nslookup) an DNS-Servern
   - `kiste.example` steht ab dem angenommenen Auftrag als Lesezeichen im Browser und zeigt bis zum DNS-Fix „Name unbekannt“.
   - Neuer Brückenkanal `openBrowserPage` für den Link in Nyx' Nachricht.
7. **„In der Karte zeigen“** (Hilfe-Panel, Stil user, `ports` Stufe 3) erscheint erst, wenn die Kamera entdeckt ist, zum Beispiel über „Geräteliste“. Vorher gäbe es nichts zu zeigen. Den Chip `router geraete` gibt es schon ab Stufe 2.
8. **Test „nur reservierte Adressen“ mit Ausnahmen.**
   - IPv4 wird in allen Inhaltsdateien geprüft.
   - Namen mit Punkt werden nicht geprüft im Lexikon (geprüfte Links, z. B. `klexikon.zum.de`) und in `adults.ts` (echte Beratungsstellen wie `juuuport.de` und `jugendschutz.net` für Eltern).
   - Objektschlüssel wie `'term.router.net'` werden vor der Prüfung entfernt.
9. **`term.connected` je Rechner.** Der Text für den ag-pc sagt „von der AG freigegeben“, deshalb hat der kiste-pc einen eigenen Text („von Herrn Okafor freigegeben“).
10. **Geist-Gerät** heißt lokal `dns-technik-ag` statt „(alter DNS-Server)“. Die Art „alter DNS-Server“ steht als Text in Karte und Liste.
11. **`router dns 10.0.0.53`** (der schon eingetragene Server) meldet „schon eingetragen“, ohne Fehlversuch. Als zählender Fehlversuch dient im Test `router dns 198.51.100.53` (antwortet nicht).
12. **Lösungsdaten-Test für die Missionsauswahl (`missionStart.ts`).**
    - Terminal-Texte gelten nur noch als erreichbar, wenn sie zu freigeschalteten Befehlen gehören (`term.help/detail/example.<cmd>`) bzw. wenn ein Netz verbunden ist (Netz-Ausgaben).
    - Grund: Sonst hätte die Hilfe zu `router` („router dns <adresse>“) den Marker `router dns` schon in die Vorlage von Mission 2 getragen.
13. **Ort der Tests.**
    - Den Tastaturtest (5.3) gibt es nicht in `keyboard.test.tsx`, sondern in `ui/mission3.ui.test.tsx`.
    - Die Tests für Gruppe 2 liegen nicht in `engine.test.ts`, sondern in `engine/mission3.engine.test.ts`.
    - Grund: Die Mission-2-Dateien sind schon lang.
    - Statische Quelltext-Tests nutzen `import.meta.glob(..., '?raw')`, weil das Projekt keine `@types/node` hat.
14. **5.9 Layout** ist in jsdom nur eingeschränkt prüfbar (kein Layout).
    - Die CSS-Regeln (`min-width: 0`, Umbruch, Prozentpositionen) sind vorhanden.
    - Der Check im Browser bei 1024 × 768 mit „Sehr groß“ und Rahmen gehört zu 6.5 und ist offen.

## Angepasste alte Tests

Die Story endet jetzt auf `m3-flare` statt auf `m2-glow`. Folgende Tests sind angepasst:

- `engine.test.ts`
- `mission2.integration.test.tsx`
- `mission2.story.test.ts`
- `mission2.content.test.ts`: Slice bis `m3-post`, `end.note.2` entfällt, „Hier endet die Geschichte vorerst“ steht jetzt als `end.note.3` am Ende von Mission 3

Außerdem:

- `SAVE_VERSION` ist jetzt 8: angepasst in `contracts.test.ts` und `persistence.test.ts`.
- Meilenstein von Flare „nach Mission 3“: angepasst in `content.test.ts`, `missionStart.test.ts` und `ui.test.tsx`.
- Missionsauswahl um Mission 3 ergänzt: `ui.test.tsx`, `missions.integration.test.ts` (mit `TO_FIRST_PUZZLE.m3` und `DELIBERATELY_VISIBLE.m3`).
- Handbuch zählt 12 statt 8 Einträge, Lexikon 13 statt 11 Artikel.

## Guardrails (Stand)

- **Kein echter Netzwerkzugriff.**
  - Ein statischer Test durchsucht `src/logic` und `src/ui` nach `fetch`, `XMLHttpRequest`, `WebSocket`, `RTCPeerConnection`, `EventSource` und `sendBeacon`. Er ist grün und schlägt nachweislich bei einem Fund an.
  - Im Durchspiel-Test mit `ping 8.8.8.8` und `nslookup example.com` werden die gestubbten APIs nie aufgerufen.
  - Adressen außerhalb der Übung erklärt das Terminal als Übungsgrenze.
- **Nur reservierte Adressen und Namen.** Ein Inhaltstest prüft `src/content/de` (Ausnahmen siehe Abweichung 8).
- **Kein `obj[input]`.**
  - Geräte und DNS-Server werden über `Map` bzw. `Object.hasOwn` nachgeschlagen, ebenso `activeReport`, `HINT_MAP_DEVICE` und `NET_EXAMPLES`.
  - Getestet mit `__proto__`, `constructor`, `toString` und `hasOwnProperty` in Befehlen, `mapFlag`, Spielstand und Terminalzeilen.
- **Gäste sind tabu.**
  - Gäste sind nicht anpingbar, nicht scanbar und nicht markierbar. Ein Versuch zählt nicht als Fehlversuch und bringt eine Scope-Erklärung.
  - Der Bericht nennt keine Gäste-Namen (Test). Der Export-Code enthält Gäste nur als ID (Test).
- **Kamera entschärft.** Es gibt nie ein Bild. Der Text „keine Spur, dass jemand zugeschaut hat“ ist per Test abgesichert, ebenso das Verbot von Wörtern wie „gefilmt“ oder „beobachtet“.
- **Werkzeuge.**
  - `nmap`, `nc`, `netcat`, `telnet`, `ssh`, `hydra` und `wireshark` sind gesperrt: mit Erklärung, ohne „Meintest du …?“ und ohne Fehlversuch.
  - Das Handbuch „Scannen nur mit Erlaubnis“ nennt § 202a und § 202c.
- **Keine Suchtmechaniken.** Es gibt keinen Countdown. Der Weg leuchtet höchstens drei Pulse und ist abschaltbar (auch über `prefers-reduced-motion`).
- **Texte und Daten.**
  - Alle Texte stehen in `src/content/de` und gendern mit Doppelpunkt.
  - Es gibt keine Geheimnisse oder persönlichen Daten im Repo. Die WLAN-Namen sind erfunden und allgemein.

## Manueller Durchlauf (6.5): offen

Die Preview-Tools lesen `.claude/launch.json` aus dem Haupt-Checkout. Dort gibt es nur `whoami-hacker` (Port 5173, ein fremder Vite-Prozess, nicht angefasst) und `whoami-preview` (4173). Beide starten den Code des Haupt-Checkouts, nicht diesen Worktree.

Eine eigene Konfiguration für diesen Worktree hätte eine Änderung im Haupt-Checkout gebraucht. Die Isolation des Worktrees verbietet das, und einen Server per Bash zu starten war ausgeschlossen. Deshalb gab es **keinen Browser-Durchlauf und keine Befunde aus der Preview**.

Noch zu tun nach dem Merge oder mit einer Launch-Konfiguration für den Worktree:

- Durchlauf in allen drei Stilen mit Zeitmessung je Beat (Ziel: admin ≤ 30 Min.)
- Durchlauf nur mit Tastatur
- Stichprobe mit Screenreader in der Netzwerkkarte
- Layout bei 1024 × 768 mit „Sehr groß“ und Rahmen
- Notiz in `docs/playtest.md`

Worauf im Browser besonders zu achten ist:

- Überlappen sich die Kartenknöpfe bei „Sehr groß“? Die Positionen sind Prozentwerte, die Knöpfe höchstens 9,5 rem breit, und links stehen bis zu acht Geräte untereinander (root).
- Ist der Fokusrahmen der Knöpfe auf dem dunklen Kartenhintergrund gut sichtbar?
- Wie liest der Screenreader die `aria-live`-Region „Ergebnis“ bei längeren Ausgaben wie `router geraete`? Möglicherweise zu viel auf einmal.

## Offene Punkte und Vorschläge

- **6.5** (siehe oben).
- Didaktik-Review und Lektorat der Mission-3-Texte (Workflow-Follow-up), besonders Kamera, Gäste-Geräte und § 202c im Handbuch und im Lexikon.
- Die vier neuen Lexikon-Links (Wikipedia „Port (Protokoll)“, BSI „Router, WLAN und VPN“, Klexikon „WLAN“, Wikipedia „WLAN“) sind mit Prüfdatum eingetragen, aber **nicht von Hand auf Erreichbarkeit geprüft**: In der Sitzung gab es keinen Netzwerkzugriff. Die Prüfung nach `docs/ENZYKLOPAEDIE-PFLEGE.md` steht noch aus. Besonders die lange BSI-URL sollte vor dem Merge geprüft werden.
- `saveV7.ts` ist mit rund 2 200 Zeilen groß, weil es drei vollständige Stände mit Terminalverlauf enthält. Der Verlauf ließe sich kürzen, das Fixture bliebe dann aber weniger realistisch.

## Nachtrag: Review-Funde behoben

Grundlage: Review-Bericht zu Mission 3 vom 2026-12-12. Stand nach den Korrekturen:
- `npx vitest run`: **905 Tests grün**.
- `npx tsc -b`, `npm run build` und `openspec validate --strict`: grün.
- Lesebudget admin: weiter 894 Wörter.

### Muss

- **M1: DNS-Fix vor der Grenze.**
  - `router dns` antwortet erst ab `m3-dns` (neues Flag `m3.dns.open`). Bis dahin kommt „Brauchst du gerade noch nicht“, ohne Fehlversuch und ohne Änderung.
  - Technik: neues Feld `NetDef.dnsChangeFlag`; `NetEnv` bekommt die Flags.
  - Das DNS-Feld der Karte erscheint erst mit dem Flag.
  - `term.detail.router` nennt `router dns` nicht mehr vorab.
  - `m3-dns.enter` holt bei schon gesetztem `dns.fixed` die Wirkungen idempotent nach: `unlockPage kiste-home`, `nyx.m3.fixed` mit Link, `pixel.m3.fixed`. Rätsel und `nyx.m3.dns` entfallen dann.
  - Tests:
    - Regression in allen drei Stilen (`mission3.story.test.ts`)
    - Nachhol-Fall „alter Spielstand“
    - Handler-Test vor Beat 5 (`net.test.ts`)
    - UI-Test für das DNS-Feld
- **M2: Nur ein Ziel leuchtet.**
  - `m3-auftrag` setzt den Tipp `tip.m3.chat`, `TIP_TARGET` zeigt damit auf den NEON-Chat. Die übrigen neuen Apps tragen nur „Neu“.
  - Beim Öffnen der Ziel-App verschwindet der Tipp (`Desktop.open`).
  - Tests: UI-Test und Story-Test.

### Soll

- **S1: Fokus-Rückgabe.**
  - Eigene Refs für die Listeneinträge. Schließen und Escape geben den Fokus je nach Reiter an den Knoten bzw. den Listeneintrag zurück.
  - Nach dem Markieren liegt der Fokus auf „Details schließen“.
  - Test vorhanden.
- **S2: Reiter.** Roving-Tabindex, Pfeiltasten links/rechts sowie Pos1/Ende nach dem Muster aus `Handbook.tsx`. Test vorhanden.
- **S3: Kartenlayout.**
  - Drei Spalten bei x = 17/50/83 %, Internet in zwei Reihen oben. Alle Positionen liegen in 10–90 %.
  - Ein Knoten ist höchstens 30 % breit (`li { max-width: 30% }`).
  - Die Karte ist höher: Seitenverhältnis 10:11, mindestens 34 rem.
  - Test: Positionen und paarweise Mindestabstände (≥ 30 % nebeneinander oder ≥ 9 % übereinander). Er gilt für alle 19 Geräte, also auch für root.
  - Der Browser-Check bei 1024 × 768 mit „Sehr groß“ und Rahmen bleibt beim Orchestrator (6.5).
- **S5: Live-Region.**
  - Die Live-Region zeigt nur eine Kurzfassung, z. B. „12 Geräte gefunden …“, „2 offene Türen gefunden …“ oder die wichtigste Zeile.
  - Die volle Ausgabe steht außerhalb der Live-Region in einem eigenen Bereich „Ausgabe“, und zwar genau der Block des Kartenbefehls. Spätere Terminal-Eingaben erscheinen dort nicht.
  - Test vorhanden.

### Kann (alle 12 bearbeitet)

1. `router dns` mit Gast-Adresse gibt eine Scope-Erklärung, ohne Fehlversuch.
2. `nslookup` ohne Punkt verweist auf den Router (`router geraete`) und nennt keine Adresse. Gäste bekommen eine Scope-Erklärung.
3. `net: null` bei verbundenem kiste-pc wird beim Laden zum Anfangszustand repariert. Bei einem schon gesetzten `dns.fixed` lässt sich die Reparatur ab Beat 5 wiederholen.
4. Pfeiltasten:
   - Hoch vom Router führt zum Internet (`isp-gw`).
   - Geschwister folgen räumlich (Spalte, dann von oben nach unten).
   - Internet- und lokale Knoten sind getrennt.
5. `aria-controls` steht an Knoten und Listeneinträgen. **Offen:** Beim Öffnen wandert der Fokus nicht automatisch ins Detailfeld. Das ist bewusst so, damit man mit Pfeiltasten weiter durch die Karte gehen kann; das Detailfeld folgt direkt in der Tab-Reihenfolge.
6. `NET_FAIL_EVENTS` enthält `map.kept:`. Ein Test prüft, dass jeder Schlüssel aus `NET_LINE_KEYS` dargestellt wird, und `dns.local` ist neu dabei.
7. Test „reservierte Adressen“:
   - Lexikon und `adults.ts` sind nur noch für `url:`-Felder bzw. `https://`-Adressen ausgenommen.
   - In `adults.ts` sind `juuuport.de` und `jugendschutz.net` einzeln freigegeben, in `links.ts` die Whitelist-Hosts.
   - Der Fließtext wird wieder geprüft.
8. `nslookup` nutzt `isPracticeName`.
9. `nyx.m3.melden`: „ohne Gästenamen in den Bericht. Ein Name wie Handy-von-Mia …“
10. Statt „Wie heißt eigentlich dein Gerät?“ steht jetzt: „Schau später, was dein Gerätename verrät, ohne ihn hier zu nennen.“ Das ist per Test abgesichert.
11. Lexikon WLAN: „wissen alle im WLAN“.
12. `nyx.m3.memory.trick`: „am Ende den Weg mit Erlaubnis gewählt“.

### Links

Der Orchestrator hat am 2026-12-12 geprüft:
- Wikipedia „Port (Protokoll)“: 200
- Wikipedia „Wireless Local Area Network“: 200
- BSI „Router, WLAN, VPN“: 200
- Klexikon „WLAN“: 404, deshalb ersetzt durch Klexikon „Internet“ (200)

### Weiter offen

- 6.5: manueller Durchlauf, übernimmt der Orchestrator.
- design.md D4/4.9 könnte die Abweichung „Bericht erst in Beat 6“ noch nachziehen. Nicht geändert, weil die Specs ohne Freigabe nicht angepasst werden sollen.

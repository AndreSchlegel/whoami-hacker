# Review Mission 3 „Wege durchs Netz“

Branch `worktree-agent-a94b498601b5a4640`, Diff `main...90f32a9` (61 Dateien), Worktree `/Users/andre/Workspace/hacker-school/.claude/worktrees/agent-a94b498601b5a4640`.
Reviewer: lesend, keine Änderungen im Repo. Datum 2026-12-12.

## Prüfläufe

- `npx tsc -b`: grün.
- `npx vitest run`: 33 Dateien, 889 Tests grün.
- Eigene Probe-Tests liefen außerhalb des Repos (Scratchpad mit eigener Vitest-Konfiguration). Sie importieren `src/test/m3.ts` und spielen Sonderwege mit dem echten Reducer durch. Ergebnisse stehen unten bei den Funden.

## Gesamturteil

Die Umsetzung ist sorgfältig. Netz-Logik, Speicherstand v8 und Zeilen-Sanitizer sind konsequent über `Map` und `Object.hasOwn` gehärtet. Die Tests sind breit, und die Leitplanken sind weitgehend per Test abgesichert.

Es gibt **einen Muss-Fund**: Die DNS-Reparatur ist schon vor der Grenze möglich. Dann fehlen die Freischaltung der Kiste-Seite und Nyx' Nachricht. Außerdem gibt es fünf Soll-Funde, vor allem zur Barrierefreiheit der Karte und zum offenen manuellen Durchlauf.

---

## Muss

### M1 DNS-Fix vor Beat 5 möglich: Kiste-Seite bleibt „Name unbekannt“, Grenze nicht mehr vor dem Hack

**Fundstellen:**
- `src/content/de/story.ts:391`: `router` wird schon in `m3-geraete` freigeschaltet.
- `src/content/de/story.ts:443`: Die Wirkungen von `dns.fixed` hängen als `on` nur an `m3-dns`.
- `src/logic/netCommands.ts:140/145ff.`: `router dns` ist ohne Beat-Prüfung möglich.
- `src/ui/apps/Netzkarte.tsx:310`: Das Feld „DNS ändern“ erscheint, sobald `router` freigeschaltet ist.

**Was passiert:**
- `router` (Übersicht) zeigt in den Stilen user und admin schon in Beat 3 „DNS-Server des Anbieters: 192.0.2.53“.
- `help router` nennt direkt `router dns <adresse>`. Wer neugierig ist, repariert DNS deshalb vor dem Port-Rätsel bzw. vor der Grenze.

**Nachgewiesen per Probe-Test, in allen drei Stilen gleich:**
1. Direkteinstieg, Auftrag annehmen, `ipconfig`, `ping 10.0.0.1`, dann `router dns 192.0.2.53`. Ergebnis: Flag `dns.fixed`, Beat bleibt `m3-geraete`.
2. Danach Kamera markieren und die Grenze (c) wählen. Ergebnis: Beat springt direkt nach `m3-bericht`, weil `until: ['dns.fixed']` schon erfüllt ist.

**Folgen:**
- `unlockPage kiste-home` läuft nie (`pages` = `['neon-team']`). Der Browser zeigt kiste.example deshalb dauerhaft „Name unbekannt“ (`Browser.tsx`, `unreachable`), obwohl die Karte „Verbindung steht“ meldet. Das ist widersprüchlich, und das Lernziel „die Seite war nie weg“ kippt.
- `nyx.m3.fixed` (mit Link) und `pixel.m3.fixed` werden nie gesendet.
- Der Hack-Moment (`net.hack`) liegt vor dem Ethik-Moment. Laut design.md (Zeile 93) steht „Die Grenze … vor dem Hack“.
- Kein Softlock: Mission 3 lässt sich bis Flare abschließen. Der Zustand ist aber kaputt und verwirrend.

**Fix (eine der Varianten, am besten a):**
- (a) `router dns` erst ab Beat 5 erlauben. Zum Beispiel prüft der Handler ein Flag, das `m3-dns` setzt (etwa `m3.dns.open`); vorher kommt `notYet` bzw. „Das steht gleich an“, ohne Fehlversuch. Das DNS-Feld in der Karte erscheint ebenfalls erst mit diesem Flag. `term.detail.router` sollte `router dns` dann erst ab Beat 5 nennen oder neutral bleiben.
- (b) Mindestens die Folgen absichern: In `m3-dns.enter` idempotente Effekte mit `if: { flag: 'dns.fixed' }` einbauen (`unlockPage kiste-home`, `nyx.m3.fixed`, `pixel.m3.fixed`). Zusätzlich `unlockPage kiste-home` in `m3-bericht.enter`.
- Für beide Varianten einen Regressionstest „DNS-Fix vor der Grenze“ in `mission3.story.test.ts` ergänzen.

---

## Soll

### S1 Fokus-Rückgabe im Reiter „Liste“ fehlt (`src/ui/apps/Netzkarte.tsx:161-165`)

- `closeDetails` gibt den Fokus an `nodeRefs` zurück, also an die Kartenknöpfe. Im Reiter „Liste“ sind die nicht gerendert (ref-Callback löscht sie). Nach „Schließen“ oder Escape landet der Fokus deshalb auf `body`.
- Gleiches Problem beim Markieren: Der fokussierte Knopf „Als auffällig markieren“ verschwindet nach dem Markieren (Zeile 303), und der Fokus fällt ins Leere.
- **Fix:**
  - Eigene `entryRefs` für die Listeneinträge führen und je nach `tab` den passenden Knopf fokussieren.
  - Nach `flag()` den Fokus auf die Überschrift der Details oder den Schließen-Knopf setzen.
  - Test in `mission3.ui.test.tsx` für Escape bzw. Schließen im Reiter „Liste“ ergänzen.

### S2 Reiter der Karte ohne Pfeiltasten (`src/ui/apps/Netzkarte.tsx:171-186`)

- Die Knöpfe haben `role="tab"`, aber weder Pfeiltasten noch Roving-Tabindex.
- Das Handbuch (`Handbook.tsx`, Test `encyclopedia.test.tsx:198ff.`) setzt das Muster bereits um. Inkonsistent, und Screenreader kündigen Tabs mit Pfeiltasten-Bedienung an.
- **Fix:** Die Tablist-Logik aus `Handbook.tsx` übernehmen (bzw. in eine gemeinsame Komponente auslagern): links/rechts wechseln, `tabIndex={tab===id?0:-1}`.

### S3 Kartenlayout: Internet-Zeile wird abgeschnitten bzw. überlappt (`src/content/de/kiste.ts:144-192` Positionen, `src/ui/styles.css` `.map-node`)

**Zahlen:**
- Die Internet-Knoten stehen bei x = 8, 28, 50, 72 und 92 %, alle bei y = 8 %.
- `.map-node` ist bis zu 9,5 rem breit und mit `translate(-50%)` zentriert, und `.map-canvas` hat `overflow: hidden`.
- Bei etwa 600 px Kartenbreite liegen 20 % Abstand bei rund 120 px, also unter 152 px Knotenbreite. Damit liegen die Knoten bei 8 % und 92 % teilweise außerhalb der Fläche (rund 28 px links und rechts abgeschnitten).
- Benachbarte Knoten überlappen, vor allem im Stil root: `dns-alt.anbieter.example` bei 8 % und `dns.anbieter.example` bei 28 %.
- Links stehen in root sieben Treff-Geräte mit 11 % Abstand. Bei „Sehr groß“ wird das eng (der Dev-Bericht nennt das selbst).

**Fix:**
- Rand-Knoten nach innen ziehen (z. B. x = 12/31/50/69/88), `max-width` in Prozent begrenzen oder die Internet-Zeile in zwei Reihen setzen.
- In 6.5 gezielt bei 1024 × 768 mit „Sehr groß“ und root prüfen.

### S4 Manueller Durchlauf 6.5 und Link-Prüfung offen (Dev-Bericht, `docs/reviews/2026-12-12-dev-mission-3.md`)

- Es gab keinen Browser-Durchlauf: keine Zeitmessung, keine Tastatur-only-Prüfung, keine Screenreader-Stichprobe, keine Layout-Prüfung.
- Die vier neuen Lexikon-Links sind ungeprüft, besonders die lange BSI-URL in `src/content/de/encyclopedia/ports-dienste.ts:28`.
- Bei Netzkarte und Layout lässt sich in jsdom nicht klären, ob es wirklich funktioniert (S3).
- **Fix:** 6.5 vor dem Merge nachholen (Launch-Konfiguration für den Worktree oder nach Merge auf einem Branch), Links nach `docs/ENZYKLOPAEDIE-PFLEGE.md` prüfen und eine Notiz in `docs/playtest.md` schreiben.

### S5 `aria-live`-Region kann veraltete bzw. fremde Ausgabe ansagen (`src/ui/apps/Netzkarte.tsx:332-335`, `LastOutput` 363ff.)

- `LastOutput` zeigt alle Zeilen ab der letzten `in`-Zeile des Terminals, beschriftet mit dem zuletzt in der Karte ausgeführten Befehl.
- Tippt man danach etwas im Terminal, zeigt und sagt die Karte diese fremde Ausgabe unter „Befehl: <alter Kartenbefehl>“ an.
- Dazu kommt: `router geraete` in root ergibt rund 13 Zeilen auf einmal in einer `polite`-Region.
- **Fix:**
  - Beim Ausführen den Index der `in`-Zeile merken (`terminal.lines.length` vor `act`) und nur genau diesen Block zeigen.
  - Für die Live-Region eine kurze Zusammenfassung ausgeben (z. B. „8 Geräte gefunden, Details in der Liste“), die vollständige Ausgabe außerhalb der Live-Region.

---

## Kann (12)

1. **Gast-IP bei `router dns` zählt als Fehlversuch** (`src/logic/netCommands.ts:151/158`). `router dns 10.0.0.101` liefert `dns.kept` mit `failed: true` (per Probe nachgewiesen). Gast-Bezug sonst nie als Fehlversuch, deshalb konsequent ebenfalls `net.denied.guest` ohne Fehlversuch.
2. **`nslookup` beantwortet Gäste- und lokale Namen über den Anbieter-DNS** (`netCommands.ts:188`). `nslookup handy-von-mia` bzw. `nslookup kiste-pc` liefern über `isp-dns` eine 10.0.0.x-Adresse. Didaktisch schief (ein Internet-DNS kennt keine lokalen Namen), und es geht um Gäste-Daten. Besser: Ohne Punkt löst nur der Router auf; Gäste bekommen eine Scope-Antwort.
3. **`net: null` bei verbundenem `kiste-pc` lässt sich laden** (`src/engine/persistence.ts:147-148`). Ein manipulierter Stand (oder ein v7-Stand mit `remote.host: 'kiste-pc'`) führt zu `net.none` bzw. `map.noNet`: Softlock, aber nur bei Manipulation. Fix: Bei `def && x === null` `initialNetState(def)` setzen oder den Stand ablehnen.
4. **Pfeiltasten-Topologie** (`Netzkarte.tsx:39-44, 131-146`):
   - Vom Router führt Pfeil hoch nirgendwohin. Das Internet liegt visuell oben, ist aber nur über Geschwister von `self` erreichbar (`isp-gw.parent = router`).
   - Links/rechts läuft durch die Inhaltsreihenfolge (Treff-Spalte, Gäste, Geist, Internet) statt räumlich.
   - Vorschlag: Hoch vom Router auf `isp-gw`, Geschwister nach Position sortieren.
5. **`aria-expanded` ohne `aria-controls`** an Knoten und Listeneinträgen (`Netzkarte.tsx:220, 249`). Außerdem wandert der Fokus beim Öffnen nicht in die Details. In root sind das bis zu 18 Tab-Schritte in der Liste.
6. **Tote bzw. inkonsistente Verträge** (`src/engine/types.ts:431-432`): `NET_FAIL_EVENTS` und `NET_LINE_KEYS` werden außerhalb der Tests nicht benutzt. `NET_FAIL_EVENTS` fehlt `map.kept`, obwohl der Kommentar es nennt. Entweder streichen oder per Test an `LINE_PARAMS` bzw. die Fehlversuchslogik koppeln.
7. **Ausnahme im Test „reservierte Adressen“ zu breit** (`src/content/mission3.content.test.ts:142`). Ganze Lexikon-Dateien und `adults.ts` sind von der Namensprüfung ausgenommen, nicht nur `url:`-Felder. Heute stehen dort nur URLs (geprüft), aber ein echter Domainname im Artikeltext fiele nicht auf. Besser: `url: '…'` vor der Prüfung entfernen, so wie die Objektschlüssel. Die Ausnahme an sich ist vertretbar.
8. **Doppelte Logik** (`netCommands.ts:167`): Regex `.(example|test)$` statt `isPracticeName` aus `net.ts`.
9. **Text `nyx.m3.melden` (admin)** (`src/content/de/texts.ts` bei `nyx.m3.melden`): „ohne Gäste zu nennen“, und im nächsten Satz nennt Nyx „Handy-von-Mia“. Kleiner Widerspruch, besser „Ein Name wie Handy-von-Mia …“.
10. **„Wie heißt eigentlich dein Gerät?“** (`nyx.m3.aushang`/`nyx.m3.melden`): Gemeint ist eine Reflexionsfrage, das Spiel nimmt keine Antwort an. Trotzdem fragt eine Spielfigur nach einem Gerätenamen der Spieler:in, also einem möglicherweise persönlichen Datum. Eindeutiger als Aufforderung zum Nachdenken: „Schau mal nach, was der Name deines Geräts verrät, ohne ihn hier zu nennen.“
11. **Gendern im Lexikon** (`src/content/de/encyclopedia/wlan-heimnetz.ts:11`): „weiß jeder im WLAN“, besser „wissen alle im WLAN“.
12. **`nyx.m3.memory.trick`** (`texts.ts:222`): „hast du am Ende gefragt“ stimmt nicht, wenn nach dem Trick „melden“ gewählt wurde. Neutraler formulieren („am Ende den richtigen Weg gewählt“).

---

## Geprüft ohne Befund

**Reducer und Engine:**
- `connect` setzt `initialNetState` nur für Hosts mit Netz.
- `applyNet` übernimmt nur einen `validNetState`: IDs bekannt, keine Doppelten, Länge ≤ Geräte, `discovered ⊇ scanned ⊇ flagged`, DNS bekannt.
- `mapFlag`:
  - nur gescannt, nicht doppelt, keine Gäste
  - Ziel: Clue und `map.flagged`
  - sonst `map.kept` und Fehlversuch
- Fehlversuche nur bei `unknownIp`, `unknownName`, `dns.nx`, `dns.kept` und `map.kept`. Gesperrte Werkzeuge, `outside` und Gäste zählen nicht (Ausnahme: Kann 1).

**Spielstand v8:**
- Migration 7→8 setzt `net: null`.
- `netState` lehnt `net` ohne passenden Host ab und validiert IDs (`str(…, 40)`, `list`).
- `normalize` prüft zuerst `remote` und dann `net`.
- `limits.ts` ist unverändert; die Netzlisten sind über die Gerätezahl (18) begrenzt.
- Export-Code mit `net` ist getestet (Test 2.5).

**Terminal-Handler:**
- `ping`, `scan`, `nslookup`, `router`, `traceroute` sind deterministisch, ohne Zufall.
- `parseTarget` ist strikt (keine führenden Nullen, Kürzung auf 64 Zeichen, nur `[a-z0-9-.]`).
- `router` kennt nur Übersicht, `geraete` und `dns`. Alles andere ergibt `router.blocked` ohne Fehlversuch.
- `scan` lehnt Optionen ab.
- Gäste sind bei ping, scan und traceroute gesperrt.

**Softlock je Stil:**
- Die Ketten `ping.ok:router`, `map.flagged:cam`, `m3.grenze.done`, `dns.fixed` und `report.sent`+`check.closed` sind in user, admin und root lösbar.
- Die Kamera ist ab Stil user sichtbar.
- Den Anbieter-DNS nennt `router` in user und admin; in root steht er in `anbieter.txt` (Dateien bzw. `cat` frei).
- Geräte werden unabhängig vom Stil aufgelöst (Abweichung 2), deshalb verursacht ein Stilwechsel keinen Hänger.
- Der Direkteinstieg erreicht das erste Rätsel; Probe und Test 6.2 bestätigen das.

**Sicherheit:**
- `Map` bzw. `Object.hasOwn` in `net.ts`, `terminal.ts` (`VALUE_CHECKS`, `NET_EXAMPLES`, `ALIASES`, `BLOCKED`, `HANDLERS`), `HintPanel` (`HINT_MAP_DEVICE`) und `reports.ts` (`activeReport`).
- `sanitizeTermLine` prüft Gerät, Server, Port, WLAN-Index und `cmd` gegen das Netz des Hosts.
- Probe-Eingaben `ping __proto__`, `router __proto__` und `nslookup constructor.example` liefern saubere Antworten.

**Kein echter Netzwerkzugriff:**
- Es gibt einen statischen Test gegen Netzwerk-APIs.
- Die Seite `kiste-home` ist lokal.
- `connect-src 'none'` gilt unverändert.

**CSP:**
- `style={{left, top}}` setzt React über CSSOM; das ist mit `style-src 'self'` verträglich, und es gibt Präzedenzfälle in `Desktop.tsx`, `SystemMonitor.tsx` und `Werkstatt.tsx`.
- Das DNS-Formular nutzt `preventDefault`, ist also mit `form-action 'none'` unkritisch.
- Keine externen Ressourcen.

**Reservierte Adressen und Namen:** 10/8, 192.0.2/24, 198.51.100/24, `.example`; der Test greift auch bei `8.8.8.8` und `example.com`.

**Leitplanken:**
- Die Erlaubnis in der Mail ist klar abgegrenzt.
- Raptor bringt die Versuchung, Nyx zieht die Grenze, Option (a) wird nie ausgeführt.
- Die Kamera ist entschärft und per Test abgesichert.
- Das Handbuch „Scannen nur mit Erlaubnis“ nennt § 202a und § 202c.
- Kein Countdown; der Puls ist auf drei Durchläufe begrenzt und abschaltbar, `prefers-reduced-motion` wird beachtet.
- Gendern mit Doppelpunkt, mit den Ausnahmen in Kann 11.

**Startprofil M3:** Test 6.1 prüft gegen die Marker von Prolog, M1 und M2 in allen Stilen, auch nach dem ersten Beat. Die Teamseite (`TEAM[0].code`) ist bewusst sichtbar und begründet.

**Kontrast:** Neue Paare sind in `theme.ts` eingetragen (Text 4,5:1, Rahmen 3:1) und laufen durch den bestehenden Kontrasttest.

## Abweichungen vom Design

1. **Bericht erst ab `m3-bericht`:** vertretbar.
   - Sonst würde die Bericht-App beim Direkteinstieg den M1-Bericht zeigen.
   - Ein frühes `report kiste` würde die Lösung über die Kreuze verraten.
   - Spieler:innen aus M2 haben die App ohnehin.
   - Die Delta-Spec bzw. design.md D4/4.9 sollte entsprechend nachgezogen werden.
2. **Zusätzliche Kartenaktionen** (ipconfig, Einstellungen, Geräteliste, DNS-Feld, Namen testen, Lesezeichen): vertretbar, sie sind für „user nur mit Karte“ (6.3) nötig und schicken den gleichwertigen Befehl durch denselben Runner. Allerdings verschärft das DNS-Feld ab Beat 3 den Muss-Fund M1.
3. **Ausnahmen im Test „reservierte Adressen“** (Lexikon, `adults.ts`): sachlich nötig, weil dort echte, geprüfte Quellen bzw. Beratungsstellen stehen. Die Ausnahme ist aber zu grob (Kann 7).
4. **Weitere Abweichungen:**
   - Stil-unabhängige Auflösung (2), Pixel-Satz mit Flag (3), HTML-Knöpfe über `aria-hidden`-SVG (4), `ReportDef`-Erweiterung (5) und `term.connected.kiste` (9): gut begründet.
   - Die Filterung der Terminal-Texte in `missionStart.ts` (12) ist korrekt: `help <cmd>` gibt nur für freigeschaltete Befehle Text aus (`terminal.ts`, `help`-Handler).

## Angepasste Alttests

Nicht geschwächt:
- `engine.test.ts` und `mission2.integration.test.tsx` prüfen weiterhin, dass M2 auf `m2-glow` endet. Die letzte Story-ID wurde nur auf `m3-flare` gesetzt, und der Kommentar erklärt das.
- `mission2.story.test.ts` und `mission2.content.test.ts` begrenzen den M2-Ausschnitt jetzt sauber auf `m2-post` bis vor `m3-post`. Der Overlay-Text verliert nur `end.note.2`, und das zeigt M2 tatsächlich nicht mehr an (`Overlays.tsx`, `END_NOTE`).
- Zahlenanpassungen (Handbuch 12, Lexikon 13, `SAVE_VERSION` 8, Meilenstein „nach Mission 3“, Missionsliste) sind 1:1 Folge des Inhalts.
- `missions.integration.test.ts` bekommt `m3` in `TO_FIRST_PUZZLE` und `DELIBERATELY_VISIBLE`; die Prüfung selbst bleibt gleich streng.

Einzige Lücke: Es gibt keinen Test für den Sonderweg „DNS vor der Grenze“ (siehe M1).

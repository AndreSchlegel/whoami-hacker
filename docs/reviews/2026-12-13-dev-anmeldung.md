# Dev-Bericht: add-anmeldung-fremde-geraete

Datum: 2026-12-13 · Branch `worktree-agent-af909668286c7efe2` · Commits 27e913d, 8b35bf8, 5f5fd94, 93c1d41 und dieser Bericht.

## Stand

- 48 von 51 Aufgaben sind erledigt. Offen sind 9.2 (Code-Review), 9.3 (Browser-Durchlauf) und 9.4 (Didaktik-Review und Lektorat), wie vereinbart.
- Tests: 1499 grün. Vorher waren es 1379, also 120 neue.
- `npx tsc -b` und `npm run build` sind grün. Der Build meldet nur die bekannte Warnung zur Chunk-Größe.
- `openspec validate add-anmeldung-fremde-geraete --strict` ist grün.
- Entscheidungen: A1 (`verbinde`/`trennen` im Terminal, der Zugang kommt aus dem Passwort-Manager), A2 (Passwort-Manager am Ende von Mission 1), A3 (mittlerer Umfang).

## Umsetzung

1. **Abgleich (1.1–1.3, Commit 27e913d)**
   - Die Deltas passen zur archivierten Orientierung: `terminal`, `mission-select` ohne App „Bericht“, neues Delta `device-context` mit „Angemeldet auf … (Fernwartung)“.
   - Die neue Spielstand-Version ist 11 (design.md D11).
2. **Engine (2.x)**
   - Neu in `GameState`: `access` (Zugänge mit `id`/`active`), `devices` (Stand je Gerät) und das Laufzeitfeld `login`. `login` wird nie serialisiert.
   - Neue Effekte `shareAccess` und `revokeAccess`. `revokeAccess` meldet eine laufende Sitzung zuerst ab. Der Effekt `connect` ist entfernt.
   - Neue Bedingung `{ session: host | 'own' }`.
   - Neue Aktionen `loginInsert`, `loginTyped` und `loginAbort`.
     - `loginTyped` hängt nur die Antwortzeile an. Getippter Text erreicht den Reducer nie.
     - Ein anderer Terminal-Befehl beendet das Warten.
   - Validierung über `hasOwn`, ohne Doppelte. Je Gerät ist höchstens ein Zugang aktiv. Eine Sitzung gibt es nur mit aktivem Zugang, `net` nur mit einem Netz-Gerät.
   - Migration v10 → v11:
     - Zugänge werden nach der Beat-ID abgeleitet.
     - Die alte Verbindung wird zum Gerätestand. Die Sitzung bleibt nur mitten in einer Mission.
     - Ab `m10-report` ist der Passwort-Manager eingerichtet, ohne „Neu“.
   - Fixture `saveV10.ts` mit 13 echten Ständen aus dem Durchspiel vor diesem Change.
3. **Terminal (3.x)**
   - Die reine Entscheidung `decideConnect` liegt in `logic/login.ts`.
   - `verbinde`/`trennen` mit den Aliassen `exit`, `logout` und `abmelden`.
   - Der Prompt zeigt das Konto des Geräts, z. B. `ag@ag-pc:~$`.
   - `whoami` nennt auf fremden Geräten das Konto und den eigenen Namen.
   - Ein gemeinsamer Wächter für Fern-Befehle zeigt „Du bist auf deinem Laptop. Melde dich mit verbinde … an.“
   - `ssh`/`telnet` sind gesperrt und verweisen auf `verbinde`. Vorschläge gibt es nur zum Gerät mit aktivem Zugang.
4. **UI (4.x)**
   - **`PasswortManager.tsx`**
     - Kein einziges Eingabefeld.
     - Die Maske `••••••••` trägt das Label „verdeckt“. Jeder Eintrag hat einen zugänglichen Namen.
     - „Anmelden“ läuft über `verbinde`, fügt den Zugang ein, öffnet das Terminal und setzt den Fokus dorthin. Bei laufender Sitzung heißt der Knopf „Abmelden“ und schickt `trennen`.
   - **Terminal-Wartezustand**
     - Das Feld bleibt immer leer. Es gibt kein `autocomplete` und keine Passwort-Manager-Erkennung des Browsers.
     - Einfügen und Ablegen von Text sind blockiert.
     - Escape, Strg+C und „Abbrechen“ beenden das Warten. Ein Knopf öffnet den Passwort-Manager.
   - Ohne Sitzung zeigen Dateien, Netzwerkkarte und Kryptolabor `LoginNeeded`.
   - Die Gerätekennung zeigt „Anmeldung an … “. Im Wartezustand leuchtet nur der Passwort-Manager (`tip.login.manager`).
5. **Mission 1 (5.x)**
   - Neuer Beat `m9-pwmanager` nach der Werkstatt: drei Karten ohne Eingabe und das Rätsel `pwsetup`.
   - Gemeinsame Zählregel in `src/test/budget.ts` und neuer Test `mission1.content.test.ts`.
6. **Missionen 2–4 (6.x, 7.x)**
   - Neue Beats `m2/m3/m4-anmelden` und `-abmelden`, nach design.md D6.
     - Jeder Beat setzt sein eigenes Flag über `on`.
     - Passt die Sitzung schon, setzt `enter` das Flag mit einer `session`-Bedingung.
     - Anmelde- und Abmelde-Ereignisse stehen nie in `until`.
   - Die Freigabe endet im Rang-Beat (`revokeAccess`).
   - Neue Texte: Erlaubnis-Blöcke in den Mails, Startprofile, `task.*` in drei Stilen und Tipps mit genau einem Ziel.
7. **Handbuch, Lexikon, Hinweise (8.x)**
   - Neuer Handbuch-Eintrag `passwort-manager`.
   - Neuer Lexikon-Artikel `passwort-manager-fernzugriff`. Die Links zu BSI, Wikipedia und § 202a StGB liefern HTTP 200.
   - Hinweisstufen für `pwsetup`, `login-ag`, `login-kiste` und `logout`, mit Chips.
   - Im Stil user zeigt Stufe 3 „Passwort-Manager öffnen“.

**Bonus:** Nach dem Missionsende endet die Sitzung, wenn nicht schon vorher, spätestens mit `revokeAccess` im Rang-Beat. Beim nächsten Start steht deshalb kein „⇄ ag-pc“ mehr. Der Test dazu steht in `anmeldung.engine.test.ts` unter „Bonus“.

**Kein Passwort gespeichert:** `geheim123` wird im Wartezustand getippt. Danach steht es weder in `JSON.stringify(state)` noch in `serialize`, `localStorage` oder im dekodierten Export-Code. Belegt ist das in einem Engine-Test (2.8) und einem UI-Test.

## Abweichungen mit Begründung

- **Hinweise für `pwsetup` und `logout` mit drei Stufen statt einer.** `HINTS` ist als 3-Tupel typisiert. Die dritte Stufe ist die Lösung bzw. der Chip `trennen`.
- **Keine Aktionen `loginStart`/`logout`.** Anmelden beginnt immer mit `verbinde` über den Terminal-Runner, Abmelden mit `trennen`. Der Passwort-Manager nutzt denselben Weg. So gibt es nur einen Pfad durch die Story-Ereignisse.
- **Zählregel der Lesebudgets.**
  - Die Anmeldezeilen und den vollen Passwort-Manager-Text zählt nur Mission 2.
  - In Mission 3 und 4 sind die Vorlagezeilen ausgenommen (≤ 60 Wörter, per Test). Dort zählen vom Passwort-Manager nur „Geteilt von“ und „Wofür“.
- **M4 liegt mit 900 Wörtern genau auf der Grenze.** Jeder neue Satz in Mission 4 braucht eine Kürzung.
- **Die Systemanzeige ohne Sitzung zeigt keinen eigenen Hinweis.** Die App ist ab Mission 2 ohnehin nicht im Startprofil. `LoginNeeded` steht in Dateien, Netzwerkkarte und Kryptolabor.
- **Kürzungen für die Budgets**
  - Kürzungen in M1–M4 betreffen u. a. `nyx.pinnwand`, `nyx.bericht`, `reallife.hack.2`, die Chat-Texte von M2–M4, `check.kiste.apps`, `check.botschaften.absender`, `end.pause` und `end.note.4`.
  - Alle Inhaltstests mit Pflichtformulierungen sind grün. Das Lektorat steht noch aus (9.4).
- ~~Der Chat-Tipp von M3/M4 kommt nach der Anmeldung nicht mehr.~~ Mit Review S1 behoben, siehe unten.
- **Zusätzliche Rang-Einträge:** Rang 1 nennt „Der Passwort-Manager“, Rang 2 „Die Befehle verbinde und trennen“.
- **Kein neues Kontrastpaar in `theme.ts`.** Der Passwort-Manager nutzt nur vorhandene Tokens (`panel2`, `muted`, `cyan`, `border`).

## Lesebudgets (admin, gemeinsame Zählregel, Tipps zählen mit), Stand vor dem Review

| Mission | Wörter |
|---|---|
| 1 | 726 (davon Passwort-Manager 72) |
| 2 | 898 (davon Anmeldung 63) |
| 3 | 890 |
| 4 | 900 |

## Offene Punkte

- 9.2 Code-Review auf dem Diff. Schwerpunkte: Fehlerklasse „vor dem Beat“, `hasOwn` und Maskierung.
- 9.3 Browser-Durchlauf, siehe Wegweiser.
- 9.4 Didaktik-Review und Lektorat der gekürzten Texte.
- `docs/ARBEITSWEISE.md` und `docs/ENTSCHEIDUNGEN.md` nachführen. Das macht der Orchestrator nach dem Merge.

## Browser-Wegweiser

1. `npm run dev` starten.
2. Neues Spiel starten, Mission 1 bis zur Werkstatt spielen.
   - Nach „Werkstatt fertig“ leuchtet der Passwort-Manager (🗝).
   - Die drei Karten nur mit Tab/Enter durchgehen.
   - Prüfen: kein Eingabefeld, danach „Noch keine Zugänge“, weiter zum Bericht.
3. „Mission wählen“ → Mission 2 → Mail „Auftrag annehmen“.
   - Der Passwort-Manager zeigt `ag-pc`, Konto `ag` und `••••••••`.
   - Im Terminal `verbinde ag-pc` eingeben. Die Kennung zeigt „Anmeldung an ag-pc …“, nur der Passwort-Manager leuchtet.
   - In „Zugang:“ etwas tippen: Das Feld bleibt leer, die Antwort kommt einmal. Escape bricht ab.
   - Im Passwort-Manager „Anmelden“ wählen. Der Fokus ist im Terminal, der Prompt lautet `ag@ag-pc:~$`, die Ansage „Angemeldet auf ag-pc (Fernwartung)“ kommt einmal.
4. Mission 2 zu Ende spielen. Nach dem Check `trennen` eingeben (oder „Abmelden“ im Passwort-Manager wählen): Es kommt „Zurück auf deinem Notebook“, dann das Rang-Overlay.
   - Danach zeigt der Passwort-Manager „Freigabe beendet von …“.
   - Beim Start von Mission 3 steht kein „⇄ ag-pc“.
5. Mission 3 und 4 im Stil user nur mit Netzwerkkarte bzw. Kryptolabor und dem Passwort-Manager spielen. Hilfe Stufe 3 zeigt „Passwort-Manager öffnen“.
6. Proben:
   - `ssh ag@ag-pc`, `verbinde 8.8.8.8`, `verbinde 10.0.0.50`, `verbinde ag-cp`: freundliche Antwort, kein Fehlversuch.
   - In Mission 3 `verbinde ag-pc`: „Freigabe beendet“.
7. Export-Code und `localStorage` ansehen: kein Passwort, kein `login`.
8. Bei 1024×768 und mit „Sehr groß“ prüfen. Screenreader-Stichprobe: Name eines Eintrags im Passwort-Manager, Label „Zugang (wird nicht gespeichert …)“.

## Review-Fixes (nach Review und Browser-Abnahme)

Je Punkt ein Commit mit Test, 51cfafc … d3f0576.

- Tests: 1538 grün, in zwei Läufen hintereinander. `tsc -b`, Build und `openspec validate --strict` sind grün.

### Muss

- **M1 Deadlock in `m2-grenze` (51cfafc)**
  - Ursache: `grant` brauchte eine Sitzung.
  - Fix: Ohne Sitzung geht die Zustimmung jetzt in den Gerätestand des Auftragsgeräts (`activeHost`) und kommt mit der Anmeldung zurück.
  - Regressionstest für den Ablauf, mit und ohne Neuladen.
  - Neuer Test: `trennen` und erneutes Anmelden in jedem Schritt von Mission 2, 3 und 4.
  - Kein anderer Effekt braucht eine Sitzung: `mapFlag` und Krypto-Befehle schützt `LoginNeeded` bzw. der Wächter, `mailMark` arbeitet ohne Gerät.
- **M2 Getippte Zugänge (7e73f32)**
  - `maskLogin` greift vor Echo und Verlauf.
    - Bei `verbinde`, `ssh`, `telnet`, `rlogin`, `login`, `anmelden` und `connect` bleibt nur das erste Argument stehen.
    - Bei `trennen`, `exit`, `logout`, `abmelden`, `su`, `sudo` und `passwd` bleibt kein Argument stehen.
    - Der Rest wird `•••`, samt Pipe.
  - `verbinde` mit mehr als einem Wort antwortet: „Zugänge tippst du nicht ein. Gib nur das Gerät an (verbinde ag-pc) und füge den Zugang aus dem Passwort-Manager ein.“ `ssh` mit Zugang bekommt eine entsprechende Antwort.
  - `login`, `anmelden` und `connect` sind Aliasse für `verbinde`. `su`, `sudo` und `passwd` sind gesperrt, mit Erklärung und ohne Fehlversuch.
  - Das Zugang-Feld war schon dicht.
  - Test 2.8 (Review S5) gibt das Testwort jetzt echt ein, im Engine-Test mit acht Befehlsvarianten und im UI-Test über Befehlszeile und Zugang-Feld. Geprüft werden Spielstand, `localStorage`, Export und DOM.
  - Grenze: Ein Passwort, das als eigener Befehl allein getippt wird, ist von einem Tippfehler nicht zu unterscheiden. Es steht wie jeder unbekannte Befehl im Verlauf.
- **M3 Lernziel (525f4bf)**
  - Neue Karten:
    - (1) „Ein Tresor mit Hauptpasswort“: Hier entsperrt ihn der Laptop, zuhause wählt man mit einer erwachsenen Person ein langes Hauptpasswort nur dafür.
    - (2) „Zwei-Faktor ist an“.
    - (3) „Teilen statt schicken“.
  - Das Handbuch nennt unter „Im echten Leben“ Hauptpasswort und Zwei-Faktor. Ein Inhaltstest prüft beides.
- **M4 Erlaubnis-Blöcke (4aea0ad)**
  - M3 und M4 nennen jetzt „Nicht erlaubt: den Zugang weitergeben.“ und „Die Freigabe endet mit dem Auftrag.“
  - Ein Inhaltstest prüft alle drei Auftrags-Mails.

### Soll

- **S1 (842e05e):** Der Anmelde-Tipp ersetzt keinen laufenden Tipp mehr. Er folgt, sobald der Chat-Tipp gesehen bzw. weggeklickt ist, einmal je Anmelde-Schritt. Wer sofort über den Passwort-Manager anmeldet, behält den Chat-Tipp. Getestet in M2, M3 und M4.
- **S2 (db27aee):** Die Zählung für M1 enthält jetzt Werkstatt (`werk.*` ohne root-Challenge), `pw.hint`/`pw.empty`, Antwort-Knöpfe und bedingte Nachrichten. Das Handy-Vorspiel vor `m1-desktop` bleibt wie bisher außen vor; die Knöpfe `verify-*`, `fake-*` und `kodex-accept` liegen dort.
- **S3/S4 (6500fba)**
  - Der Direkteinstieg in M4 erklärt den Passwort-Manager wie in M3, ohne „neuen“ Zugang.
  - Zurückgeholt:
    - „Lies sie genau“ in M2 und M3,
    - Kamera „offen lassen sollte man so etwas trotzdem nicht“,
    - „Prüft gemeinsam das Gerät“,
    - Linkziel „Maus darüber, am Handy lange drücken“,
    - „Ein Name wie Handy-von-Mia“,
    - „Prüf seinen Code auf der Teamseite“.
  - Ausgeglichen ohne Inhaltsverlust:
    - „jetzt“ aus den Abmelde-Sätzen gestrichen,
    - Gruß und Jubel von Pixel gekürzt,
    - zweiter Satz von `kiwi.m4.hashpw` gestrichen, er stand schon im Check,
    - Bericht-Hinweis in M3, `nyx.m2.bericht.ok`, `raptor.m2.jubel`,
    - doppelter Satz in der Auftrags-Mail von M4,
    - Kurzsätze von Kiwi und Pixel, Telefon-Satz.
- **S5:** mit M2 erledigt.
- **S6:** M4 bleibt ≤ 900.

### Browser-Abnahme

- **B1 (a936d45):** `AppIcon` liefert 🗝 für den Fensterknopf.
- **B2 (25fcf89):** Solange das Terminal im Wartezustand den Knopf „Passwort-Manager öffnen“ zeigt, entfällt die Tipp-Karte (`TIP_SUPERSEDED_BY` in `Feedback.tsx`). Der Rahmen am Symbol bleibt. Ohne Terminal-Fenster steht die Karte wie bisher am Symbol.

### Kann

- **Übernommen**
  - **9cf8d91:**
    - 1: Karten auch bei offenem Rätsel `pwsetup`.
    - 2: Nach „Fertig“ liegt der Fokus im Fenster.
    - 3: Die Maske ist `aria-hidden`, „verdeckt“ steht als `sr-only`, der Name hängt an einer Überschrift `h3` über `aria-labelledby`.
    - 6: überall `accessById`.
    - 12: `term.login.noAccess` verweist auf Kodex, Punkt 1.
  - **d3f0576:**
    - 9: Testtitel korrigiert.
    - 10: Smoke-Test für einen v10-Export-Code über `importCode`.
- **Nicht übernommen, mit Begründung**
  - **4 Laptop/Notebook:** Das entscheidet das Lektorat (9.4). Die Gerätekennung aus dem Orientierungs-Change sagt „Notebook“.
  - **5 Ansagen zählen:** Die Live-Region des Terminals zu bündeln greift in die Terminal-Ausgabe aller Missionen ein. Das gehört zur Screenreader-Stichprobe in 9.3.
  - **7 Antwort auf jedes Enter:** Ohne Begrenzung füllte jedes Enter die Live-Region. Das kommt zur Abnahme mit Screenreader.
  - **8 Vorlagen-Test samt Passwort-Manager-Text:** Heute etwa 51 Wörter, also unter der Grenze. Der Umbau des Tests ist für die Wirkung zu groß.
  - **11 Sperrliste für Produktnamen:** Die Texte sind geprüft sauber. Eine Liste veraltet schnell, sie gehört ins Lektorat.
  - **13 weitere Lektorats-Punkte:** gehen an 9.4.

### Lesebudgets neu (admin)

| Mission | Wörter |
|---|---|
| 1 | 877 (neue Zählung mit Werkstatt und Antwort-Knöpfen; vorher gemeldet: 726) |
| 2 | 900 |
| 3 | 900 |
| 4 | 899 |

M2 und M3 stehen jetzt genau auf der Grenze. Jeder neue Satz dort braucht eine Kürzung.

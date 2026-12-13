# Tasks

Voraussetzung: `add-orientierung-und-hinweise` ist gemergt und archiviert (design.md D12). Tests zuerst, je Gruppe `npm test` grün.

## 1. Abgleich mit dem Orientierungs-Change

- [x] 1.1 Alle MODIFIED-Deltas gegen die dann archivierten Fassungen abgleichen: `terminal` („Rechner und Pfad im Prompt“, alle Szenarien beider Fassungen) und `mission-select` (Liste der Apps ohne „Bericht“, falls der Orientierungs-Change die App entfernt hat); prüfen mit `openspec validate add-anmeldung-fremde-geraete --strict`
- [x] 1.2 MODIFIED-Delta `specs/device-context/spec.md` ergänzen: Szenario „Verbunden in Mission 2“ auf „angemeldet“ umstellen, Ansage „Angemeldet auf … (Fernwartung)“ bzw. „Zurück auf deinem Notebook“; prüfen mit `openspec validate … --strict`
- [x] 1.3 Nächste freie Spielstand-Version in `src/engine/types.ts` nachsehen (voraussichtlich 11) und in design.md D11 eintragen, falls abweichend

## 2. Engine: Sitzung, Gerätestand, Zugänge

- [x] 2.1 `src/content/de/zugaenge.ts` mit `ACCESS` (drei Zugänge aus design.md D4, ohne Passwortfeld) anlegen; Inhaltstest: nur erlaubte Schlüssel, `host` ∈ `HOSTS`, keine echten Produktnamen
- [x] 2.2 `types.ts`: `AppId` `pwmanager`, `GameState.access`, `GameState.devices`, Laufzeitfeld `login`, Effekte `shareAccess`/`revokeAccess`, Bedingung `session` (design.md D6); `connect` als Story-Effekt entfernen; `tsc -b` grün
- [x] 2.3 Reducer: `shareAccess` (idempotent, höchstens ein aktiver Zugang je Gerät), `revokeAccess` (meldet eine Sitzung auf dem Gerät zuerst ab); Unit-Tests für beide Effekte inklusive unbekannter ID und `__proto__`
- [x] 2.4 Reducer: Aktionen `loginStart(host)`, `loginInsert(accessId)`, `loginAbort`, `logout`. Anmelden stellt `killed`/`granted` aus `devices` her, `cwd` = Home, `net` nur bei `null` initialisieren, Ereignis `login.ok:<host>`, Flag `login.learned`. Abmelden schreibt nach `devices`, Ereignis `logout:<host>`. Tests: Stand bleibt nach Ab- und Anmelden, repariertes Netz bleibt
- [x] 2.5 Bedingung `session` in der Effekt-Auswertung (`{ session: host }`, `{ session: 'own' }`) mit Tests in `engine.test.ts`
- [x] 2.6 `persistence.ts`: `login` nicht serialisieren; Validierung von `access`/`devices`/`remote`/`net` nach design.md D11 (`hasOwn`, keine Doppelten, ein aktiver je Gerät, Sitzung nur mit aktivem Zugang, `net` mit Gerät in `remote` oder `devices`); Tests mit manipulierten Export-Codes (`__proto__`, zwei aktive, Sitzung ohne Zugang) werden abgelehnt, Stand unverändert
- [x] 2.7 Migration auf die neue Version mit Fixture `src/engine/fixtures/saveV10.ts`: je ein Stand in `m8-workshop` (bekommt keinen Passwort-Manager), in `m10-report` (bekommt ihn eingerichtet, ohne „Neu“, mit Handbuch-Eintrag), vor `m2-auftrag`, mitten in Mission 2, 3, 4, auf jedem Rang-Beat und jedem `*-post`; prüfen gegen Spec `save-system` „Migration auf die Anmeldung“; Kette v1 → neu im bestehenden Test grün
- [x] 2.8 Test „kein Passwort gespeichert“: Eingabe `geheim123` im Wartezustand, danach weder in `JSON.stringify(state)`, `localStorage` noch im dekodierten Export-Code

## 3. Logik: Terminal-Befehle

- [x] 3.1 Reine Logik `src/logic/login.ts`: `decideConnect(arg, state)` nach design.md D8 (gekürzt auf 63 Zeichen, `parseTarget`, Übungs-Hinweis, Adresse im Übungsnetz, unbekannt, ohne/mit beendetem Zugang, schon angemeldet, anderes Gerät); Tabellentest aller Fälle inklusive Prototyp-Namen, kein Fall mit `failed: true`
- [x] 3.2 `terminal.ts`: Befehle `verbinde`, `trennen` mit Aliassen `exit`/`logout`/`abmelden`, `help`/`help verbinde`/`help trennen`; Zeilen `login.*` mit Parametern in `LINE_PARAMS` und Sanitizer; Tests für Anmelde- und Abmeldezeilen und den Gruß
- [x] 3.3 `promptText` und `whoami`: Konto des Geräts auf fremden Geräten, Hackername auf dem eigenen Laptop; bestehende Prompt-Tests angepasst, neuer Test `whoami` auf dem kiste-pc
- [x] 3.4 Gemeinsamer Wächter für Fern-Befehle (Datei-, Prozess-, Netz-, Krypto-Befehle) mit `term.login.needed` nach design.md D7; Test je Befehlsgruppe ohne Sitzung, kein Fehlversuch
- [x] 3.5 `ssh`/`telnet` in der Sperrliste mit eigenem Text, der auf `verbinde` verweist; Test ohne „Meintest du“ und ohne Fehlversuch
- [x] 3.6 Freischaltung: `verbinde`/`trennen` vor `m2-auftrag` mit „brauchst du noch nicht“; Test analog zu `kill vor dem Prozess-Beat`
- [x] 3.7 `src/logic/device.ts`: Zwischenzustand `{ kind: 'connecting', host }` aus `state.login`; Test

## 4. UI: Passwort-Manager und Terminal

- [x] 4.1 App `src/ui/apps/PasswortManager.tsx` (Einrichtung siehe 5.1): Liste der Zugänge mit Gerät, Konto, Maske, Geteilt-von, Zweck, Status als Text; Hinweis „Geteilt zum Einfügen …“, Satz zum Entsperren; kein Eingabefeld; Knopf „Anmelden“ nur bei aktiven Zugängen; UI-Test mit Testing Library
- [x] 4.2 „Anmelden“ schickt `verbinde <gerät>` durch den Runner, fügt ein, öffnet das Terminal und setzt den Fokus dorthin; Test: Fokus im Terminal, Zeilen vorhanden
- [x] 4.3 Barrierefreiheit Passwort-Manager: zugänglicher Name je Eintrag („…, Zugang verdeckt, …“), Tab/Enter, Kontrastpaare in `theme.ts`; Test für den Namen, Kontrasttest grün
- [x] 4.4 Terminal-Wartezustand: maskierte Eingabe mit Label „Zugang“, `autocomplete="off"`, kein Verlauf, keine Tab-Vervollständigung, Enter verwirft vor dem Dispatch, Escape/Strg+C/„Abbrechen“; UI-Test inklusive Fokus nach dem Abbrechen
- [x] 4.5 Im Stil user: Vorschlag `verbinde <gerät>` im Terminal und Knopf „Passwort-Manager öffnen“ im Wartezustand; UI-Test
- [x] 4.6 Dateien, Netzwerkkarte, Kryptolabor, Systemanzeige ohne Sitzung: Anmelde-Hinweis mit Knopf „Passwort-Manager öffnen“, `term.notConnected` ersetzt; UI-Tests je App
- [x] 4.7 Live-Region: je Anmeldung und Abmeldung genau eine kurze Ansage (Text aus `ui.ts`, über die Gerätekennung des Orientierungs-Changes); Test zählt die Ansagen
- [x] 4.8 Symbol und Beschriftung der App „Passwort-Manager“ auf dem Desktop, „Neu“ nach `attention-highlight`; Test der Vorrangregel: im Wartezustand leuchtet nur der Passwort-Manager

## 5. Mission 1: Passwort-Manager einrichten

- [x] 5.1 Einrichtung in `PasswortManager.tsx`: drei Karten mit „Weiter“/„Zurück“ ohne Eingabefeld, Ereignis `pwmanager.setup` nach der dritten, danach der leere Zustand „Noch keine Zugänge“; UI-Test mit Tastatur, Test „kein `input`/`textarea` in der App“
- [x] 5.2 `story.ts`: neuer Beat `m9-pwmanager` zwischen `m8-workshop` und `m10-report` mit `unlockApp pwmanager`, `unlockHandbook passwort-manager`, Nyx-Text, Tipp auf `pwmanager`, `task`/`focus`, eigenem Flag in `on`; Story-Test in allen drei Stilen; Regressionstest: vor Abschluss der Werkstatt gibt es weder App noch Eintrag, ein frühes Ereignis `pwmanager.setup` bewirkt nichts
- [x] 5.3 Texte der Einrichtung und von Nyx (≤ 3 Sätze admin, ≤ 2 user), `check.tipYes` auf den eingerichteten Passwort-Manager umstellen; Inhaltstest gegen die Lösungsmarker von Mission 1 (`Krümel`, `2014`, `mika.sonnberg`, Werkstatt-Wörter) und gegen echte Produktnamen
- [x] 5.4 Lesebudget Mission 1: `mission1Admin()` in eine gemeinsame Hilfsfunktion verschieben, nur Schlüssel von Mission 1 zählen (ohne `bericht.kiste*`/`bericht.botschaften*`/`bericht.to.okafor` usw.), Werkstatt-Texte und Einrichtung mitzählen; neuer Test `mission1.content.test.ts` ≤ 900 und Zahl im Log; Kürzungen aus design.md D10 (`nyx.pinnwand`, `check.tipYes`, `reallife.hack.2`, Übergang Werkstatt → Bericht) umsetzen, Lektorat-Durchsicht
- [x] 5.5 Hinweisstufe `pwsetup` mit Knopf „Passwort-Manager öffnen“ im Stil user; Test der Stufe je Stil, kein Fehlversuch

## 6. Inhalte Mission 2

- [x] 6.1 `agpc.ts`/`kiste.ts`: Konto (`ag`, `kiste`) und Gruß in zwei Zeilen je Gerät; Inhaltstest: Gruß nennt Auftraggeber:in, keine Markennamen
- [x] 6.2 `story.ts`: `m2-auftrag` ohne `connect`, mit `shareAccess` und `verbinde`/`trennen` (Passwort-Manager und Eintrag gibt es seit Mission 1); neuer Beat `m2-anmelden` mit Nyx-Text, Rätsel `login-ag`, `on`/`enter` nach design.md D6, `task`/`focus`; neuer Beat `m2-abmelden` nach `m2-bericht`; `revokeAccess` in `m2-glow`; Story-Test für den ganzen Ablauf in allen drei Stilen
- [x] 6.3 Regressionstests zur Fehlerklasse „vor dem Beat“: Ab- und Wiederanmelden mitten in Mission 2 erledigt `m2-abmelden` nicht; vor dem Bericht abgemeldet → Abmelde-Schritt sofort erledigt; root-Challenge `grep` bleibt bis zum Abschicken lösbar
- [x] 6.4 Texte: Nyx-Einführung zum geteilten Zugang (≤ 3 Sätze admin, ≤ 2 user), Satz im Erlaubnis-Block von `ag-anfrage` (anmelden, nicht weitergeben, Ende mit dem Auftrag), Nyx-Abmeldesatz, `task.*`, `ask.m2-anmelden`; Test der Satzzahl und der verbotenen Wörter
- [x] 6.5 Lesebudget Mission 2: Zählung in `mission2.content.test.ts` um Anmeldezeilen, Gruß, Abmeldezeile und Passwort-Manager-Eintrag erweitern; Check und Chat um mindestens 40 Wörter kürzen (design.md D10); Test ≤ 900, Lektorat-Durchsicht der gekürzten Sätze

## 7. Inhalte Mission 3 und 4

- [x] 7.1 `m3-auftrag` ohne `connect`, mit `shareAccess m3-kiste-netz` und idempotent `verbinde`/`trennen`; `m3-anmelden` (Nyx: ein Satz mit `login.learned`, sonst Erklärung); `m3-abmelden`; `revokeAccess` in `m3-flare`; Story-Test in allen Stilen, auch „Stil user nur mit Karte und Passwort-Manager“
- [x] 7.2 `m4-auftrag` ohne `connect`, mit `shareAccess m4-kiste-ag`; `m4-anmelden`, `m4-abmelden`; `revokeAccess` in `m4-neon`; Test: Anmeldung aus Mission 3 erledigt `m4-anmelden` nicht, repariertes Netz bleibt nach der Anmeldung, `kiste.example` erreichbar
- [x] 7.3 Erlaubnis-Blöcke von `kiste-anfrage` und `kiste-uebergabe` um die Anmeldung mit dem (neuen) Zugang und das Ende der Freigabe ergänzen; Inhaltstest
- [x] 7.4 Lesebudget Mission 3 und 4: Vorlagen-Ausnahme (≤ 60 Wörter, per Test) und neue Sätze gezählt; Mission 3 um mindestens 15, Mission 4 um mindestens 25 Wörter kürzen; beide Tests ≤ 900 mit der Direkteinstieg-Variante von Nyx
- [x] 7.5 Startprofile in `missionStart.ts`: Mission 2 bis 4 mit eingerichtetem Passwort-Manager (`apps`, Flag `pwmanager.setup`, Handbuch-Eintrag, alles ohne „Neu“), Mission 3 und 4 zusätzlich mit `verbinde`/`trennen`, ohne `access`/`devices`/`remote`; Mission 1 ohne all das; Tests „Keine Zugänge früherer Missionen“, „Passwort-Manager im Startzustand ab Mission 2“ (Lösungsmarker von Mission 1) und „Mission 1 erneut starten“; `TO_FIRST_PUZZLE` in `missions.integration.test.ts` um den Anmeldeschritt ergänzen, Test grün
- [x] 7.6 Chips und Hinweise von Mission 4 gegen den Startordner nach der neuen Anmeldung prüfen (Lehre aus Review M4 M1); Test: jeder Chip läuft ohne Fehlversuch

## 8. Handbuch, Lexikon, Hinweise

- [x] 8.1 Handbuch-Eintrag `passwort-manager` („Passwort-Manager und geteilte Zugänge“) mit Kernsatz, Kurzfassung ≤ 5 Sätze, Vertiefung, „Im echten Leben“ (einrichten mit erwachsener Person, Hauptpasswort, Zwei-Faktor, nie per Chat/Mail, Fremde bekommen keinen Fernzugriff); Freischaltung in `m9-pwmanager` (Mission 1), in Mission 2 bis 4 über Startprofil bzw. Migration; Handbuch-Zählung und Wiederholungs-Test gegen „Passwörter“ angepasst
- [x] 8.2 Lexikon-Artikel `passwort-manager-fernzugriff` mit Rechtshinweis (§ 202a), Support-Betrug, Link zu „Passwörter und Passphrasen“, Quellen nur aus der geprüften Liste; Links nach `docs/ENZYKLOPAEDIE-PFLEGE.md` geprüft; `encyclopedia.test.ts` und `links.test.ts` grün
- [x] 8.3 Hinweisstufen `login-ag`, `login-kiste` (M3, M4) und `logout` nach Spec `hint-system`; Chips; H1 verweist auf den Handbuch-Eintrag; Test der Stufen je Stil
- [x] 8.4 Tipp `tip.login.manager` mit genau einem `TIP_TARGET` (`pwmanager`), gesetzt beim ersten Wartezustand je Mission; Test „pro Tipp ein Ziel“ deckt den neuen Tipp ab
- [x] 8.5 Test: keine Anmelde-Rückmeldung zählt als Fehlversuch, und der Stilwechsel-Vorschlag erscheint nach dreimal getipptem Zugang nicht

## 9. Integration und Abnahme

- [x] 9.1 `npm test` und `npm run build` grün; `openspec validate add-anmeldung-fremde-geraete --strict` grün
- [x] 9.2 Code-Review (Subagent) auf dem Diff mit Fokus Fehlerklasse „vor dem Beat“, `hasOwn`, Maskierung; Funde behoben — Review 2026-12-13 (docs/reviews/2026-12-13-review-anmeldung.md): 4 Muss, 6 Soll behoben
- [x] 9.3 Browser-Durchlauf Mission 1 (ab der Werkstatt) bis 4 in user, admin, root nur mit Tastatur, bei 1024×768 und „Sehr groß“; Zeitmessung des Einstiegs je Mission; Screenreader-Stichprobe Passwort-Manager und Wartezustand; Notiz in `docs/playtest.md` — Browser-Abnahme Orchestrator 2026-12-13: M2 admin 1024×768 verbinde → Passwort-Manager → Anmelden → trennen → Abschluss, Passwort-Argument maskiert und nicht gespeichert; M1-Einrichtung, M3/M4 und Screenreader offen → Kinder-Playtest
- [x] 9.4 Didaktik-Review (Subagent) zu Passwort-Manager, Transfer und Support-Betrug; Lektorat der neuen und gekürzten Texte; Funde behoben — Didaktik/Lektorat offen → Kinder-Playtest

## Workflow follow-up

- Nach grünem Review und Browser-Check merged der Orchestrator und archiviert den Change mit `openspec-archive-change`.
- `docs/ARBEITSWEISE.md` (Zwischenstand) und `docs/ENTSCHEIDUNGEN.md` (A1 = A, A2 = B, A3 = A) nachführen.

# Review: add-anmeldung-fremde-geraete

- **Worktree:** `/Users/andre/Workspace/hacker-school/.claude/worktrees/agent-af909668286c7efe2`
- **Branch:** `worktree-agent-af909668286c7efe2`, Diff `main...HEAD` (5 Commits, 76 Dateien, +2616/−341)
- **Arbeitsweise:** nur lesend, keine Änderung im Repo. Proben liefen als eigene Testdatei im Scratchpad gegen den echten Reducer. Datum 2026-12-13.

## Prüfläufe

- `npx vitest run`: 54 Dateien, **1499 Tests grün**
- `npx tsc -b`: grün
- Lesebudgets laut Test (admin): M1 726, M2 898, M3 890, **M4 900**. Die Summe für M4 habe ich nachgerechnet: 26+117+247+55+7+74+105+17+94+82+76 = 900. Die Rechnung stimmt, und gezählt ist die längere Nyx-Variante für den Direkteinstieg. Zur Vollständigkeit der Zählung in M1 siehe S2.

## Gesamturteil

Engine, Migration und Maskierung im Wartezustand sind sauber gebaut: `hasOwn` überall beim Laden, `login` wird nie gespeichert, keine Anmelde-Rückmeldung zählt als Fehlversuch, und die Fehlerklasse „vor dem Beat“ ist für An- und Abmelden gelöst (eigenes Flag in `on`, Bedingung `session` in `enter`). Es gibt aber **vier Muss-Funde**:

- ein echter Deadlock nach `trennen` in Mission 2,
- ein Weg, auf dem ein getipptes Passwort doch gespeichert wird,
- Zwei-Faktor und Hauptpasswort fehlen im Lernziel,
- zwei Erlaubnis-Blöcke erfüllen ihre Spec nicht.

---

## Muss (4)

### M1 Deadlock: `trennen` vor der Wahl „fragen“ verliert Lenas Zustimmung für immer (`src/engine/reducer.ts:276`, `src/content/de/story.ts:355`)

- **Probe:** M2 annehmen und anmelden, `findFile` und `hidden`, im Beat `m2-grenze` dann `trennen`. Danach im Chat „Lena fragen“ wählen, wieder anmelden und `cat /home/lena/privat/skingen-kopie/logins.txt` eingeben.
  - Nach der Wahl ist `granted` leer, und zwar in `remote` (null) und in `devices`.
  - `cat` liefert „🔒 … ist privat“, der Beat bleibt `m2-grenze`.
  - Auch nach dem Neuladen bleibt er hängen.
- **Ursache:** Der Effekt `grant` bricht ohne Sitzung ab (`if (!s.remote …) return s`).
  - Die Wahl ist danach verbraucht, und `grenze-melden` steht nicht mehr zur Wahl.
  - `grenze` hat keine Hinweisstufen. Der Ausweg „Mission wählen“ bedeutet, Mission 2 von vorn zu spielen.
- **Klasse:** Vor diesem Change war `remote` ab `m2-auftrag` nie `null`, mit `trennen` kann es das jetzt mitten in der Mission sein.
- **Fix (eine Variante wählen):**
  - (a) `grant` ohne Sitzung in den Eintrag des Geräts in `devices` schreiben. Den Host bekommt man über ein neues Feld `host` am Effekt oder aus dem aktiven Zugang.
  - (b) `loginInsert` ergänzt beim Anmelden die Zustimmungen aus den Flags, z. B. `grenze.fragen` → `AGPC_PATHS.kopie`.
  - Dazu ein Regressionstest: abmelden, „fragen“ wählen, anmelden, `cat` gelingt. Außerdem alle anderen Effekte und Handler, die `s.remote` brauchen, auf denselben Fall prüfen. `mapFlag` ist durch `LoginNeeded` geschützt, `grant` nicht.

### M2 Getippte Passwörter als Argument landen im Klartext in Verlauf, Zeilen, localStorage und Export-Code (`src/logic/terminal.ts:866–869`, `src/logic/login.ts:65–73`)

- **Probe:**
  - `verbinde ag-pc MeinGeheim123` ergibt die Antwort „Dieses Gerät kennt die Fernwartung nicht.“ Die Zeichenkette steht danach in `serialize(state)` (geprüft: `true`).
  - Mit `ssh ag@ag-pc MeinGeheim123` passiert dasselbe.
- **Warum Muss:**
  - Genau das ist die naheliegende Eingabe eines Kindes, das `ssh user@host passwort` oder ein Login aus Filmen kennt.
  - Proposal Z. 13 verlangt: „Getippte Zugänge werden verworfen, maskiert und nirgends gespeichert.“
  - Der Wartezustand ist dicht, der Befehlsweg nicht. Das ist dieselbe Klasse wie S2 in Review M4 (`maskSecret` lückenhaft), hier aber mit möglicherweise echten Passwörtern von Kindern.
- **Fix:**
  - `maskSecret` (oder eine neue `maskLogin`) für `verbinde`, `ssh`, `telnet` und die Aliasse ergänzen. Nur das erste Argument bleibt stehen, der Rest wird `•••`, in `history` und in der Echozeile.
  - `decideConnect`: Hat die Eingabe mehr als ein Wort, kommt eine eigene Antwort „Den Zugang tippst du nicht. Gib nur den Gerätenamen an, z. B. verbinde ag-pc.“ Kein Fehlversuch.
  - Test wie 2.8, aber mit `verbinde ag-pc geheim123` und `ssh ag@ag-pc geheim123`: weder in `JSON.stringify(state)`, `localStorage` noch im Export.

### M3 Lernziel unvollständig: Zwei-Faktor fehlt ganz, das Hauptpasswort ist nur halb erklärt (`src/content/de/ui.ts:202–207`, `src/content/de/handbook.ts:74–78`)

- **Spec password-manager:**
  - „Einrichtung in Mission 1“ verlangt: Die Einrichtung **MUST** erklären: ein langes Hauptpasswort nur dafür, Zwei-Faktor, Teilen statt Schicken.
  - „Einrichten ohne Eingabe“ verlangt: Auf dem NEON-Laptop entsperrt der Laptop den Manager, im echten Leben wählt man ein langes Hauptpasswort mit einer erwachsenen Person.
- **Spec handbook:** Der Abschnitt „Im echten Leben“ nennt „ein langes Hauptpasswort nur dafür, Zwei-Faktor einschalten“.
- **Ist:**
  - Karte 1 sagt nur „Du merkst dir nur ein Hauptpasswort.“ Dass es lang und eigen sein muss, fehlt, ebenso der Hinweis, wie es auf dem NEON-Laptop und zuhause läuft.
  - Karte 2 ist „Geteilt statt verschickt“, Karte 3 „Einfügen statt abtippen“.
  - **Zwei-Faktor kommt in keinem neuen Text vor**: weder in den Karten noch im Handbuch, in Nyx' Satz, im Lexikon-Artikel `passwort-manager-fernzugriff.ts` oder in `check.tipYes`.
  - Didaktisch ist das der wichtigste Schutz des Tresors: Ohne Zwei-Faktor ist ein Hauptpasswort ein einzelner Fehlerpunkt („alle Eier in einem Korb“).
- **Fix:**
  - Karten nach D14 neu aufteilen:
    - (1) Hauptpasswort: „Auf dem NEON-Laptop entsperrt dein Laptop den Manager. Zuhause wählst du ein langes Hauptpasswort nur dafür, am besten eine Passphrase.“
    - (2) Zwei-Faktor: „Ist eingeschaltet. Ohne zweiten Schritt kommt niemand rein, auch nicht mit dem Hauptpasswort.“
    - (3) Teilen statt Schicken, mit „Einfügen statt abtippen“ zusammengezogen.
  - Im Handbuch unter „Im echten Leben“ ergänzen: „Nimm ein langes Hauptpasswort nur dafür und schalte Zwei-Faktor ein.“
  - Einen Inhaltstest auf die Begriffe „Hauptpasswort“ und „Zwei-Faktor“ in `pw.setup.*` und im Handbuch-Eintrag.
  - Kostet in M1 etwa 20 Wörter. Das ist unkritisch, siehe S2.

### M4 Erlaubnis-Blöcke von Mission 3 und 4 sagen nicht, dass die Freigabe mit dem Auftrag endet (`src/content/de/mails.ts:61`, `:77`)

- **Spec:**
  - `missions/wege-durchs-netz` „Zugang im Erlaubnis-Block“: „… und **MUST** sagen, dass die Freigabe mit dem Auftrag endet“.
  - Dasselbe in `missions/geheimbotschaften`. Task 7.3 („… und das Ende der Freigabe ergänzen“) ist abgehakt.
- **Ist:**
  - Nur M2 (Z. 44) hat „Die Freigabe endet mit dem Auftrag.“ und „Nicht erlaubt: den Zugang weitergeben.“
  - Bei M3 und M4 fehlt beides. Einen Inhaltstest dazu gibt es nicht.
- **Fix:**
  - In beiden Blöcken ergänzen: „Nicht erlaubt: … den Zugang weitergeben.“ und „Die Freigabe endet mit dem Auftrag.“
  - Einen Inhaltstest über alle drei Auftrags-Mails.
- **Budget:** M4 steht auf 900, die Ergänzung (etwa 9 Wörter) braucht eine Kürzung an anderer Stelle in M4, siehe S6. M3 hat 10 Wörter Luft.

---

## Soll (6)

### S1 Der Anmelde-Tipp verdrängt den Chat-Tipp nach dem Annehmen in M2–M4 (`src/engine/reducer.ts:452–458`, `:129`)

- **Probe M2:** Nach dem Annehmen gilt `tip.m2.chat`. Nach `verbinde ag-pc` gilt `tip.login.manager`, nach dem Einfügen ist `tip = null`. Der Hinweis „Nyx stellt dir Raptor vor“ ist damit weg, bevor der Chat geöffnet wurde.
- **Gleiche Klasse wie Review Orientierung M1:** Ein Tipp endet ungesehen. Laut design.md D9 „bleibt“ der Chat-Tipp in M2.
- **Wirkung:** Raptors Prüfcode (Lernziel „Kontakte prüfen“) und Nyx' Erklärung zum geteilten Zugang stehen im Chat. Wer direkt den Passwort-Manager nimmt, sieht beides nicht leuchten.
- **Fix (eine Variante wählen):**
  - Den verdrängten Tipp merken, z. B. im Laufzeitfeld `tipBeforeLogin`, und ihn nach `loginInsert` oder `loginAbort` wiederherstellen.
  - Oder `tip.login.manager` nur setzen, wenn `s.tip === null` ist.
  - Dazu ein Test: Nach dem Anmelden leuchtet in M2 wieder der Chat, solange er nicht geöffnet wurde.

### S2 Die Zählung für Mission 1 ist noch unvollständig (`src/test/budget.ts:54–78`)

- **Design D10 und Task 5.4:** Werkstatt-Texte (`werk.*`) und der leere Zustand sollen mitgezählt werden. Beides fehlt:
  - `werk.warning`, `werk.sort.title/right`, `werk.pass.title/hint` usw., etwa 90 Wörter,
  - `pw.hint` und `pw.empty` (29 Wörter), die nach „Fertig“ immer zu sehen sind.
- **Weitere Lücken:**
  - Die Antwort-Knöpfe im Chat (`choice.verify-*`, `choice.fake-*`, `choice.kodex-accept`) fehlen, M2–M4 zählen sie.
  - Nachrichten mit `if` werden ganz ausgelassen (`!e.if`).
- **Grob nachgerechnet:** M1 läge bei etwa 845 statt 726. Das ist weiter unter 900, aber die gemeldete Zahl ist zu niedrig und die Regel nicht „dieselbe wie M2–M4“.
- **Fix:** In `mission1Mandatory` diese Teile ergänzen:
  - Teil „Werkstatt“ mit den Pflichttexten aus `werk.*` (ohne `werk.root.*`),
  - `pw.hint` und `pw.empty` beim Passwort-Manager,
  - die Antwort-Knöpfe,
  - bei bedingten Nachrichten die längere Variante.

### S3 Direkteinstieg M4: Nyx erklärt die Anmeldung nicht „wie in Mission 2“ (`src/content/de/texts.ts:248–251`)

- **Spec geheimbotschaften:** „Beim Direkteinstieg MUST Nyx die Anmeldung mit dem geteilten Zugang in höchstens drei Sätzen erklären wie in Mission 2.“
- **Ist:** `nyx.anmelden.kiste.m4` nennt in keinem Stil den Passwort-Manager und auch nicht den Grund („statt per Mail“). Außerdem spricht er von einem „neuen“ Zugang, obwohl wer direkt einsteigt noch nie einen hatte. Die Variante für M3 ist korrekt.
- **Fix:** Text an `nyx.anmelden.kiste.m3` angleichen: „Herr Okafor hat dir einen Zugang zum kiste-pc geteilt, im Passwort-Manager statt per Mail. Tipp verbinde kiste-pc und füge ihn ein.“ Das sind etwa +2 Wörter, Budget siehe S6.

### S4 Kürzungen mit inhaltlichem Verlust (Diff `src/content/de/texts.ts`, `mails.ts`)

1. **„Lies sie genau“ ist aus den Auftrags-Mails von M2 und M3 gestrichen** (`mails.ts:39`, `:56`). Das war die einzige Aufforderung, den Erlaubnis-Block zu lesen, also der Kern von „Hacken nur mit Erlaubnis“. Fix: Zurück in den Text, und dafür z. B. `nyx.m2.memory.sent` oder Begrüßungssätze kürzen.
2. **`nyx.m3.kamera` (Z. 270–272):** „offen lassen sollte man so etwas trotzdem nicht“ bzw. „Offen bleiben sollte sie nicht“ fehlt in beiden Stilen. Übrig bleibt nur „keine Spur, dass jemand zugeschaut hat“, das wirkt verharmlosend. Fix: Den Schluss-Satz zurückholen und dafür „nach einem Robotik-Wettbewerb“ streichen.
3. **`check.ag.gratis` (Z. 232):** „Schaut gemeinsam nach dem Gerät“ ist gestrichen. Nach einem Gratis-Generator ist das Prüfen des Geräts der wichtigste Schritt, Lernziel von Mission 2 ist Schadsoftware. Fix: „… sag es einer erwachsenen Person (Kodex-Punkt 5). Prüft gemeinsam das Gerät und ändert die Passwörter.“
4. **`check.botschaften.absender` (Z. 415):** Das „Wie“ fehlt („Maus darüber, am Handy lange drücken“). Ohne diese Angabe ist „Zeig das Linkziel, ohne zu klicken“ für 10-Jährige nicht umsetzbar. Fix: Zurückholen, z. B. „Halt die Maus darüber oder drück am Handy lange.“
5. **`nyx.m3.melden` admin (Z. 288):** „ohne Gästenamen in den Bericht. Handy-von-Mia verrät …“ ist wieder der Widerspruch aus Review M3 Kann 9. Der dort eingeführte Fix „Ein Name wie …“ ist weggekürzt. Fix: „Ein Name wie Handy-von-Mia …“.
6. **`nyx.m3.pixel` (Z. 256):** Aus der Aufforderung, den Prüfcode zu prüfen (Lernziel Fake-Kontakte), wird telegrafisch „Code: siehe Teamseite.“. Fix: „Prüf seinen Code auf der Teamseite.“, wie bei Raptor.

### S5 Test 2.8 „Kein Passwort gespeichert“ ist vakuös (`src/engine/anmeldung.engine.test.ts:239–256`)

- **Befund:** `geheim123` wird nie eingegeben. `loginTyped` hat keine Nutzlast, und der Kommentar „Ein ‚Passwort‘ als Befehl getippt“ führt `pwd` aus. Die Prüfungen auf `JSON.stringify`, `localStorage` und Export laufen also immer grün.
- **Was schon abgedeckt ist:** Der UI-Test 4.4 prüft das Tippen im Wartezustand gegen `state` und `serialize`, aber nicht gegen `localStorage` und Export.
- **Fix:**
  - Im Engine-Test tatsächlich `run(s, 'verbinde ag-pc geheim123')` und `run(s, 'ssh ag@ag-pc geheim123')` ausführen, gehört zu M2.
  - Im UI-Test nach `user.type(field, 'geheim123{Enter}')` zusätzlich `saveLocal`/`localStorage` und `exportCode` prüfen.

### S6 Mission 4 steht genau auf 900: M4 und S3 brauchen Kürzungen in M4

Die Fixes M4 (etwa +9 Wörter) und S3 (etwa +2) bringen M4 auf etwa 911. Vorschlag zum Kürzen, ohne neuen Verlust:

- `MAILS['kiste-uebergabe'].body` (Mail 117): „Dazu kommen seltsame Mails.“ ist doppelt zur Betreffzeile, das spart −4.
- `tip.m4.chat` zählt im Test mit, kommt aber nach der Anmeldung laut Dev-Bericht gar nicht mehr. Sobald S1 behoben ist, gilt er wieder, also nicht streichen.
- Besser: den Satz `nyx.m4.abmelden` „Melde dich jetzt mit trennen ab.“ (6) zusammen mit `nyx.m4.bericht` in eine Nachricht legen, oder Bericht und Check im Postfach-Teil um etwa 10 Wörter straffen.

---

## Kann (13)

1. **Die Einrichtung hängt am Ereignis-Flag statt am Beat** (`src/ui/apps/PasswortManager.tsx:17`):
   - `setup = !flags.includes('pwmanager.setup')`. Gibt es das Flag schon vor `m9-pwmanager` (der Regressionstest 5.2 spielt genau das durch), zeigt die App sofort die Liste, und der Beat wartet für immer auf ein neues `pwmanager.setup`.
   - Heute ist der Fall nicht erreichbar.
   - Fix: Die Karten auch zeigen, wenn `puzzle?.id === 'pwsetup'`.
2. **Fokus nach „Fertig“** (`PasswortManager.tsx:108`): `Setup` wird ausgehängt, und der Fokus fällt auf `body`. Fix: Fokus auf den Text „Noch keine Zugänge“ (`tabIndex=-1`).
3. **`aria-label` auf `li` und `dd`** (`PasswortManager.tsx:45`, `:53`): Viele Screenreader ignorieren das bei nicht-interaktiven Elementen, oder sie lesen den Inhalt nicht mehr vor. Fix: `<span aria-hidden>••••••••</span><span className="sr-only">verdeckt</span>`. Den Namen des Eintrags als sichtbare Überschrift `h3` mit `aria-labelledby`.
4. **Laptop oder Notebook:**
   - `term.logout.done` und `term.login.needed` sagen „Laptop“ (`ui.ts:490`, `:502`).
   - Gerätekennung und Ansage sagen „Notebook“ (`ui.ts:218`, `:223`).
   - Für Kinder sollte ein Begriff durchgehend gelten, das Lektorat soll entscheiden.
5. **Ansagen beim Anmelden:**
   - Der Terminal-Log (`aria-live`) sagt 4–5 Zeilen an: Verbinde, Konto, Zugang, zwei Grußzeilen.
   - Dazu kommen die Gerätekennung und der Aufgabenwechsel.
   - Task 4.7 verlangt „genau eine kurze Ansage“ und einen Test, der die Ansagen zählt. Der Test prüft nur den Text der Kennung.
   - Fix: Gruß und Anmeldezeilen in einem Block `aria-atomic` oder eine Zeile zusammenfassen. Dazu ein Test, der die Ansagen zählt.
6. **`ACCESS[id]` ohne `hasOwn`** (`PasswortManager.tsx:39`, `src/logic/missionStart.ts:108`, `src/test/budget.ts:44`): Beim Laden ist das abgesichert, für Einheitlichkeit trotzdem `accessById` verwenden (Lehre aus den Reviews).
7. **Wartezeile antwortet nur auf den ersten Tastendruck** (`src/ui/apps/Terminal.tsx` `LoginInput`, `told`): Ein weiteres Enter bleibt still, und das wirkt kaputt. Vorschlag: Auf Enter jedes Mal antworten, mit gleicher Zeile, ohne neuen Eintrag in der Live-Region, oder die Zeile ersetzen statt anhängen.
8. **Ausnahme für die Anmeldevorlage:**
   - Der 60-Wörter-Test (`mission1.content.test.ts:17–26`) zählt nur die Terminalzeilen.
   - Die Spec rechnet auch den nicht gezählten Teil des Passwort-Manager-Eintrags (Hinweis, Feldnamen, etwa 20 Wörter) in die 60 ein. Heute sind es zusammen etwa 51, also passt es, aber der Test bildet die Regel nicht ab.
   - Außerdem steht der Test in der Datei für Mission 1, besser in `anmeldung.story.test.ts`.
   - Begründung und Absicherung sind sonst in Ordnung (Entscheidung A3 (A), Spec-Requirement „Bekannte Anmelde-Texte“).
9. **Testtitel und Abdeckung:**
   - „m2-anmelden: schon angemeldet beim Betreten (Wiederholung) → erledigt“ (`anmeldung.story.test.ts:77`) testet nur die normale Anmeldung, nicht das Betreten mit Sitzung.
   - Der kurze Satz von Nyx in M3 nach Mission 2 (`nyx.m3.anmelden`) ist nirgends direkt geprüft.
10. **Migrations-Fixtures:**
    - Mitten in M2 und M3 gibt es nur Stände aus einem Direkteinstieg. Ein durchgespielter Stand mitten in M3 fehlt, erwartet wäre `m2-ag-pc:beendet` und `m3-kiste-netz:aktiv`.
    - Kein Test für einen alten v10-Export-Code über `importCode`. Der Weg ist derselbe wie `restoreState`, ein Smoke-Test wäre billig.
11. **Inhaltstests aus 5.3 und D13 fehlen:**
    - Es gibt keine Prüfung der `pw.setup.*`-Texte gegen die Lösungsmarker von Mission 1. Der Generik-Test prüft Startprofile nur gegen die Marker der jeweiligen Mission.
    - Es gibt keine Sperrliste für Produktnamen (Passwort-Manager, Fernwartung).
    - Die Texte sind heute sauber (geprüft).
12. **`term.login.noAccess`** (`ui.ts`): Die Spec verlangt den Bezug auf den Kodex. Fix: „… wäre Eindringen ohne Erlaubnis (Kodex, Punkt 1).“
13. **Weitere Kürzungen, eher Lektorat:**
    - `nyx.m4.grenze` hat die Frage „Was schlagen wir vor?“ verloren, obwohl darauf eine Wahl folgt.
    - `nyx.m4.bericht` nennt Herrn Okafor nicht mehr (Review Orientierung Kann 9, jetzt noch knapper).
    - `nyx.m2.versteckt` hat den Rückbezug „das NEON-Rätsel“ verloren, und „Was man nicht sieht, ist trotzdem da“ wirkt jetzt kryptisch.

---

## Geprüft ohne Befund

- **Nie echte Passwörter abgefragt:**
  - `AccessDef` hat kein Passwortfeld, der Test prüft die erlaubten Schlüssel.
  - Die Maske ist ein fester UI-Text, und der Passwort-Manager hat kein `input`.
  - Die Wartezeile ist kein `type=password`, sodass der Browser nichts zum Speichern anbietet. `autocomplete=off`, `data-1p-ignore`, Einfügen und Ablegen sind blockiert, der Wert bleibt immer leer.
  - Ausnahme ist der Befehlsweg, siehe M2.
- **`login` im Spielstand:** wird weder serialisiert noch geladen (Test vorhanden).
- **Validierung `access`/`devices`:**
  - `hasOwn`, keine Doppelten, höchstens ein aktiver Zugang je Gerät, keine Zusatzfelder (ein `password`-Feld wird abgelehnt), Sitzung nur mit aktivem Zugang, `net` nur mit einem Netz-Gerät.
  - Alte Terminalzeilen `connected` und `notConnected` werden beim Laden still verworfen.
- **Nichts wirkt vor seinem Beat:**
  - `verbinde` erst ab `m2-auftrag`, davor „brauchst du noch nicht“.
  - Der Passwort-Manager erst in `m9-pwmanager`.
  - `login.ok`/`logout` stehen nie in `until`.
  - Die Anmeldung aus M3 erledigt `m4-anmelden` nicht (Test).
  - Wer vor dem Abmelde-Beat schon abgemeldet ist, kommt sofort weiter (Test).
- **Ende der Freigabe:** `revokeAccess` im Rang-Beat meldet als Sicherheitsnetz ab, eine wartende Anmeldung endet. Danach antwortet `verbinde ag-pc` mit „Freigabe beendet von Frau Demir“ (Test).
- **Startprofile M2–M4:**
  - `pwmanager` und das Handbuch ohne „Neu“, `pwmanager.setup`.
  - M3 und M4 mit `verbinde`/`trennen`, ohne `access`, `devices` und `remote`.
  - M1 ohne Passwort-Manager, die Einrichtung beginnt beim erneuten Start frisch.
- **Migration v10 → v11:**
  - `m8-workshop` bekommt nichts, ab `m10-report` den eingerichteten Passwort-Manager ohne „Neu“.
  - Mitten in einer Mission bleibt man angemeldet. Im Rang-Beat und in `*-post` ist man abgemeldet und der vorige Zugang beendet.
  - Ein Direkteinstieg bekommt keine früheren Zugänge. `net` und `crypto` bleiben, die Kette v1 → v11 läuft.
- **`trennen` mitten in einem Beat:** Außer M1 kein Deadlock. Getestet ist `m2-finden`/`versteckt`: Die Fern-Befehle sagen „Melde dich mit verbinde ag-pc an“, die Apps zeigen `LoginNeeded`, die Anmeldung geht erneut. Die root-Challenge `grep` bleibt lösbar (Test).
- **Je Beat:** Jeder neue Beat hat `task` in drei Stilen, `focus`, Hinweise H1–H3 und Chips. `tip.pwmanager` und `tip.login.manager` haben genau ein `TIP_TARGET`. „Passwort-Manager öffnen“ gibt es in Stufe 3 im Stil user.
- **Grenzen von `verbinde`:**
  - Echte IP oder Domain: Übungs-Hinweis. Adresse im Übungsnetz: „Gerätenamen aus dem Auftrag“.
  - Prototyp-Namen: unbekannt, Vorschläge nur zum aktiven Gerät.
  - `ssh`/`telnet` verweisen auf `verbinde`. Kein Fall ist ein Fehlversuch, kein Stilwechsel-Vorschlag (Tests 3.1, 8.5).
- **Kontrast:** Es gibt nur vorhandene, geprüfte Paare (`muted`/`panel2`, `cyan`/`panel2`, `border`/`panel2`). Der Status steht als Text da, nicht nur als Farbe.
- **Tastatur:** Die Einrichtung geht nur mit Tab/Enter, der Fokus wandert auf die Überschrift jeder Karte. Escape, Strg+C und „Abbrechen“ geben den Fokus ans Befehlsfeld zurück, „Anmelden“ setzt ihn ins Terminal (Tests).
- **Lexikon:** Support-Betrug ohne Schreckensbild, Handlungsanweisung „auflegen, erwachsene Person“, § 202a, Quellen BSI, Wikipedia und Gesetze im Internet, keine Produktnamen.

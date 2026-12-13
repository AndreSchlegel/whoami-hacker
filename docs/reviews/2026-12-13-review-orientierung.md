# Review: add-orientierung-und-hinweise

- **Worktree:** `/Users/andre/Workspace/hacker-school/.claude/worktrees/agent-a3f9b25ce39c2a0b8`
- **Branch:** `worktree-agent-a3f9b25ce39c2a0b8`, Diff `main...HEAD` (13 Commits, 81 Dateien, +4693/−522)
- **Arbeitsweise:** nur lesend, keine Änderung im Repo (`git status` sauber). Datum 2026-12-13.

## Prüfläufe

- `npx vitest run`: 49 Dateien, 1366 Tests grün, kein Flake. Einzige Meldung ist der bekannte jsdom-Hinweis zu `getContext`.
- `npx tsc -b`: grün.
- Lesebudget per `--silent=false` ausgelesen: M2 854, M3 900, M4 900 (Stil admin, Zählweise der Tests).
- Zwei Proben als Wegwerf-Tests im Scratchpad gegen den Worktree-Code (danach gelöscht):
  1. Chat-Fenster offen, Terminal vorn, Grenze M2 beginnt. Ergebnis: `tip.m2.grenze` ist nach 2 s `null`, obwohl der Chat nie vorn war (`readUpTo.nyx` bleibt unter der Nachrichtenzahl).
  2. `saveV9M3` migriert, Mail geöffnet: Vorgewählt ist „Danke für deinen Bericht“ (`reply-ag`), nicht die neue Auftrags-Mail `kiste-anfrage`. Zweite Probe: Mail-Fenster schon offen, Beat `m2-bericht` beginnt, Mail-Symbol angeklickt. Ergebnis: Der aktive Reiter bleibt „Mein Postfach“.

## Gesamturteil

Die Umsetzung ist sorgfältig, Datenschutz beim Freitext und Migration sind solide. Ein Muss betrifft genau den gemeldeten Fall, also die Grenze bei offenem Chat hinter dem Terminal: Dort verschwindet der Tipp, bevor das Kind ihn sieht.

---

## Muss (1)

### M1 Chat-Tipp endet im Hintergrund-Fenster: Grenz-Tipp verschwindet ungesehen

**Fundstelle:** `src/ui/apps/Chat.tsx:86-90`

```ts
const chatTip = conv === 'nyx' && tipTarget(state.tip) === 'chat';
const allShown = shown >= messages.length;
useEffect(() => {
  if (chatTip && allShown) act({ type: 'dismissTip' });
}, [chatTip, allShown, act]);
```

**Was passiert:**
- Die Tipp-Animation (`shown`) läuft auch in einem Fenster, das nicht vorn ist.
- Ist der NEON-Chat offen, aber hinter dem Terminal (der typische Fall an der Grenze in M2, M3 und M4), wird `tip.mN.grenze` nach etwa 3 × 0,9 s gelöscht.
- Die Tipp-Karte erscheint also kurz oder gar nicht. Per Probe nachgewiesen (siehe oben).

**Verstoß:** Laut Spec attention-highlight „Genau ein Ziel je Tipp“ endet der Tipp, „sobald die Spieler:in die wartende Nachricht im Chat **sieht**“. Das Szenario „Chat schon offen“ verlangt, dass der Tipp erst beim Nach-vorn-Holen endet.

**Abmilderung:** Das Chat-Symbol leuchtet weiter mit Zahl, weil der Lesestand korrekt `active` beachtet. Gerade der Grenz-Tipp ist aber die Abhilfe für den gemeldeten Befund L1.

**Test:** Test 4.2 (`src/ui/orientierung.ui.test.tsx:226-241`) rendert `<ChatApp />` ohne Fenster. Damit gilt `WindowActive` als `true`, und der Test hält das falsche Verhalten fest.

**Fix:**
1. In `Chat.tsx` die Bedingung an den Lesestand koppeln: `if (chatTip && active && readUpTo >= messages.length) act({ type: 'dismissTip' })`, oder mindestens `&& active`.
2. Test 4.2 im Desktop mit Chat hinten wiederholen: Der Tipp bleibt, bis der Chat über Taskleiste oder Symbol nach vorn kommt.

---

## Soll (6)

### S1 Öffnen der Mail beendet jeden Tipp, auch die Chat-Tipps an den Grenzen (`src/ui/Desktop.tsx:128`)

- **Befund:** `if (app === 'mail' || app === tipApp) act({ type: 'dismissTip' })`. In `m4-grenze` kommt gleichzeitig Okafors Mail mit Zahl 1. Ein Kind öffnet naheliegend die Mail, und damit endet `tip.m4.grenze` (Ziel ist der Chat).
- **Verstoß:** Laut Spec endet ein Tipp beim Öffnen *seines Ziels*. Das Leuchten springt zwar nach der Vorrang-Regel auf den Chat, die Erklärung ist aber weg.
- **Fix:** `app === 'mail'` nur noch für Tipps mit Ziel `mail` (also nur `app === tipApp`). Ausnahme ist `tip.desktop`, das ohnehin auf `mail` zeigt. Dazu einen Test: Mail öffnen in `m4-grenze` lässt `tip.m4.grenze` stehen.

### S2 Migration hängt die Antwort-Mail hinter die neue Auftrags-Mail: Die Mail-App zeigt den falschen Brief (`src/engine/persistence.ts:324`, `src/ui/apps/Mail.tsx:20`)

- **Befund:**
  - `newMails.push(def.replyMail)` setzt `reply-ag` ans Ende, also hinter `kiste-anfrage`.
  - `OwnInbox` wählt beim Öffnen die *letzte* Mail vor.
  - Mit `saveV9M3` (Tipp „Öffne Mail“) sieht das Kind „Danke für deinen Bericht“ statt des neuen Auftrags mit „Auftrag annehmen“. Per Probe nachgewiesen.
  - Die Zahl 1 bleibt stehen, bis es die richtige Mail findet.
- **Fix:** Die Antwort-Mail vor der ersten ungelesenen Mail einfügen, oder einfacher `OwnInbox` beim Öffnen die neueste *ungelesene* Mail vorwählen lassen, sonst die letzte. Test 10.2 um „vorgewählt ist `kiste-anfrage`“ ergänzen.

### S3 Mail-Fenster schon offen: Ein neues Formular öffnet nicht „Bericht verfassen“ (`src/ui/apps/Mail.tsx:234`)

- **Befund:**
  - `useState<Box>(unopened ? 'compose' : 'own')` wirkt nur beim Einhängen.
  - In M1 und M2 bleibt die Mail oft offen (Auftrag gelesen und angenommen).
  - Kommt der Bericht-Beat, leuchtet das Mail-Symbol (Fokus-App, `newApps`). Ein Klick holt das Fenster nur nach vorn, und es bleibt auf „Mein Postfach“. Per Probe nachgewiesen.
  - Nur „Neu“ am Reiter zeigt den Weg.
- **Verstoß:** Spec report-mail, Szenario „Erstes Öffnen nach der Freigabe“.
- **Fix:** In `MailApp` ein Effekt auf `form?.id`: Wechselt das aktive Formular und ist es ungesehen, `setBox('compose')`. Alternativ ein Bridge-Signal aus `Desktop.open/activate` für `mail`, solange `report.opened:<id>` fehlt.

### S4 Lesebudget M3 und M4: Die neuen Grenz-Tipps sind nicht gezählt (`src/content/mission3.content.test.ts:45`, `mission4.content.test.ts:61`)

- **Nachgerechnet:** Die Tests ergeben M3 900 und M4 900 genau, die Angabe der Entwicklung stimmt also.
- **Lücke:** Die Tests zählen den Mail-Tipp (`tip.m3.mail`, `tip.m4.mail`) als Pflichttext, nicht aber den neuen `tip.m3.grenze` bzw. `tip.m4.grenze`. Beide haben 9 Wörter: „Im Chat wartet eine Frage auf dich. Öffne „NEON-Chat“.“ Sie erscheinen in jedem Durchlauf.
- **Ergebnis bei gleicher Zählweise:** M3 909 und M4 909, also über 900. Schon vorher fehlten `tip.m3.chat` (10), `tip.m4.chat` (11) und `tip.m4.postfach` (11).
- **Fix:**
  - Entweder die Tipps an Chat-Wahlen in die Zählung aufnehmen und je Mission etwa 10 Wörter kürzen. Kandidaten sind die Antwort-Betreffs oder der Tipp-Text selbst, z. B. „Im Chat wartet eine Frage. Öffne „NEON-Chat“.“ (7 Wörter).
  - Oder in `design.md` ausdrücklich festhalten, dass Tipps nicht zählen, und dann auch `tip.mN.mail` herausnehmen.
- **Hinweis:** Zählen Tipps, ist das ein Muss nach Spec report-mail, „Lesebudget MUST eingehalten bleiben“.

### S5 Überschriften in `<summary>`: Semantik geht teils verloren (`src/ui/MissionGroup.tsx:42-52`)

- **Befund:** `<summary>` hat implizit die Rolle eines Knopfes bzw. disclosure triangle, dessen Kinder präsentational sind. VoiceOver mit Safari und Teile von JAWS geben die `h3` bzw. `h4` darin nicht als Überschrift aus. Damit fehlen die „Missions-Trenner als Überschriften“ in der Überschriften-Navigation.
- **Fix:**
  - In der Browser-Abnahme 13.2 mit VoiceOver prüfen.
  - Falls nötig, eine Überschrift *vor* den Inhalt setzen, die den Disclosure-Knopf enthält: `<h3><button aria-expanded …>`, das bekannte Accordion-Muster.
  - Oder `role="heading" aria-level` auf ein Element neben `<summary>` legen.

### S6 Tests: Lücken und leer durchlaufende Prüfungen

1. Es fehlt ein Test „Chat-Tipp bei Chat im Hintergrund“ (M1) und „Mail öffnen beendet Chat-Tipp nicht“ (S1).
2. `import.meta.glob` ohne Prüfung auf nicht leer (`src/ui/orientierung.ui.test.tsx:655` `useSeen`, `:786` `dangerouslySetInnerHTML`): Liefert der Glob nichts, etwa nach einer Pfadänderung, laufen beide Tests grün durch. Das ist dieselbe Klasse wie Review M4, Kann 10. Ergänzen: `expect(Object.keys(sources).length).toBeGreaterThan(50)`.
3. Für die Migration „mitten im Bericht-Beat“ fehlen v9-Stände:
   - in `m2-bericht` mit `report.def:ag` und ohne `report.opened:ag` (Formular noch nicht gesehen),
   - mit `report.sent:ag` ohne `check.closed:ag` (Check offen: „Bericht verfassen“ zeigt Bestätigung und Check, die Antwort-Mail ist da und gelesen, `check.closed:ag` beendet den Beat).
4. Es fehlt ein Test für einen echten v9-Export-Code über `importCode`. Heute laufen alle Tests über `restoreState`. Der Weg ist derselbe, aber die Spec nennt den Export-Code ausdrücklich.
5. Das Vorwählen der Mail nach der Migration (S2) und der Reiterwechsel bei schon offener Mail (S3) sind nicht getestet.

---

## Kann (14)

1. **Durchlauf-Beats `m2-auftrag`, `m3-auftrag` und `m4-auftrag`** (`src/content/de/story.ts:242`, `422`, `600`):
   - `until` ist dasselbe Flag wie im Beat davor, deshalb geht der Beat sofort weiter.
   - `task.m2-auftrag` und die anderen beiden sowie `focus: 'chat'` werden nie angezeigt; das ist toter Text.
   - Während Raptor, Pixel oder Kiwi vorgestellt werden, steht in der Anzeige schon „Finde Frau Demirs Notizen …“, der Tipp sagt aber „Öffne NEON-Chat“.
   - Fix: Die Felder in den Folge-Beat verschieben (`task` als Liste mit `if` auf einem Lese-Flag) oder die Texte streichen.
2. **Migration: Ab M2 fehlt „Neu“ am Mail-Symbol bei ungesehenem Formular** (`src/engine/persistence.ts:333-341`):
   - Ein v9-Stand in `m2-bericht` mit ungeöffnetem Formular bekommt kein `mail` in `newApps`. Der normale Ablauf setzt das über den `report`-Effekt.
   - Ohne `newApps` greift auch Stufe 3 der Vorrang-Regel nicht.
   - Fix: Ist `reportFormActive` gesetzt und fehlt `report.opened:<id>`, `mail` in `newApps` aufnehmen.
3. **Pinnwand: Missionswechsel bei offenem Fenster** (`src/ui/apps/Pinnwand.tsx:39`): `openGroups` startet mit `{[current.id]: true}` und lernt die neue Mission nur über `onToggle`. In jsdom und je nach Browser feuert kein `toggle` beim Einhängen, dann gelten neue Karten erst nach dem Wieder-Öffnen als gesehen. Fix: offen = `openGroups[id] ?? id === current.id`.
4. **Label-in-Name an der Aufgabe** (`src/ui/TaskButton.tsx:49`): Sichtbar steht „M2 · …“, der zugängliche Name lautet „Aufgabe: Mission 2: …“ (WCAG 2.5.3, Sprachsteuerung „klick M2“). Fix: Den sichtbaren Text in den Namen aufnehmen oder die Langform per `aria-describedby` anhängen.
5. **Zweite Ansage durch „Neu:“** (`src/ui/apps/Chat.tsx:160-163`): Das sr-only-Präfix wird in eine bestehende Blase der Live-Region eingefügt (Rendern nach `setFlash`). Das kann eine zusätzliche Ansage „Neu:“ auslösen. Fix: Das Präfix nur außerhalb der Live-Region oder nur für Nachrichten zeigen, die beim Öffnen schon da waren.
6. **Erkennung persönlicher Daten** (`src/content/de/ask.ts:12-30`, `src/logic/ask.ts:29-35`):
   - Nicht erkannt werden „ich bin 11 jahre alt“, Datumsangaben mit Punkt („12.05.2014“), „ich heiß Max“ und „meine Mail ist max at gmx“.
   - Das ist harmlos, weil nichts gespeichert wird und der Hinweis am Feld steht.
   - Fix: Ergänzen um „jahre alt“, „heiss“, „geboren“, `\d{1,2}\.\d{1,2}\.\d{2,4}`, „ich bin“ + Zahl.
7. **Leerer Hilfe-Platz** (`src/ui/styles.css` `.taskbar-help:empty { display: none; }`): Laut D9 soll der Platz leer stehen bleiben, damit die übrigen Einträge nicht springen. Jetzt springt die System-Zone. Fix: Breite reservieren oder D9 anpassen.
8. **Kurztexte „✔ Gesendet. Antwort folgt per Mail.“** (`src/content/de/texts.ts:211`, `384`, `433`):
   - Inhaltlich stimmt der Satz, aber:
     - Die Antwort ist im selben Moment schon da („folgt“).
     - Man sitzt bereits in der Mail-App („per Mail“).
     - Die Empfänger:in wird nicht mehr genannt, anders als in M1, wo es weiter „Bericht an Nyx gesendet“ heißt.
   - Wortneutraler Vorschlag (6 Wörter): „✔ Gesendet. Die Antwort liegt im Posteingang.“ Für M2 alternativ „✔ An Frau Demir gesendet. Antwort im Posteingang.“
9. **`nyx.m4.bericht`** (`texts.ts:350`): „Fehlt noch dein Bericht: in der Mail unter „Bericht verfassen“.“ ist elliptisch, und Herr Okafor fehlt. Besser im Stil von M2 und M3, sobald das Budget es erlaubt.
10. **Posteingang-Reiter ohne Zahl** (`src/ui/apps/Mail.tsx:249`): Die Skizze in D17 zeigt „Posteingang (1)“, die Umsetzung hat keine Zahl am Reiter. Optional ergänzen, auch im zugänglichen Namen.
11. **`reportSent` ist nicht an das aktive Formular gebunden** (`src/engine/reducer.ts:345`): Jede bekannte Bericht-ID lässt sich jederzeit eintragen. Das geht nur über die UI und speichert nur IDs, deshalb ist das Risiko gering. Härtung: Nur annehmen, wenn `def.sentEvent` noch nicht gesetzt ist und `report.def:<id>` gesetzt ist (bzw. `mika`).
12. **`useSlot`** (`src/ui/useSlot.ts:18-21`): Ein `MutationObserver` auf `document.body` mit `subtree` je Platz läuft bei jeder DOM-Änderung, auch bei jeder Chat-Blase. Das ist billig, aber unnötig. Fix: Nach dem Fund trennen und nur bei `state.scene` neu suchen.
13. **Gruß „gast“ klein** (`src/logic/report.ts:44`): Rückfall ohne Namen, „Viele Grüße\ngast“. Besser `ui('chat.me')` oder „Gast“.
14. **Kopfzeile im Chat** (`src/ui/apps/Chat.tsx:207`): Der zugängliche Name des Knopfes enthält „▼“ bzw. „▲“ als Zeichen. Den Pfeil `aria-hidden` setzen, `aria-expanded` reicht.

---

## Geprüft ohne Befund

**Freitext an Nyx:**
- `AskForm` hält den Text nur im Feld und leert es nach dem Senden.
- `ConvView.asked` speichert nur `AskPart` (Schlüssel und Aufgabe), höchstens 10, und verwirft sie beim Aushängen (Fenster schließen, Unterhaltung verlassen).
- Kein Dispatch: Ein Test vergleicht zehn Fragen gegen den Spielstand.
- Live-Region und Announcer bekommen nur den Platzhalter und die Antwort.
- `autoComplete="off"` und `spellCheck={false}`.
- `maxLength=200` plus `slice` in `onChange`.
- Kein `dangerouslySetInnerHTML` in `src/`.
- Die Schutzantwort `ask.personal` geht vor (Ziffernfolge ≥ 5, `@`, Wortliste) und wiederholt die Eingabe nie. Danach folgt der Stand.

**Datenschutz und Speicherung:**
- `sentReports`, `readMails`, `readUpTo`, `cluesSeen`, `avatar` und `color` sind nur IDs bzw. Zahlen.
- `normalize` verwirft Unbekanntes, kappt Zahlen und nutzt `hasOwn`.
- Avatar und Farbe kommen nur aus `PLAYER_AVATARS`/`PLAYER_COLORS`. Unbekannte IDs werden durch den Standard ersetzt.

**Lesestand:**
- Es gibt eine Quelle `readUpTo`, der Reducer nimmt nur das Maximum, gekappt.
- Zahl, Leuchten und „neu“ folgen derselben Quelle. Der generische Test 7.4 prüft je Beat Zahl gleich leuchtende Blasen.
- „Gesendet“ und das Postfach der Kiste zählen nicht.

**Vorrang-Regel:**
- `glowTarget`/`phoneGlowTarget` setzen `attn` an genau einem Symbol.
- `Feedback` verankert am selben Element (`TIP_TARGET`/`TIP_SELECTORS`, `hasOwn`).
- Grenz-Tipps M2, M3 und M4 zeigen auf `chat`. Die Grenz-Hilfen nennen den Chat und bieten „Chat öffnen“.

**Bericht in der Mail-App:**
- `emit(def.sentEvent)` und `emit(def.checkEvent)` sind unverändert.
- Die `on`-Handler `report.sent:*` ergänzen `addMail reply-*`. Die Antwort-Mails kommen an, Zahl 1.
- `reportFormActive` hängt am Beat, nicht am Flag. Damit funktioniert auch ein migrierter M1-Stand.
- Direkteinstieg: Für jede Mission sind `sentReports` und `reply-*` leer (Test 10.6). Die Migration lässt Berichte vor `start.direct:mN` aus.

**Migration v9 → v10:**
- `bericht` in `newApps` macht `mail` neu.
- Eine offene App setzt `report.opened:mika`.
- `readUpTo` ist n − 1 bei `unread`.
- Für `readMails` gilt die Regel D6.
- `cluesSeen` ist gleich `clues.length`.
- Die Einstellungen bekommen den Standard.
- Fixtures `saveV9` und `saveV9M3` sind echte v9-Stände. Die Kette v1 → v10 ist grün.

**Barrierefreiheit:**
- Zähler stehen im Namen des Symbols (Desktop, Smartphone, Chat-Menü) und sind `aria-hidden` am Bild.
- Die Fensterknöpfe haben `aria-current="true"`.
- Die Aufgabe hat `aria-expanded`, Escape gibt den Fokus zurück.
- Fokus bleibt nach einer Frage im Feld.
- Bei reduzierter Bewegung gilt: `.attn` statisch, `.glow3` aus, globale Regel `prefers-reduced-motion`. Der Chat hält mit `pulsing=false` einen statischen Rahmen.
- `infinite` gibt es nur an `.typing`, `.glitch` und `.sysmon` (Ausnahmen laut D11).

**Kontrast** (Werte aus `theme.ts`, Test grün):
- `remote #ff8a3d` auf panel, panel2, term und bg.
- Figuren- und Spielerfarben ≥ 4,5:1 auf panel und panel2. Auf bg `#0b0d1a`, der Smartphone-Fläche, ist der Kontrast höher, weil alle Farben hell sind.
- `.count` hat Text gegen panel2 und Rahmen cyan.
- `aria-current`-Balken cyan auf panel2.

**Inhalt:**
- Aufgabentexte gibt es für jeden Beat und Stil (Beats ohne `task` sind reine Overlay- oder Rang-Beats, `task.overlay`).
- Längen 70/50 sind getestet.
- Spoiler-Liste mit Lösungsmarkern, Pfaden, Ziffern und Ausgängen von Wahlen: kein Treffer. Durchgesehen: Kein Text nennt Passwort, Pfad, Gerät, Port, Verschiebung oder den Ausgang einer Wahl.
- Gendern durchgehend (Spieler:in, Absender:in, „erwachsene Person“).
- Antwort-Mails übernehmen den Antworttext unverändert, Betreffs haben höchstens sechs Wörter.

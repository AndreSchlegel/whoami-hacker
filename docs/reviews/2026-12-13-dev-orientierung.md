# Dev-Bericht: add-orientierung-und-hinweise

Datum: 2026-12-13 · Branch `worktree-agent-a3f9b25ce39c2a0b8` · 12 Gruppen-Commits (a993b51 … 3dff94f) plus dieser Bericht.

## Stand

- 71 von 73 Aufgaben erledigt. Offen sind 13.2 (Browser-Abnahme, bewusst offen) und 13.3 (Reviews, siehe „Offene Punkte“).
- Tests: 1366 grün, vorher 1189, also 177 neue. `npx tsc -b` und `npm run build` sind grün; der Build meldet nur die bekannte Chunk-Größen-Warnung.
- `openspec validate add-orientierung-und-hinweise --strict` meldet keinen Befund.
- In keinem Lauf gab es einen Flake.

## Umgesetzt (je Gruppe ein Commit)

1. **Lesestand**
   - Der Lesestand steht in `readUpTo` und `readMails`.
   - Spielstand v10 mit Migration v9 → v10. Fixtures: `saveV9.ts` und `saveV9M3.ts`.
   - Selektoren liegen in `engine/selectors.ts`.
2. **Zähler**
   - Die Zahl ungelesener Nachrichten und Mails (`Count`, „9+“) ersetzt ✉.
   - Ohne Animation, ohne Rot.
3. **Vorrang-Regel und Tipps**
   - Die Vorrang-Regel `glowTarget` und `phoneGlowTarget` wählt das Ziel; die Fokus-App kommt je Beat.
   - Jeder Tipp hat genau ein Ziel (`TIP_TARGET`, Lookup über `hasOwn`).
   - Erfolgs-Effekte nutzen einheitlich `glow3`: drei Pulse, `prefers-reduced-motion` wird beachtet.
4. **Grenzen**
   - Tipps hängen an den Chat-Wahlen.
   - Die Grenz-Hilfen nennen den NEON-Chat und bieten „Chat öffnen“.
5. **Aufgabenanzeige**
   - In der Taskleiste und unter dem Smartphone, mit 32 `task.*`-Texten in drei Stilen.
   - Ansage „Neue Aufgabe“.
6. **Taskleiste**
   - Vier Zonen: Identität, Aufgabe, Fenster, System.
   - Hilfe und Einstellungen per Portal (`useSlot`). Fensterknöpfe mit App-Symbol und `aria-current`.
7. **Gelesen im Chat**
   - Gelesen heißt: gesehen im vorderen Fenster (IntersectionObserver).
   - Leuchten nur beim Übergang. `useSeen` ist entfernt.
8. **Fragen an Nyx**
   - Feste Antworten aus `content/de/ask.ts`. Bei personenbezogenen Daten antwortet Nyx schützend.
   - Der eingetippte Text wird nirgends gespeichert. Nachgewiesen ist das für State, `serialize`, Export/Import, `localStorage` und DOM.
9. **Geräte-Kennung**
   - Geräte-Kennung in der Taskleiste und Fern-Fenster mit Akzentfarbe `remote`.
   - Der Prompt zeigt den Host.
10. **Bericht in der Mail-App (F7 = B)**
    - Die App „Bericht“ entfällt.
    - Neu in der Mail-App: der Reiter „Bericht verfassen“ (`ReportCompose`, Mail-Kopf mit An/Betreff) und der Reiter „Gesendet“ (`sentReportMail`, nur IDs).
    - Im Spielstand speichert `sentReports` nur IDs.
    - Antworten kommen als Mails `reply-*`. Die Migration ergänzt gesendete Berichte und entfernt die App.
11. **Pinnwand**
    - Gruppen je Mission (`ClueDef.mission`, `MissionGroup` mit `<details>`).
    - `cluesSeen` ist Spielstand v10. Die Sichtbarkeitslogik `useVisibleUpTo` teilen sich Chat und Pinnwand.
12. **Lesbarer Chat**
    - `people.ts` mit Inline-SVG-Avataren. Das Fake-Konto übernimmt Nyx' Avatar.
    - Die Farbpalette ist per Test geprüft, auch unter CVD-Simulation.
    - Beat-Feld `time` mit Trennzeilen „Tag n · hh:mm“, Missionsabschnitte und Köpfe je Folge mit sr-Namen.
    - Die Kopfzeile zeigt Prüfcodes und „Auf der Teamseite prüfen“.
    - Einstellungen `avatar` und `color` in NameForm und Einstellungen, mit Migration und Normalisierung.

## Abweichungen und Gründe

- **6.5 Taskleiste bei 1024 × 768:** Geprüft über CSS-Regeln statt über gemessene Rechtecke, weil jsdom kein Layout hat. Die echte Prüfung ist 13.2.
- **5.2 Lektorat der Aufgabentexte:** Nur Selbstprüfung (Länge, Gendern mit Doppelpunkt, Stil). Ein Lektorat-Review steht unter 13.3 aus.
- **Antwort auf persönliche Daten:** Nyx antwortet zuerst schützend und hängt danach den Stand der Aufgabe an. So erfüllt „sag mir das passwort“ beide Spec-Anforderungen.
- **Beat `m10-report`:** Bekommt einen Effekt `report: mika`. Ohne ihn gäbe es für Mission 1 kein aktives Formular in der Mail.
- **Announcer:** Gleichzeitige Ansagen (App, Aufgabe, Gerät) stehen in einer kurzen Zeile.
- **`done`-Texte der Berichte:** Kurz „✔ Gesendet. Antwort folgt per Mail.“ statt „Die Antwort kommt per Mail.“ als Zusatz, weil sonst das Lesebudget nicht reicht. Dafür wurden auch Nyx-Hinweise gekürzt, und Betreffzeilen zählen jetzt mit.
  - M2: 854 Wörter
  - M3: 900 Wörter
  - M4: 900 Wörter
- **Bausteine der gesendeten Mail:** Stehen als Objekt `SENT_MAIL` in `mails.ts` (An, Betreff, Anrede, Gruß), nicht als `mail.sent.*`-Schlüssel in `ui.ts`. Das sind Inhaltsdaten je Bericht, keine UI-Texte.
- **Formular-Kopf Mission 1:** Zeigt keinen Empfänger, weil die Empfänger:in dort eine Haltungsfrage im Formular ist.
- **„Enter klappt auf“ (11.3):** Ursprünglich mit `<details>`/`<summary>` umgesetzt. Seit Review S5 ist es eine Überschrift mit einem Knopf darin; der Test drückt Enter auf dem Knopf (siehe „Review-Fixes“).
- **Farbsimulation:** Nach Machado et al. 2009 (Schweregrad 1) für alle drei Formen, nicht nach Brettel/Viénot. Abstand nach CIE76. Die Farben sind per Suche unter genau diesen Bedingungen gefunden, also UX-Abnahme in 13.2 nötig.
- **Farb-Tokens:** `--c-p-*` und `--c-me-*` liegen in `ui/theme.ts` und werden über `applyTheme` gesetzt, wie alle anderen Farben. In `styles.css` steht keine zweite Quelle.
- **Chat-Abschnitte:** Gibt es in allen Unterhaltungen (auch Ayla und Fake, dort nur „Prolog“). Der jeweils letzte Abschnitt und Abschnitte mit offener Wahl sind immer offen.

## Offene Punkte

- **13.2 Browser-Abnahme:** Siehe unten.
- **13.3 Reviews:** Code-, Lektorat-, Didaktik/Jugendschutz- und Security-Review auf dem Diff fehlen. Schwerpunkte:
  - Freitext an Nyx
  - Speicherung von `sentReports`, `cluesSeen` und Einstellungen
  - Farbwahl
- **9.6:** Die Session `add-anmeldung-fremde-geraete` muss über `logic/device.ts` (`currentDevice`, `REMOTE_APPS`, Kommentar zur Schnittstelle) informiert werden. Das übernimmt der Orchestrator.
- **Follow-up laut tasks.md:** Change archivieren und `docs/ARBEITSWEISE.md` (Spielstand v10) aktualisieren.

## Wo man im Browser schaut (13.2)

- **Taskleiste:** Aufgabe-Knopf in der Mitte, Geräte-Kennung links (💻 bzw. ⇄ Host in Orange bei Fernzugriff).
- **Chat (M3 starten):**
  - Abschnitte Prolog bis M2 zugeklappt, Avatare, „Tag 5 · 15:30“.
  - Kopfzeile aufklappen, dann „Auf der Teamseite prüfen“.
  - Unten „Frag Nyx“ ausprobieren, z. B. mit Telefonnummer.
- **Mail (in M2 am Ende):**
  - Mail öffnet direkt auf „Bericht verfassen“.
  - Nach dem Senden steht der Bericht unter „Gesendet“, und die Antwort von Frau Demir ist im Postfach mit Zahl 1.
- **Pinnwand (M3):** Gruppen „Mission 1 (n)“ … und „Neu“ an neuen Karten und am Symbol.
- **Einstellungen:** Abschnitt „Dein Avatar und deine Farbe“. Die Farbe wirkt sofort auf die eigenen Chat-Antworten.
- **Neuladen mitten in M2:** Zahlen und Leuchten müssen gleich bleiben.

## Review-Fixes

Grundlage: das Review vom 2026-12-13 und die Browser-Abnahme des Orchestrators (1024 × 768, admin). Je Punkt ein Commit, 5b89c6c … 92f1551. Tests danach: 1379.

- **M1, Chat-Tipp endet zu früh (5b89c6c):**
  - Der Tipp endet erst, wenn alle Nachrichten getippt sind, das Chat-Fenster vorn ist und `readUpTo` alles abdeckt.
  - Test 4.2 läuft jetzt im Desktop: Chat geöffnet, Terminal vorn, Grenze beginnt. Nach 3,5 s steht der Tipp noch. Erst „NEON-Chat“ in der Taskleiste beendet ihn, und die Zahl geht auf 0.
- **S1, Mail beendet nur Mail-Tipps:** Ein Tipp endet nur an seinem eigenen Ziel. Test: Mail öffnen in `m4-grenze` lässt `tip.m4.grenze` stehen.
- **S2, Vorauswahl in der Mail:** Die Mail-App wählt beim Öffnen die neueste *ungelesene* Mail vor, sonst die neueste. Nach der Migration von `saveV9M3` ist das der neue Auftrag `kiste-anfrage`, nicht die gelesene Antwort `reply-ag`.
- **S3, Formular bei offener Mail:** Kommt ein neues Formular, während die Mail offen ist, wechselt die Mail auf „Bericht verfassen“ und setzt `report.opened:<id>`. Test: Mail offen, Stand springt in `m2-bericht`.
- **S4, Lesebudget mit gleicher Zählregel:**
  - Alle Tipps auf dem Pflichtweg zählen jetzt wie der Mail-Tipp: Chat-Tipp, Grenz-Tipp und in M4 der Postfach-Tipp.
  - Gekürzt wurden:
    - die Tipps, z. B. „Eine Frage wartet. Öffne „NEON-Chat“.“;
    - die Antwort-Mails M3 und M4 und der Betreff „Danke!“;
    - die Bestätigung „✔ Gesendet. Antwort im Posteingang.“ (zugleich Kann 8, ohne das falsche „folgt“);
    - `nyx.m3.bericht`;
    - einzelne M4-Chat-Sätze: `nyx.m4.decrypt`, `kiwi.m4.decrypt`, `pixel.m4.hello`, `nyx.m4.telefon`, `kiwi.m4.postfach`, `nyx.m4.bericht.ok`, Erinnerungssätze.
  - `nyx.m4.bericht` nennt jetzt Herrn Okafor (Kann 9).
  - Ergebnis im Stil admin:

    | Mission | Wörter |
    |---|---|
    | M2 | 865 |
    | M3 | 894 |
    | M4 | 900 |
- **S5, Überschriften für Screenreader:**
  - `MissionGroup` folgt jetzt dem Accordion-Muster der WAI-ARIA APG: echte `<h3>` bzw. `<h4>` mit einem `<button aria-expanded aria-controls>` darin, Inhalt mit `hidden`.
  - Grund: Kinder von `<summary>` sind präsentational, deshalb lesen VoiceOver und Teile von JAWS die Überschrift dort nicht als Überschrift. Mit dem Muster ist die Überschriften-Navigation verlässlich, und Enter/Leertaste kommen vom nativen Knopf (in jsdom testbar).
  - Ein Element mit `role="heading"` neben dem `summary` hätte die Überschrift vom Bedienelement getrennt.
  - Dazu Kann 3: Die Pinnwand leitet „offen“ aus eigener Wahl oder aktueller Mission ab, ein Missionswechsel bei offenem Fenster klappt die neue Gruppe auf.
- **S6, Testlücken:**
  - Alle Glob-Tests über Quelldateien verlangen jetzt mehr als 50 Treffer: `useSeen`, `dangerouslySetInnerHTML` und `world.test.ts`.
  - Neue Migrationstests:
    - v9 in `m2-bericht` mit nie geöffnetem Formular: Die Mail ist „Neu“. Dafür ergänzt die Migration `mail` in `newApps`, wenn das Formular freigegeben, aber weder geöffnet noch gesendet ist (Kann 2).
    - v9 mit gesendetem Bericht `ag` und offenem Check: „Gesendet“ ist gefüllt, die Antwort gelesen, `check.closed:ag` geht weiter.
    - Echter v9-Export-Code (Format 1) über `importCode`.
- **B1, Taskleiste (Werte):**
  - Aufgabe: `.taskbar-task { flex: 1 1 0; min-width: 4.5rem; max-width: max-content }`. Sie bekommt nur, was übrig bleibt, und kürzt per Ellipse.
  - Fenster: `.taskbar-windows { flex: 0 1000 auto; min-width: 0; overflow: hidden }`. Sie haben ihre volle Breite als Basis und schrumpfen danach fast allein; Name und Geräte-Kennung bleiben.
  - Fensterknöpfe kürzen ihre Beschriftung bis auf `min-width: 2.6rem` (Symbol).
  - `.taskbar-system { margin-left: auto }` hält das System rechts.
  - In keiner `.taskbar*`-Regel steht `overflow: auto` oder `scroll`.
  - Im echten Browser (Chromium, 1024 px, 22 px Schrift) nachgemessen:

    | Fall | Aufgabe | Fenster-Zone | Fensterknöpfe |
    |---|---|---|---|
    | 2 Fenster | 413 px, Ellipse | 253 px, volle Breite | volle Breite |
    | 7 Fenster | 72 px (Minimum) | 595 px | gekürzt |

    In beiden Fällen gibt es keinen Scrollbalken.
  - Der CSS-Regeltest steht in 6.5.
- **B2, Tipp verdeckt das Fenster:** Ein Tipp endet, sobald sein Ziel-Fenster vorn ist; der Chat endet erst nach dem Lesen, siehe M1. So liegt keine Tipp-Karte über dem Fenster, zu dem sie führt.
- **B3, Pinnwand:** „Noch keine Hinweise“ steht nur einmal, als allgemeiner Hinweis, solange es gar keine Karte gibt.
- **Übernommene Kann-Punkte:**
  - 2, 3, 8 und 9 (siehe oben);
  - 4: Der Name der Aufgabe enthält den sichtbaren Text „M2 · …“, der volle Missionstitel ist Beschreibung;
  - 6: Erkannt werden zusätzlich Alter, Datum, „ich heiß“, „meine Mail“, „geboren“;
  - 11: `reportSent` nur bei freigegebenem Formular;
  - 13: „Gast“;
  - 14: Der Pfeil im Chat-Kopf ist `aria-hidden`.

### Bewusst nicht umgesetzt (Kann)

- **1, Durchlauf-Beats `mN-auftrag` mit totem `task`/`focus`:** Eine Story-Änderung mit Folgen für Lesebudget und Tipps. Besser in einem eigenen kleinen Change: `task` als Liste mit `if` im Folge-Beat.
- **5, „Neu:“-Präfix in der Live-Region:** Unklar, ob es wirklich doppelt angesagt wird. Gehört in die Screenreader-Prüfung 13.2; ein Umbau ohne Messung wäre riskant.
- **7, leerer Hilfe-Platz springt:** Das Verhalten „System springt“ ist sichtbar akzeptabel. Eine feste Breite würde bei „Sehr groß“ Platz kosten (B1).
- **10, Zahl am Reiter „Posteingang“:** Die Zahl steht am Mail-Symbol; eine zweite Zahl im offenen Fenster bringt wenig.
- **12, `useSlot` mit MutationObserver:** Laut Review billig. Eine Umstellung auf `state.scene` braucht Tests am Portal und lohnt sich derzeit nicht.

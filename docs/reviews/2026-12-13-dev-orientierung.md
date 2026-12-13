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
- **„Enter klappt auf“ (11.3):** jsdom und user-event bilden die Tastatur auf `<summary>` nicht nach. Der Test aktiviert per Klick und prüft natives `<details>`/`<summary>`; die Tastatur selbst gehört zu 13.2.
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

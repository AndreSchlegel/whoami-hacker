# QA-Abnahme OpenSpec-Task 12.1 – Prolog + Mission 1 (Stand `main` @ 2264d12)

Rolle: nur lesend. Keine Repo-Dateien geändert, nichts committet, Branch nicht gewechselt. Dev-Server (Port 5173) war nur über `http://[::1]:5173` erreichbar (`127.0.0.1` → Connection refused, nur IPv6 gebunden); nicht von mir gestartet/gestoppt. Viewport 1024×768 (Browser-Pane), später kurz 1366×650.
Verwendet: Browser-Pane, echte Tastendrücke (`computer key/type`). JS ausschließlich lesend (`document.activeElement`, `innerText`, `localStorage`-Länge, `performance`-Einträge). Kein `.focus()`, kein `.click()`.

## 0. Urteil

**Task 12.1 bestanden: JA** (mit Vorbehalt Spieldauer admin, siehe Abschnitt 3).

| Stil | Durchlauf | Ergebnis |
|---|---|---|
| root | **vollständig ausschließlich Tastatur** (Start → „Mission 1 geschafft“), inkl. Export → Löschen → Import mitten in Mission 1 und Neuladen mit Terminal-Verlauf | bestanden |
| admin | vollständig, Tastatur (Tab/Shift+Tab/Enter/Space/Escape/Tippen), inkl. Fehlpfade | bestanden |
| user | vollständig, Tastatur, Effekte aus | bestanden |

Keine Sackgasse, kein Fokusverlust, der ohne Hilfe nicht lösbar war, kein Game Over, **keine Konsolenfehler** (nur Vite-/React-DevTools-Info; `onlyErrors` leer), **alle Requests nur an den eigenen Ursprung** (`[::1]:5173`; 53 Ressourcen, nur ein Origin; einziger Ausreißer: meine ersten Versuche gegen `127.0.0.1`, Verbindung abgelehnt). localStorage: nur `whoami-hacker.save`.

Die drei Hauptmängel der ersten Runde (F-1 Fokusfalle, F-2 Fokus beim Fensteröffnen, F-3 Fokus nach Aktionen, F-5 Desktop-Überlauf, F-4 Hilfe/Escape) sind behoben bzw. deutlich verbessert (Details unten). Es gibt **keinen Muss-Befund**.

## 1. Checkliste je Stil

Legende: ✔ ok · ⚠ Befund (Verweis in Abschnitt 4) · ○ nicht geprüft

### root (reine Tastatur)
- ✔ Startseite: Tab → Weiterspielen; „Neues Spiel“ → Bestätigungsdialog („Ja, neu anfangen“ / „Abbrechen“, Fokus startet auf dem ungefährlichen Knopf, Tab/Shift+Tab zyklisch, Escape schließt und gibt Fokus an „Neues Spiel“ zurück)
- ✔ Setup: Fokus landet auf der Setup-Überschrift, Tab → Stil-Radio (Pfeile ↑/↓ wechseln, wrap-around), Schrift, Effekte, „Los geht’s“
- ✔ Skip-Link „Zum Spielbereich springen“ erscheint als erstes Tab-Ziel im Spiel, sichtbar (gelb), Enter springt in den Spielbereich, Fokus-Ring danach sichtbar (⚠ K-6 nur: Skip-Link fehlt auf Startseite, vermutlich bewusst)
- ✔ P2 Ayla-Benachrichtigung per Tastatur öffnen, „Link öffnen“
- ○ P3 Strg+A: Harness kann Strg/Cmd+A auf der Seite nicht senden (Selektion bleibt leer; im `<textarea>` funktioniert Strg+A). Verstecktes Wort „whoami“ daher aus dem DOM gelesen und eingetippt. Hinweis: das Wort steht auch im Text-DOM → Screenreader liest es (K-7)
- ✔ P4 Hackername: zu kurz → `role=alert`-Meldung; Escape schließt bewusst nicht; Fokusfalle hält (Tab ×4 bleibt im Dialog); gültig → weiter
- ✔ P5 Nyx-Verifikation (Profil + „Codes stimmen überein“), Nyx-Text zur Grenze von Prüfungen („Frag eine erwachsene Person“) vorhanden
- ✔ P6 Fake-Chat: „Blockieren und melden“ → Nyx erklärt Warnzeichen
- ✔ **Neu: Kasten „🌍 Im echten Leben“** (5 Punkte, Nummer gegen Kummer 116 111, **Fiktionshinweis „NEON und Nyx gibt es nur in diesem Spiel …“**), Fokus auf „Verstanden“
- ✔ **Neu: Kodex Punkt 5** („Wir haben keine Geheimnisse vor den Menschen, die auf uns aufpassen“) + Nyx-Zusatz „Punkt 5 ist mir besonders wichtig …“
- ✔ P8/P9 „Ich nehme den Kodex an“ → Rang-Overlay „Signal“ → Desktop
- ✔ M1 Mail mit schriftlicher Erlaubnis/Scope; „Auftrag annehmen“, Escape schließt Fenster, Fokus zurück auf das Symbol
- ✔ M3 Browser: Fenster öffnet, **Fokus liegt im Fenster** (erster Tab-Stopp „NEON“); Hinweise per Enter/Space sammeln, Toast „Hinweis gesammelt“
- ✔ **Mitten in Mission 1: Export → Löschen → Import → Weiterspielen** (Abschnitt 2)
- ✔ M4 Pinnwand: Karten per Enter, Zahlfeld „2014“ + Enter, „Am Login ausprobieren“ → „Zugang erhalten“
- ✔ **Neu: Kasten „Im echten Leben: Hack nur mit Erlaubnis“** (§ 202a StGB, nur mit Erlaubnis, erfundenes Konto), Fokus auf „Verstanden“
- ✔ M8 Werkstatt: Sortieren per ↑/↓-Knöpfen (Fokus bleibt sinnvoll; am Listenende springt Fokus auf den Gegenknopf), „Prüfen“, Ratezeiten korrekt, Passphrase aus 4 Wortkarten per Space, Warnhinweis oben, kein Passwort-Textfeld
- ✔ M10 Bericht: Checkboxen/Radios per Space/Tab, „Senden“
- ✔ M11 Check (freiwillig): Radios/„Fertig“ per Tastatur, nichts im Spielstand
- ✔ M12 Terminal: Fokus beim Öffnen im Eingabefeld; `hel`+Tab → `help`; `whoamu` → „Meintest du …“; ↑ holt Verlauf; `WhoAmI` akzeptiert; Escape im Eingabefeld verwirft nur die Zeile (bewusst)
- ✔ M13 Rang „Spark“ → **Dialog „Spielstand sichern“** (Export-Code, Fokus im Textfeld, „Weiter“) → „Mission 1 geschafft 🎉“ (kein Countdown)
- ✔ **Terminal-Verlauf nach Neuladen** (Anzeige und ↑-Historie bleiben)

### admin (Tastatur)
- ✔ Prolog komplett; falsches verstecktes Wort → „„falsch“ ist nicht das versteckte Wort …“; Namens-Vorschlag per 🎲 (Zero-Drache); Verifikation zuerst falsch („Hm, schau noch mal genau hin …“), dann richtig; Profil zeigt Code NX-7-LUX
- ✔ Fake-Chat mit **„Antworten“**: Nyx greift ein, nennt Prüfcode NX-7-LUK vs. NX-7-LUX; danach „Blockieren und melden“; „Im echten Leben“-Kasten; Kodex inkl. Punkt 5; Rang Signal
- ✔ M1: Ablenker „Pizza“ zuerst gesammelt → Pinnwand erscheint schon (⚠ S-3, unverändert); Passwort „Krümel2024“ → „Fast! 2024 ist das Datum des Beitrags. Wann ist Krümel eingezogen?“; Karte entfernen (Fokus springt sinnvoll auf Baukasten), `2014` → „Zugang erhalten“
- ✔ Werkstatt: falsche Reihenfolge → „Noch nicht ganz. Überleg: …“; richtige → „Richtig! …“
- ✔ Bericht: falscher Weg mit „Mika mag Pizza“ → „Pizza mögen ist kein Sicherheitsproblem – das gehört nicht in den Bericht.“; korrigiert → gesendet; Check per „Überspringen“
- ✔ Terminal `whoami` → Rang Spark → Sicherungsdialog → Abschluss

### user (Tastatur, Effekte aus)
- ✔ Setup per Tastatur: Pfeil ↑ wählt user, Leertaste schaltet Effekte aus (`html.no-effects` gesetzt)
- ✔ Prolog komplett (Fake-Chat „Blockieren und melden“), Im-echten-Leben-Kasten, Kodex
- ✔ M1: Karten Hund „Krümel“ + Einzug-Karte (liefert „2024“) → „Fast! 2024 …“ → „2024 entfernen“ → „2014“ → Zugang erhalten
- ✔ Werkstatt, Passphrase, Bericht, Check (überspringen), Terminal-Chips (Chip „whoami“ füllt das Feld und **setzt den Fokus ins Eingabefeld**; danach Enter) → Spark → Abschluss
- ⚠ Phone-Tipp im user-Stil formuliert mausbezogen („Klick auf die Nachricht oben“), K-5

### Weitere Prüfungen
- ✔ Sichtbarer Fokus überall (3 px gelber Ring; im Terminal liegt der Ring um die Eingabezeile)
- ✔ Modals: Fokusfalle, Hintergrund inert (`__tabs()` zeigt im Dialog nur Dialog-Elemente), Escape schließt, Fokus kehrt zum Auslöser zurück (Neues-Spiel-Dialog, Einstellungen, Mail, Chat, Browser, Werkstatt); Pflichtdialoge (Name, Kodex, Rang, Hack, Ende) schließen bewusst nicht per Escape
- ✔ Desktop-Symbole: bei 1366×650 mehrspaltig, letztes Symbol über der Taskleiste, kein Seiten-Scroll (F-5 behoben); bei 1024×768 passen alle 8 Symbole
- ✔ Export-Code kürzer: **971 Zeichen** (Mitte M1) bzw. **1101** (Ende M1) gegenüber Roh-JSON 1974 Zeichen / Base64 ≈ 2630 (≈ −63 %), Format `2.<komprimiert>.<Prüfsumme>`
- ○ Hilfe-Panel + Escape (F-4): Code hat jetzt einen Escape-Handler (`HintPanel.tsx:56`), live nicht erneut geprüft (Hilfe-Knopf nur im Prolog/M1 sichtbar, danach im Lauf nicht mehr gespielt)
- ○ Optionale root-Challenge (Möglichkeiten zuordnen), Stilwechsel mitten im Rätsel, Safari/Firefox, Touch, Schriftgröße „Sehr groß“ (F-8 nicht erneut geprüft)

## 2. Export / Import mitten in Mission 1 (Schritt für Schritt, root)

1. Stand: Auftrag angenommen, Hinweise „Krümel“ und „Heute vor 10 Jahren“ gesammelt, Pinnwand neu.
2. ⚙ per Tab → Enter → Einstellungen; Export-Code im `<textarea>` (971 Zeichen). Strg+A im Textfeld markiert alle 971 Zeichen (funktioniert). „Code kopieren“: **keine sichtbare Rückmeldung**, weil das Clipboard in der Harness verweigert wird (`writeText` schlägt still fehl, K-3); echtes Verhalten im Browser nicht prüfbar.
3. „Spielstand löschen“ → Inline-Bestätigung „Wirklich löschen? …“ mit „Ja, löschen“ / „Abbrechen“ (⚠ K-2: Fokus fällt auf `body`, nicht auf einen der beiden Knöpfe; ein Tab führt auf „Ja, löschen“) → localStorage leer, Startseite, Fokus auf der Überschrift.
4. „Code laden“ → Textfeld; Code per Tastatur getippt (Einfügen nicht prüfbar) → „Laden“ erscheint → Enter.
5. Ergebnis: Desktop mit denselben 5 Symbolen, **beide Hinweise auf der Pinnwand**, Spielstand-Länge identisch (1974); in Pinnwand „2014“ + Login → „Zugang erhalten“. Fortsetzung am selben Beat bestätigt.

## 3. Zeiten

**Gemessene Durchlaufzeit (Tastatur, ohne Lesen, mit Lösungskenntnis; je Aktion 3–5 s Werkzeuglatenz):**

| Stil | Prolog | Mission 1 | gesamt |
|---|---|---|---|
| root | 121 s (inkl. Diagnoseaufrufe) | Messung durch Neuladen/Export-Test unterbrochen, ca. 8–10 min inkl. Test | ≈ 12 min Wanduhr inkl. Export/Import-Test |
| admin | 65 s | 118 s | **183 s** |
| user | 37 s | 80 s | **117 s** |

Die Messzeit sagt über Kinder nichts aus. Schätzung wie in `docs/reviews/2026-12-12-qa.md` (Text + Handlung):

- Neue Texte seit der ersten Runde: zwei „Im echten Leben“-Kästen, Kodex Punkt 5, Nyx-Zusatz, Sicherungsdialog ≈ +150 Wörter Lesetext (≈ +1 min) plus 3 zusätzliche „Verstanden/Weiter“-Schritte (≈ +0,5 min).
- Schätzung Kind (12 J.), **vorher → nachher**:
  - user: 18–24 → **20–26 min**
  - admin: 25–32 → **27–34 min**
  - root: 30–40 → **32–42 min**
- **Vorbehalt admin:** Ziel 20–30 min. Mittelwert ≈ 30 min, obere Streuung > 30 min (Passwort-Herleitung 2024 − 10, verstecktes Wort). Das Kriterium ist hiermit nicht widerlegt, aber **nicht mehr gepuffert**; im Playtest messen (`docs/playtest.md` hat die Messstellen). Empfehlung: Soll-Zielwert in `tasks.md`/`design.md` auf „20–35 min“ präzisieren oder Texte der Kästen kürzen.

## 4. Befunde

Schweregrade: **Muss** = vor Playtest beheben, **Soll** = bald, **Kann** = Politur. **Keine Muss-Befunde.**

### Soll
**S-1 Benachrichtigung ist per Tab nicht der Startpunkt (Phone).**
Ort: `src/ui/Phone.tsx` / Szenenwechsel, Fokus nach Szenenwechsel auf Container-DIV.
Repro: Nach „Los geht’s“ und nach jedem Nachrichten-Eintreffen liegt der Fokus auf dem Phone-Container; die Benachrichtigung ist im DOM **davor**, ein einfaches Tab führt zu „Nachrichten“/„Browser“ und überspringt sie. Ich musste Shift+Tab nehmen (ebenso bei Nyx_offiziell). Ein Kind ohne Hinweis sucht die Nachricht und findet sie erst nach einem Umlauf.
Vorschlag: Beim Erscheinen einer Benachrichtigung Fokus auf deren Knopf setzen (oder Container-Fokus hinter den Knopf legen); Tipp „Tab, dann Enter“ in den Phone-Hinweis aufnehmen.

**S-2 Ablenker „Pizza“ startet M4 (alt F-6, unverändert).**
Ort: `story.ts` Beat `m3-profile` (`until: ['clue.collected']`).
Repro: admin, als ersten Hinweis nur „Pizza“ sammeln → Pinnwand-Symbol erscheint, Nyx-Text passt nicht. Funktioniert, kein Sackgasse; Vorschlag wie im ersten Bericht (M4 erst bei Krümel/Einzug oder Nyx-Text anpassen).

### Kann
**K-1 Escape in Eingabefeldern schließt kein Fenster.** Ort: `Desktop.tsx:206` (bewusst), `Terminal.tsx:45`. Repro: Terminal/Pinnwand-Zahlfeld fokussiert, Escape → Fenster bleibt; Tastaturspieler:in muss Shift+Tab zum „✕“ oder zum Taskleistenknopf. Vorschlag: Einen Satz im Desktop-Tipp („Escape im Terminal löscht die Zeile, ‚✕‘ per Shift+Tab schließt“) oder doppeltes Escape schließt.

**K-2 „Spielstand löschen“ → Fokus auf `body`.** Ort: `Settings.tsx` (Knopf verschwindet, Bestätigung erscheint). Vorschlag: Fokus auf „Abbrechen“ setzen (sicherer Standard).

**K-3 „Code kopieren“ ohne Rückmeldung bei verweigertem Clipboard.** Ort: `Settings.tsx:84` (`.then(…, () => setCopied(false))`). Vorschlag: Meldung „Kopieren nicht möglich – markiere den Code (Strg+A) und kopiere mit Strg+C“. Gilt auch für den Sicherungsdialog am Ende.

**K-4 Eingabe im verstecktes-Wort-Feld bleibt nach Fehlversuch stehen** (alt F-10.2): „falsch“ → Feld nicht markiert/geleert.

**K-5 Phone-Tipps mausbezogen.** „Klick auf die Nachricht oben“ (user) / „Klick auf die Benachrichtigung …“; der Desktop-Tipp nennt dagegen „Tab und Enter“. Vorschlag: im Phone gleich formulieren („Wähle die Nachricht oben (Klick oder Tab + Enter)“).

**K-6 Skip-Link nur im Spielbildschirm**, nicht auf Startseite/Setup. Dort wenige Stopps; ok, nur der Vollständigkeit halber.

**K-7 Verstecktes Wort steht im Text-DOM.** Screenreader liest „whoami“ vor; das Rätsel „Text in Hintergrundfarbe“ entfällt für diese Gruppe. Entweder akzeptieren (Hinweis in `docs/playtest.md`) oder `aria-hidden` auf den Spoiler und alternative Fährte anbieten.

**K-8 Einstellungen: initialer Fokusring auf dem ersten Radio („user“), obwohl „admin/root“ gewählt ist.** Irreführend für Tastaturspieler:innen. Vorschlag: Fokus auf das aktuell gewählte Radio.

**K-9 Wortkarten der Passphrase würfeln bei jedem erneuten Öffnen der Werkstatt neu** (Reopen nach versehentlichem Schließen: andere Wörter, gleicher Prüfstand). Harmlos; ggf. im Zustand halten.

**K-10 Beim Öffnen weiterer Fenster bleiben ältere im Tab-Pfad** (z. B. Pinnwand + Bericht + Terminal gleichzeitig: 8+ Stopps bis zum neuen Fenster). Mitigiert: neues Fenster erhält sofort Fokus, Escape/Taskleiste vorhanden. Optional: beim Öffnen eines Fensters die anderen `inert` setzen oder ältere schließen.

**K-11 Messung/Harness-Grenzen** (kein Produktfehler): Strg+A auf der Seite und Einfügen (Strg+V) nicht prüfbar; Clipboard-Lesen/Schreiben verweigert.

## 5. Vergleich vorher/nachher (Erster Bericht → jetzt)

| Erster Bericht | Jetzt |
|---|---|
| F-1 Dialoge ohne Fokusfalle/Inert/Fokus-Rückgabe | **behoben** (Falle, Inert, Rückgabe, Escape) |
| F-2 Fokus wandert nicht ins neue Fenster | **behoben** (Fokus im Fenster); Rest: ältere Fenster im Tab-Pfad (K-10) |
| F-3 Fokus fällt auf `body` | **weitgehend behoben**; Reste: Settings-Löschen (K-2), Phone-Benachrichtigung (S-1) |
| F-4 Hilfe schließt nicht per Escape | Code behoben, live nicht erneut geprüft |
| F-5 Desktop-Überlauf (Terminal unter Taskleiste) | **behoben** (mehrspaltig, kein Scroll bei 1366×650) |
| F-9 Chip füllt nur Feld | Chip setzt Fokus ins Feld (Enter nötig); akzeptabel |
| 10.6 Startseite ohne Fokus | **behoben** (Fokus auf Überschrift, Dialog-Rückgabe) |
| Export-Code lang | **−63 %**, mit Prüfsumme, wieder importierbar |
| Terminal-Verlauf nach Reload | **vorhanden** (Anzeige + ↑) |
| Jugendschutz-Texte | **vorhanden** (Fiktionshinweis, Kodex 5, „Im echten Leben“ ×2, Sicherungsdialog) |
| F-6 Pizza startet M4 | unverändert (S-2) |
| F-10.2 falsches Wort bleibt im Feld | unverändert (K-4) |
| Netzwerk/Konsole | sauber |

## 6. Empfehlung an die Orchestrierung
Task 12.1 abhaken. Danach vor dem Kinder-Playtest: S-1 (Fokus auf Benachrichtigung) und S-2 (M4-Start) einplanen, K-3 (Kopier-Rückmeldung) beiläufig. Spieldauer admin im Playtest gezielt messen (Grenzbereich 30 min).

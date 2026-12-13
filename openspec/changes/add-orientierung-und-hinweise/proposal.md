# Proposal: Orientierung und einheitliche Hinweise

## Why

Im eigenen Test ist die Spieler:in in Mission 2 an der Grenze stecken geblieben. Nyx wartete im Chat auf eine Wahl, aber nichts zeigte auf den Chat, und die Hilfe verwies nur auf den Auftrag. Dieselbe Lücke haben die Grenzen in Mission 3 und 4. Außerdem gibt es keine Anzeige, welche Mission läuft und was gerade zu tun ist. Ungelesene Nachrichten erscheinen nur als „✉“ ohne Zahl. Im Chat leuchten viel zu viele Nachrichten als neu, weil es keinen echten Gelesen-Zustand gibt. Hinweise nutzen sechs Muster nebeneinander, die keiner gemeinsamen Regel folgen. Nach dem Neuladen leuchten oft mehrere Apps zugleich, und der Hilfe-Knopf passt nicht in die Taskleiste. Vor dem Kinder-Playtest muss die Orientierung stimmen, denn Kinder spielen allein und dürfen nie in einer Sackgasse landen.

## What Changes

- **Aufgabenanzeige (neu):** Eine Anzeige zeigt die aktive Mission und die aktuelle Aufgabe, auf dem Desktop als aufklappbarer Eintrag in der Taskleiste und im Prolog in einer schmalen Leiste unter dem Smartphone. Jeder Beat hat einen kurzen Aufgabentext je Stil. Er sagt, was zu tun ist und in welcher App, aber nicht, wie die Lösung lautet. Es gibt keine Schrittzähler und keine Fortschrittsbalken. Die Aufgabentexte zählen nicht zum Lesebudget der Missionen, ihre Länge ist begrenzt.
- **Ein leuchtendes Ziel (geändert):** Auf Desktop und Smartphone leuchtet zu jeder Zeit höchstens ein App-Symbol. Die Reihenfolge ist: Ziel des aktiven Tipps, sonst die App mit ungelesenen Nachrichten, sonst die neue App, in der die aktuelle Aufgabe spielt. Alle anderen neuen Apps tragen nur „Neu“. Dieselbe Regel gilt nach dem Neuladen. **BREAKING** für die bisherige Regel „jede neue App leuchtet bis zum Öffnen“.
- **Einheitliches Hinweissystem (geändert):** Für jeden Reiz ist festgelegt, wofür er steht: Glow-Rahmen, Tipp-Karte, Textmarke „Neu“, Zahl, Erfolgs-Effekt. Der Erfolgs-Effekt im Terminal pulsiert wie überall höchstens dreimal.
- **Zahl ungelesener Nachrichten (neu):** NEON-Chat und Mail zeigen die Zahl ungelesener Nachrichten bzw. Mails, ebenso die Nachrichten-Apps am Smartphone. Die Zahl erscheint in ruhiger, nicht roter Gestaltung und wird auch dem Screenreader genannt. Sie ersetzt das „✉“.
- **Tipps an jeder Wahl im Chat (geändert):** An den Grenzen von Mission 2, 3 und 4 und nach der Auftragsannahme in Mission 2 zeigt ein Tipp auf den NEON-Chat. Die Hilfe an den Grenzen nennt den Chat und bietet „Chat öffnen“ neben „Auftrag öffnen“ an.
- **Weitere Lücken aus der Prüfung aller Beats (geändert):** Ein neues Berichtsformular markiert die App „Bericht“ wieder mit „Neu“, und neue Handbuch-Einträge markieren das Handbuch-Symbol mit „Neu“. Die vollständige Liste steht in `design.md`.
- **Taskleiste in Zonen, Hilfe darin (geändert):** Die Taskleiste hat vier getrennte Zonen: Identität (Name, Gerät, Rang), Aufgabe, offene Fenster, System (Hilfe, Einstellungen). Anzeigen sind flach, Fensterknöpfe haben Fläche, Rahmen und Platz für ein App-Symbol, das vordere Fenster ist mit `aria-current` markiert. Hilfe und Einstellungen sitzen ohne Überstand in der Leiste. Das Hilfe-Panel nennt oben die aktuelle Aufgabe. Die Symbole selbst liefert der Change `add-neon-optik` über die Komponente `AppIcon`.
- **Gelesen-Zustand im Chat (geändert):** Eine Nachricht gilt als gelesen, sobald sie im sichtbaren Bereich des vorderen Chat-Fensters stand. Nur dieser Übergang lässt eine Nachricht kurz leuchten, danach verschwindet der Rahmen. Zahl, Leuchten und „neu“ folgen demselben gespeicherten Zustand. Die Laufzeit-Marke `useSeen` entfällt.
- **Fragen an Nyx (neu):** Im Chat mit Nyx gibt es ein Eingabefeld. Nyx antwortet mit festen Texten aus dem Inhalt zu Stand und nächstem Schritt, je nach Stil ausführlicher oder knapper, und verweist für Tipps auf die Hilfe. Es gibt kein Sprachmodell und kein Netz, und die Eingabe wirkt nicht auf das Spiel. Eingetippter Text wird nie gespeichert, im Verlauf steht nur ein Platzhalter. Ein Hinweis am Feld warnt vor persönlichen Daten. Sieht eine Eingabe danach aus, antwortet Nyx freundlich mit dem Kodex. Nyx fragt nie nach persönlichen Daten.
- **Eigenes vs. fremdes Gerät (neu):** Die Taskleiste zeigt „Dein Notebook“ bzw. „Verbunden mit ag-pc (Fernwartung)“. Fenster, die auf dem fremden Rechner arbeiten (Terminal, Dateien, Netzwerkkarte, Kryptolabor, Systemanzeige), tragen eine eigene Akzentfarbe mit doppeltem Rahmen und „auf <Rechner>“ im Titel. Der Rechnername im Prompt steht in derselben Farbe. Den Ablauf des Verbindens ändert dieser Change nicht, dafür gibt es den eigenen Change `add-anmeldung-fremde-geraete`.
- **Bericht als Mail (neu):** Ein abgeschickter Bericht erscheint in der Mail-App im neuen Ordner „Gesendet“, zusammengesetzt aus festen Bausteinen und den angekreuzten Punkten. Die Antwort der Auftraggeber:in kommt als Mail in den Posteingang statt als Blase im Bericht-Fenster. Gespeichert werden nur IDs. „Gesendet“ hat keine Zahl und leuchtet nicht. Beim Direkteinstieg bleibt der Ordner leer. Die App „Bericht“ bleibt als Fenster zum Verfassen.
- **Pinnwand nach Missionen (geändert):** Hinweiskarten stehen in zuklappbaren Gruppen je Mission mit Anzahl. Die aktuelle Mission ist aufgeklappt, die anderen zugeklappt; der Zustand wird nicht gespeichert. Neue Karten tragen „Neu“ und leuchten kurz beim Sichtbarwerden, eine zugeklappte Gruppe mit neuen Karten zeigt das in der Überschrift.
- **Lesbarer Chat (neu):** Jede Figur hat einen kleinen Symbol-Avatar und eine eigene, auch bei Farbfehlsichtigkeit unterscheidbare Farbe. Folgen derselben Person sind gruppiert, und die Kopfzeile zeigt, wer dabei ist, mit Prüfcode und Weg zur Teamseite. Trennzeilen zeigen Spielzeit („Tag 3 · 16:20“, aus dem Inhalt) und Missionsbeginn als Überschrift. Frühere Missionen lassen sich wie auf der Pinnwand zuklappen. Die Spieler:in wählt bei der Namenswahl einen Avatar und eine Farbe aus fester Auswahl, später auch in den Einstellungen.
- **Spielstand v10 (geändert):** Gelesene Nachrichten je Unterhaltung und gelesene Mails werden gespeichert, mit Migration von v9 und einer Fixture.

## Capabilities

### New Capabilities

- `task-display`: Anzeige von aktiver Mission und aktueller Aufgabe je Beat und Stil, auf Desktop und Smartphone, ohne Spoiler und ohne Druck.
- `device-context`: Anzeige, ob auf dem eigenen Notebook oder einem fremden Rechner gearbeitet wird, abgeleitet allein aus dem Verbindungszustand.
- `report-mail`: Berichte als gesendete Mails und Antworten als Mails im Posteingang, nur mit IDs gespeichert.
- `chat-presentation`: Avatare, Figurenfarben, Gruppierung, Kopfzeile, Spielzeit und Missionsabschnitte im Chat.
- `chat-free-text`: eigene Fragen an Nyx mit festen Antworten aus dem Inhalt, ohne Speicherung des Freitexts, mit Schutz vor dem Teilen persönlicher Daten.

### Modified Capabilities

- `attention-highlight`: Gelesen-Zustand von Chat-Nachrichten und Leuchten nur für wirklich Neues, ein leuchtendes Ziel nach festem Vorrang, Bedeutung jedes Reizes, Zahl ungelesener Nachrichten, Verhalten nach dem Neuladen, Tipps an jeder Wahl im Chat, Erfolgs-Effekt höchstens drei Pulse.
- `fake-desktop`: Name und Avatar je Nachrichtenfolge statt je Nachricht; NEON-Chat mit Eingabefeld neben den Auswahlknöpfen; neue Apps leuchten nur noch nach der Vorrang-Regel; Taskleiste in vier Zonen mit Aufgabenanzeige, Hilfe und Einstellungen, Fensterknöpfe anders als Anzeigen, aktives Fenster markiert, Platz für ein App-Symbol; „Neu“ für Bericht und Handbuch bei neuem Inhalt; Zähler an Chat und Mail.
- `hint-system`: Hilfe-Knopf als Element der Taskleiste; das Hilfe-Panel nennt die aktuelle Aufgabe; Hilfe an allen Grenzen nennt den Chat.
- `terminal`: Rechnername im Prompt in der Akzentfarbe für fremde Rechner.
- `game-settings`: eigener Avatar und eigene Farbe aus fester Auswahl.
- `missions/prolog`: Avatar- und Farbwahl bei der Namenswahl.
- `clue-board`: Gruppen je Mission, zuklappbar, neue Karten markiert.
- `save-system`: Spielstand v10 speichert den Lesestand von Chat und Mail, gesehene Pinnwand-Karten, die gesendeten Berichte sowie Avatar und Farbe (nur IDs), mit Migration von v9.

## Impact

- **Code:** `src/ui/Desktop.tsx` (Taskleiste, Vorrang-Regel, Zähler), `src/ui/Phone.tsx` (Aufgabenleiste, Zähler, Vorrang), `src/ui/Feedback.tsx` (`TIP_TARGET`, Tipp-Ende beim Lesen des Chats), `src/ui/HintPanel.tsx` (Knopf in der Taskleiste, Aufgabe im Panel, „Chat öffnen“), `src/ui/Settings.tsx` (`SettingsButton` in der Taskleiste), neue Komponente `src/ui/AppIcon.tsx` (Schnittstelle zu `add-neon-optik`), neue Komponente für die Aufgabenanzeige, `src/ui/apps/{Chat,Mail,Terminal}.tsx` (Gelesen-Zustand per Sichtbarkeit, Eingabefeld), `src/ui/useSeen.tsx` (entfällt), neue reine Logik `src/logic/ask.ts` und `src/logic/device.ts`, `src/ui/SystemMonitor.tsx` (Schlüsselwörter, Erkennung persönlicher Daten), `src/ui/styles.css`.
- **Engine:** `src/engine/types.ts` (Beat-Felder `task` und `focus`, Lesestand, `SAVE_VERSION` 10), `reducer.ts` (Lesestand, „Neu“ für Bericht und Handbuch), `persistence.ts` (Migration v9 → v10), neue Fixture `saveV9.ts`.
- **Inhalte:** `src/content/de/story.ts` (Aufgabe und Fokus-App je Beat, neue Tipps, Antwort-Mails), `reports.ts` und `mails.ts` (Antworten als Mails, Bausteine der gesendeten Mail), `src/ui/apps/Bericht.tsx`, `clues.ts` und `src/ui/apps/Pinnwand.tsx` (Mission je Karte, Gruppen), neue Datei `people.ts`, `NameForm.tsx`, `Settings.tsx`, `texts.ts` (Aufgabentexte, neue Tipps, geänderte `hint.grenze*`), `ui.ts` (Beschriftungen der Taskleiste, Zähler, Ansagen, Eingabefeld); neue Datei `src/content/de/ask.ts` (Antworten von Nyx und Schlüsselwörter).
- **Tests:** neue Tests für die Aufgabenanzeige, die Vorrang-Regel, Zähler und Migration; angepasste Tests, die bisher „jede neue App leuchtet“ oder das „✉“ prüfen.
- **Keine** neuen Abhängigkeiten und keine Daten, die den Browser verlassen.

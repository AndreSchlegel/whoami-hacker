# Proposal

## Why

Die Projektverantwortlichen wünschen sich drei Verbesserungen (`docs/ENTSCHEIDUNGEN.md`, „Nachtrag: Wünsche zu Hervorhebung, Rängen und Missionsauswahl“). Neue Elemente gehen leicht unter, vor allem die erste Benachrichtigung am Smartphone. Die Ränge sind nur als Wort in der Taskleiste sichtbar. Und wer im Unterricht mit Mission 1 oder 2 einsteigen will, muss bisher den ganzen Prolog spielen. Mission 2 ist geplant; die Missionsauswahl soll sie aufnehmen, sobald sie existiert.

## What Changes

- **Einheitliche Hervorhebung neu aufgetauchter Elemente:** Ein Rahmen mit Neon-Glow markiert neue Benachrichtigungen (besonders die erste im Prolog), neu freigeschaltete Apps, neue Chat-Nachrichten und neue Handbuch-Einträge. Der Rahmen pulsiert nur kurz und bleibt dann ruhig stehen, bis das Element angesehen ist. Mit Effekte aus oder „Bewegung reduzieren“ gibt es nur einen statischen Rahmen. Der Rahmen erreicht 3:1 Kontrast. Die Markierung „Neu“ bleibt als Text, damit nichts nur über Farbe vermittelt wird. Screenreader bekommen die Ansage über die bestehenden Live-Regionen. Der bestehende Tipp-Ring (`tip-target`) wird Teil desselben Musters: Ein Element hat höchstens einen Rahmen.
- **Rangübersicht:** Ein Klick auf die Rang-Anzeige in der Taskleiste öffnet eine Übersicht aller Ränge Signal → Spark → Glow → Flare → Neon. Sie markiert den aktuellen Rang mit Text, nennt je Rang den Story-Meilenstein (z. B. „nach Mission 2“) und bei erreichten Rängen, was sie freigeschaltet haben. Künftige Ränge verraten keine Lösungen und keine Werkzeuge im Detail. Es gibt keine Fortschrittsbalken, Prozentwerte, „nur noch …“-Texte, Countdowns oder Belohnungsdruck.
- **Missionsauswahl:** Das Startmenü bekommt „Mission wählen“: Prolog, Mission 1 und, sobald vorhanden, Mission 2. Dazu kommt ein Hinweis, dass die Missionen zum Nacheinander-Spielen gedacht sind. Wer direkt einsteigt, wählt Stil und Darstellung wie bei „Neues Spiel“. Danach folgt ein kurzer Einstieg mit Fiktionshinweis, Kodex (5 Punkte, aktiv annehmen) und dem Grundsatz „Fremden im Netz – auch Nyx – nicht blind trauen“. Zum Schluss wählt die Spieler:in ihren Hackernamen. Jede Mission hat einen festgelegten, sauberen Startzustand: Rang, Apps, Befehle, Handbuch-Einträge und Flags, aber keine Funde, Versuche, Lösungen, Pinnwand-Karten oder Chatverläufe der Vormissionen. Ethik-Entscheidungen aus Vormissionen stehen auf einem neutralen Standard. Für jede Mission prüft ein Test, dass der Startzustand keine Lösungsdaten enthält.

Nicht Teil dieses Changes: neue Missionen oder Ränge, ein Lehrkräfte-Modus mit Passwort, eine Rang-Zeremonie beim Direkteinstieg, Änderungen am Spielstandformat (kein `SAVE_VERSION`-Sprung), Ton oder Geräusche.

## Capabilities

### New Capabilities
- `attention-highlight`: einheitliches Hervorheben neu aufgetauchter Elemente (Benachrichtigungen, Apps, Chat-Nachrichten, Handbuch-Einträge, Bedienungs-Tipps), inklusive Barrierefreiheit und Ende der Hervorhebung.
- `mission-select`: Direkteinstieg in eine Mission vom Startmenü, mit kurzem Einstieg, sauberem Startzustand je Mission und Schutz vor Lösungsdetails früherer Missionen.

### Modified Capabilities
- `progression`: Rangübersicht mit allen Rängen, aktuellem Rang, Meilenstein und Freischaltungen, ohne Druckmechanik.
- `fake-desktop`: Neue Apps bekommen neben der „Neu“-Markierung den Hervorhebungsrahmen.
- `handbook`: Neue Einträge werden in der Übersicht hervorgehoben, bis sie geöffnet wurden.
- `missions/prolog`: Der Startbildschirm bietet zusätzlich „Mission wählen“ an.

## Abhängigkeiten und Wechselwirkungen

- **Change O7/O8 (gemergt, archiviert):** Die Freischaltungstexte je Rang (`RANK_UNLOCKS`) nutzen das Abschluss-Overlay `rank-1` und die Rangübersicht gemeinsam. Die Reihenfolge der Umsetzung steht in design.md D9.
- **`add-mission-2-unter-der-oberflaeche`:** Mission 2 wird auswählbar, sobald ihre Beats existieren. Pflichten für Mission 2 (design.md D7), die ihre tasks.md übernimmt: (1) Die Effekt-Bedingung `if` muss mehrere Bedingungen annehmen (alle müssen gelten), damit Nyx' Lob nur bei `report.sent` und nicht `report.group` erscheint und beim Direkteinstieg ganz entfällt. (2) Der erste Beat von Mission 2 schaltet Chat, Browser, Pinnwand und die Teamseite `neon-team` selbst frei. (3) Mission 2 legt ihren Eintrag samt Startprofil in `missions.ts` an.
- **Lexikon-Change (wird vorher umgesetzt):** Er ergänzt den Startbildschirm um „Lexikon“. Das MODIFIED von `missions/prolog` „Startbildschirm“ in diesem Change enthält den Knopf bereits, damit beim Archivieren nichts verloren geht.

## Impact

- `src/engine`: Reducer-Aktion zum Start einer Mission aus einem Startprofil; Ansehen-Zustand für neue Chat-Nachrichten nur zur Laufzeit; keine Formatänderung des Spielstands.
- `src/logic`: reine Funktionen für den Startzustand je Mission und für die Prüfung auf Lösungsdaten; Rangdaten für die Übersicht.
- `src/content/de`: Missionsliste mit Startprofilen und Lösungsmarkern, Texte für Missionsauswahl, Direkteinstieg und Rangübersicht (Meilenstein, Freischaltungen), Ansagetexte; neutrale Formulierung im Handbuch-Eintrag „OSINT“.
- `src/ui`: gemeinsame Hervorhebungsklasse statt Einzelringen, Rang-Knopf und Rangübersicht, Startmenü-Eintrag, Auswahl- und Einstiegsbildschirme, Hackername vor Spielbeginn beim Direkteinstieg.
- Keine neuen Abhängigkeiten, keine Netzwerkzugriffe.

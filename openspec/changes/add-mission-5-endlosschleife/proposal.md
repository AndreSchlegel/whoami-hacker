# Mission 5 „Die Endlosschleife“

## Why

Feeds bestimmen, was Kinder sehen und wann sie aufhören. Bisher erklärt das Spiel Technik, die Kinder selten selbst anfassen. Hier geht es um etwas, das viele täglich nutzen: Wer eine Sortierregel selbst nachbaut, merkt, dass sie gemacht ist und auch anders sein könnte.

## What Changes

- **Mission 5** mit acht Beats, rund 30 Minuten und rund 820 Wörtern Pflichttext (admin). Die Schülerzeitungs-AG will erklären, warum man in der erfundenen App Swyp so schwer aufhört.
- **Neue App „Feed-Labor“** auf dem eigenen Laptop: Protokoll einer erfundenen Testperson lesen, Swyps Sortierregel nachbauen, drei Runden laufen lassen, einen besseren Feed bauen.
- **Vier Gewichte** von 0 bis 3: Hinschauen, Like, Folgen, Aufreger. Der Stil user stellt zwei davon ein.
- **Vorhersage** vor dem Berechnen, ohne Strafe, damit Denken mehr bringt als Probieren.
- **Freiwillige root-Aufgabe** im Terminal: Mos Freitag mit `grep` auswerten.
- **Anderes Ende:** kein Ankreuzbericht, sondern ein Erklärkasten für die Zeitung, dessen Karten in die richtige Reihenfolge gehören.
- **Eine Entscheidung mit Folge:** Soll die AG eine Serie (Streak) einbauen? Eine Woche später steht auf der Zeitungsseite, was daraus wurde.
- **Zwei Handbuch-Einträge, ein Lexikon-Artikel** und ein Abschnitt auf der Eltern-Seite.

## Nicht Teil dieses Changes

- Neue Terminal-Befehle, Ton, Videos, echte Feeds oder echte App-Namen in der Story
- Fragen an das Kind zu eigener Nutzung oder Bildschirmzeit
- Datensammeln, Berechtigungen und der freiwillige Schritt am eigenen Gerät (Mission 6)

## Capabilities

### New Capabilities

- `missions/endlosschleife`: Ablauf, Rätsel, Entscheidung und Abschluss
- `feed-lab`: Feed-Labor mit Protokoll, Nachbau, Umbau und Zeitungsseite

### Modified Capabilities

- `fake-desktop`: App Feed-Labor
- `handbook`: Einträge zu Mission 5
- `encyclopedia`: Artikel zu Feeds
- `hint-system`: Hinweise für Einstell- und Ordnungsrätsel
- `mission-select`: Startzustand von Mission 5
- `remote-login`: Labor-Dateien auf dem eigenen Laptop lesen

## Abhängigkeiten

- `prepare-social-missionen` muss umgesetzt sein: Missionsende ohne Rang, Auftragsmappe, `marks` und `dials`, „Hilfe für dich“. Die Version des Spielstands ändert sich hier nicht.

## Impact

- Neu: `content/de/story/m5.ts`, `content/de/feed.ts`, `logic/feed.ts`, `ui/apps/FeedLabor.tsx`, Texte und Tests
- Geändert: `types.ts` (App-ID, Ereignisse), `reducer.ts` (zwei Aktionen), `Desktop.tsx`, `missions.ts`, `logic/terminal.ts`, `handbook.ts`, Lexikon, `adults.ts`
- Keine neuen Abhängigkeiten, keine Anfragen, keine Bilder von außen

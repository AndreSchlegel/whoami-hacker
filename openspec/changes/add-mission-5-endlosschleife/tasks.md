# Tasks

Voraussetzung: `prepare-social-missionen` ist umgesetzt und gemergt. Nach Gruppe 1 sind die Gruppen 2, 3 und 4 parallel möglich.

## 1. Verträge und Daten

- [ ] 1.1 `types.ts`: `AppId` `feedlabor`, Ereignisse `feed.*`, Aktionen `feedApply`, `feedRound`, `feedAnswer`, `boxCheck`. Prüfung: `tsc` grün
- [ ] 1.2 `content/de/feed.ts`: Protokoll, zehn Beiträge, Stil-Tabelle, Wünsche, Karten nach design.md D3, D4, D8, D9, dazu `mo-freitag.log` nach D18. Prüfung: Alter paarweise verschieden, höchstens zwölf Beiträge, Protokoll 24 Zeilen und 2820 Sekunden
- [ ] 1.3 Register `DIALS` und `MARK_TASKS` um die Kennungen aus D17 ergänzen. Prüfung: Version bleibt 12, Startwerte lösen kein Rätsel

## 2. Logik

- [ ] 2.1 `logic/feed.ts` mit `score`, `rank`, `matches`, `wishes`, `rounds`. Prüfung: Punkte und Reihenfolge wie in D3
- [ ] 2.2 Beweis als Test: alle 256 Einstellungen je Stil. Prüfung: Nachbau 1/1/1, Umbau 5/5/3, mit Bremsen 15/15/9, Swyps Regel erfüllt keinen der Wünsche 1 bis 3
- [ ] 2.3 Runden-Test. Prüfung: 4, 3, 2 Themen mit Swyps Regel, mindestens 4 mit jeder Umbau-Lösung
- [ ] 2.4 Reducer-Aktionen mit Prüfung gegen Register und Beat, je ein Zähler für Nachbau und Umbau. Prüfung: Zähler steht beim Start jedes Rätsels auf 0, ungültige Werte ändern nichts, Stilwechsel mitten im Rätsel führt nie in eine Sackgasse

- [ ] 2.5 Vorhersage: drei Beiträge aus alter und neuer Rechnung. Prüfung: immer drei verschiedene, tatsächlicher Platz 1 dabei, nichts davon im Spielstand
- [ ] 2.6 `OWN_FILES` für `ls`, `cat`, `grep` ohne Anmeldung. Prüfung: nur freigegebene Dateien, bestehende Anmelde-Tests unverändert grün

## 3. Inhalte

- [ ] 3.0 Alle Texte aus D12 und D14 in drei Stilen übernehmen, vor Gruppe 4. Prüfung: Budgettest, höchstens zwei Sätze (user) bzw. drei im Chat, Aufgaben höchstens 70 bzw. 50 Zeichen (root), Handbuch höchstens fünf Sätze
- [ ] 3.1 `story/m5.ts` mit acht Beats nach D7, Mail, Erlaubnis, Chat in drei Stilen. Prüfung: Story-Test je Stil und je Wahl zur Serie, letzter Beat mit `mission.closed:m5`, root-Aufgabe gelöst und übergangen
- [ ] 3.2 Hinweise H1 bis H3 je Rätsel, Aufgabentexte. Prüfung: Werte aus H3 lösen das Rätsel, bestehende Längengrenzen
- [ ] 3.3 Folge der Entscheidung in Abschluss und Zeitungsseite. Prüfung: drei verschiedene Texte, kein Fehlversuch
- [ ] 3.4 Handbuch „Wie ein Feed sortiert“ und „Feeds selbst einstellen“, Lexikon „Feeds und Empfehlungen“. Prüfung: Links auf der Whitelist und abgerufen, Spoiler-Test
- [ ] 3.5 Eltern-Seite mit Lernzielen, Gesprächsanlässen, Einstellungen und Stand der EU-Verfahren. Prüfung: Quelle und Datum je Aussage, „nicht rechtskräftig“ genannt, am Tag der Veröffentlichung erneut geprüft
- [ ] 3.6 Wortprüfung nach „Kritik ohne Beschämung“ und Lesebudget. Prüfung: höchstens 900 Wörter (admin), Liste echter App-Namen ohne Treffer außerhalb der Eltern-Seite
- [ ] 3.7 Eintrag `m5` in `MISSIONS` mit Startprofil und `solutionMarkers`. Prüfung: generische Missionstests grün, Teamseite beim Direkteinstieg erreichbar, Kette Direktstart Mission 5, dann Mission 6

## 4. Oberfläche

- [ ] 4.1 `FeedLabor.tsx` mit Reitern und Protokoll-Frage. Prüfung: Reiter erscheinen einzeln, Fokus bleibt beim Wechsel
- [ ] 4.2 Regler, Vorhersage, Feed-Liste, Vergleich, „Warum hier?“. Prüfung: Bedienung nur mit Tastatur, ein Satz in der Live-Region
- [ ] 4.3 Runden und Umbau mit Bremsen und Wunschzettel. Prüfung: Status als Text, nichts startet von selbst
- [ ] 4.4 Erklärkasten und Zeitungsseite, Blatt in der Auftragsmappe. Prüfung: Ordnen ohne Maus, Fokus auf der Karte
- [ ] 4.5 App-Symbol und Desktop-Platz. Prüfung: 1024 × 768 „Sehr groß“ und 1280 × 800 mit allen Apps

## 5. Integration

- [ ] 5.1 Durchspiel-Test je Stil von der Mail bis zur Mappe, dazu Stand vom Ende von Mission 4. Prüfung: grün, keine Netzwerkanfragen
- [ ] 5.2 Neuladen und Export-Code in jedem Beat. Prüfung: gleicher Zustand danach
- [ ] 5.3 `npm test`, `npm run build`, Browser-Check mit Tastatur, Screenreader-Stichprobe für Regler und Karten. Prüfung: Protokoll in `docs/reviews/`
- [ ] 5.4 Code- und Didaktik-Review. Prüfung: alle Muss-Befunde behoben

## Workflow follow-up

- [ ] Kinder-Playtest mit mindestens einem jüngeren Kind im Stil user. Beobachten: Versteht es „Gewicht“? Verwechselt es „Hilfe“ und „Hilfe für dich“?
- [ ] Change archivieren

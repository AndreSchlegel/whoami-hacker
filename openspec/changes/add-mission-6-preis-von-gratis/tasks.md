# Tasks

Arbeitsweise: test-first. Jede Aufgabe schreibt zuerst den fehlschlagenden Test. Gruppe 1 kommt zuerst. Aus Gruppe 4 kommen 4.1 bis 4.4 vor Gruppe 5, damit die Oberfläche fertige und gezählte Texte bekommt. Gruppe 6 prüft die Integration.

## 1. Verträge

- [x] 1.1 Abgleich mit dem umgesetzten Change `prepare-social-missionen`: `missionEnd`, `MISSION_ENDS`, `marks`, `dials`, Mappenblatt, Dateiaufteilung. Abweichungen zuerst in design.md (D13) nachziehen. Prüfung: `openspec validate add-mission-6-preis-von-gratis --strict` grün.
- [x] 1.2 Festlegen, welche UI-Bausteine aus dem Feed-Labor (Regler, Ergebnisliste) der Prüfstand nutzt. Prüfung: Entscheidung steht in design.md (D3).
- [x] 1.3 In `types.ts` `AppId` `pruefstand`, `HostId` `test-handy`, `MissionId` `m6` ergänzen, dazu Einträge in `MARK_TASKS` und `DIALS` sowie die Ereignisse aus D14. Prüfung: Build grün, Kompilier-Test mit Beispielobjekten in `contracts.test.ts`.

## 2. Engine (`src/engine`)

- [x] 2.1 Aktionen zum Belegen eines Platzes und zum Stellen eines Schalters, nur mit Kennungen aus den Registern; ein neuer Eintrag ersetzt den alten desselben Platzes. Prüfung: Unit-Tests für Ersetzen, unbekannte Kennung, `__proto__`, Grenzwerte.
- [x] 2.2 Aktionen „Prüfen“ und „Probelauf“ mit den Ereignissen aus D14. Prüfung: Unit-Tests, dass nur vollständiges falsches Prüfen und die falsche Antwort auf Pixels Frage zählen, Probelauf und Wahl nie.
- [x] 2.3 Speichern, Export und Import mit Mission-6-Einträgen. Prüfung: Unit-Tests für Rundlauf, zwei Einträge desselben Platzes (der letzte gilt), alten Stand der Version 12 ohne Einträge.

## 3. Logik (`src/logic`)

- [x] 3.1 `pruefstand.ts`: Profilregeln mit Zeitfenstern über Mitternacht, Irrtum, Herkunft, Prüfbogen. Prüfung: Unit-Tests je Regel mit richtigem Paar in beiden Reihenfolgen und mit den Ablenkern Eisdiele und Bahnhof.
- [x] 3.2 Geldweg je Stil, Beträge aus Preis, Menge und Anteil berechnet. Prüfung: Unit-Tests für user ohne Beträge, admin und root mit 50, 15, 35, 14, Stilwechsel mit halb gefülltem und mit gelöstem Geldweg.
- [x] 3.3 `runTest(settings)` mit der Bedingung je Zeile und den sechs Zielen aus D7. Prüfung: Unit-Test je Tabellenzeile, dazu Start, „alles aus“, „beim Benutzen“, nur „Nutzung teilen“ an und die Lösung mit acht verbleibenden Zeilen.
- [x] 3.4 Nachweis aus D18 als Test auf den echten Inhaltsdaten: ein Zeilenpaar je Regel, eine Betragsbelegung, eine von 144 Schalterstellungen, jedes „Bildschirm an“ mit Auslöser, eine Zeile der Umfrage. Prüfung: Tests grün.

## 4. Inhalte (`src/content/de`)

- [x] 4.1 Bilder für „Profil“ und „Werbeplatz“ in `metaphern.ts`, vor allen Texten. Prüfung: Metaphern-Test grün, keine Doppelbelegung.
- [x] 4.2 `planino.ts` mit Gerät, Dateien, Mitschnitt, Schaltern, Karten, Steckbriefen; Zugang in `zugaenge.ts`, Begrüßung des Geräts. Prüfung: Inhaltstest auf reservierte Adressen und Namen, mehr als 20 Zeilen, genau zwölf sammelbar, jeder nötige Filter höchstens 20 Treffer.
- [x] 4.3 Alle Texte aus D8 bis D12 in drei Stilen: Mail, Chat, Aufgaben, Prüfstand, Steckbriefe, Aushang, Rückmeldungen, Abschluss, eigenes Handy, Hinweise. Prüfung: Tests für höchstens zwei Sätze in user und drei in admin und root, Aufgaben höchstens 70 und in root 50 Zeichen, Wahl ohne Hinweisstufen.
- [x] 4.4 Lesebudget. Prüfung: Inhaltstest zählt höchstens 900 Wörter im Stil admin bei jeder der drei Empfehlungen; ein zweiter Test verlangt Herrn Nowaks Satz in allen Stilen.
- [x] 4.5 Neun Beats nach D2 mit eigenem Freischalten in `m6-auftrag`. Prüfung: Story-Test für alle drei Empfehlungen, für Abmelden vor und nach der Wahl und für Mission 6 als letzte und als mittlere Mission.
- [x] 4.6 Handbuch und Lexikon nach D16, Links, Rechtsstand und Finanzierungsangaben erneut prüfen. Prüfung: Inhaltstests für Länge, Hosts und fehlenden Vorgriff, Prüfdatum aktuell.
- [ ] 4.7 Startprofil, Lösungsmerkmale, Missionsauswahl, Erwachsenenseite und die von Hand gepflegten Listen. Prüfung: Spoiler-Test grün, Kettentests „Direktstart Mission 5, dann 6“ und „Direktstart Mission 6, dann nächste Mission“. Offen: Der Kettentest „Mission 5, dann 6“ ist geschrieben und wird übersprungen, bis Mission 5 da ist.

## 5. Oberfläche (`src/ui`)

- [ ] 5.1 App Prüfstand mit Symbol, Ansicht Profil samt Durchstreichen und Herkunft. Prüfung: UI-Tests per Tastatur, nur freigeschaltete Ansichten sichtbar, Symbol bei 1280 × 800 ohne Überlappung. Offen: Das Symbol bei 1280 × 800 muss im Browser geprüft werden; der Rest ist fertig und getestet.
- [x] 5.2 Karten des Mitschnitts in der Pinnwand-Gruppe „Mission 6“ (Gruppierung aus der Vorarbeit). Prüfung: UI-Test, keine leeren Gruppen anderer Missionen.
- [x] 5.3 Geldweg als geordnete Liste mit „Erfundenes Beispiel“, in user mit fertigen Beträgen. Prüfung: UI-Tests über Rollen und zugängliche Namen in user und admin.
- [x] 5.4 Schalter und Probelauf mit sechs einzeln genannten Zielen, Live-Region, Hinweis ohne Sitzung, Effekt „ABFLUSS GESTOPPT“. Prüfung: UI-Tests, Effekt folgt der Bewegungs-Einstellung.
- [x] 5.5 Prüfbogen, Steckbriefe, Wahl mit drei gleich gestalteten Knöpfen, Aushang in der Auftragsmappe. Prüfung: UI-Tests für alle drei Fassungen, auch nach dem Neuladen.
- [ ] 5.6 „Für dein eigenes Handy“ im Abschluss-Overlay. Prüfung: UI-Test, dass kein Eingabefeld da ist und das Aufklappen den Spielstand nicht ändert. Offen: Der Abschnitt ist da, ohne Eingabe und ohne Spur, aber nicht zugeklappt (design.md D19).

## 6. Integration

- [ ] 6.1 Durchspielen von der Auftrags-Mail bis zum Abschluss, nach Mission 5 und per Direkteinstieg, in allen drei Stilen. Prüfung: Integrationstests grün. Offen: Direkteinstieg in allen Stilen ist grün; nach Mission 5 erst nach dem Zusammenführen.
- [ ] 6.2 Durchgang nur mit Tastatur und mit Screenreader, bei 1280 × 800 und großer Schrift. Prüfung: Protokoll ohne offene Blocker.
- [x] 6.3 Fachliche Gegenprüfung aller Aussagen zu Werbung, Datenhandel, Einwilligung, Auskunft und Löschung. Prüfung: keine pauschale Aussage, kein Löschversprechen, kein Geldwert je Kind.
- [ ] 6.4 Playtest mit Kindern: Geldweg und Zeitfenster verständlich, Dauer je Beat, Stimmung nach dem Profil. Prüfung: Befunde abgelegt, Zeiten in design.md angepasst.
- [x] 6.5 Gesamtlauf. Prüfung: Tests, Build und `openspec validate --strict` grün, keine Netzwerkanfragen.

## 7. Befunde aus dem Review

- [x] 7.1 „Frag Nyx“: Personennamen schwächen die Erkennung von Notlagen nicht ab. Prüfung: Notlagen-Korpus mit jedem Namen des Spiels und Gegenprobe mit harmlosen Fragen (`ask.namen.test.ts`).
- [x] 7.2 Irrtum: Hinweise und Ansicht sagen, dass man die Zeile im Mitschnitt anklickt. Prüfung: UI-Test.
- [x] 7.3 Fokus nach dem Lösen auf dem Ergebnis. Prüfung: UI-Test für „Prüfen“ und „Probelauf“.
- [x] 7.4 Rückmeldungen im Geldweg je Seite, eigener Satz für zweimal dieselbe Zeile, Texte zu Mikrofon und Kontakten. Prüfung: Logik- und Inhaltstests, Lesebudget.
- [x] 7.5 Umfrage ohne wachsende Nachfragen und ohne Knöpfe nach dem Ende; Frau Demirs Antwort vor dem Abschluss. Prüfung: Story-Tests.

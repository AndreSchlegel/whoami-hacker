# Proposal

## Why

Viele Kinder nutzen kostenlose Apps, ohne zu wissen, wer dafür bezahlt. Entscheidung B2 (`docs/ENTSCHEIDUNGEN.md`) sieht dafür Mission 6 „Der Preis von gratis“ vor. Sie soll das Thema beleuchten und nicht nur streifen: wie aus Nutzung Einnahmen werden, welche Daten man selbst eingibt und welche nebenbei entstehen, wie man eine App bewertet und wie man Abflüsse gezielt abstellt. Das Spiel setzt dafür Können aus Mission 2 bis 4 ein (Dateien, `grep`, Adressen und Namen, genaues Prüfen).

## What Changes

- **Mission 6 „Der Preis von gratis“** (9 Beats, geschätzt 29 Minuten, 872 Wörter Pflichttext im Stil admin): Frau Demir soll die erfundene Gratis-Stundenplan-App „Planino“ empfehlen und lässt sie vorher prüfen. Untersucht wird ein Test-Handy mit der erfundenen Testperson Toni Test. Kein Kind und kein echtes Gerät wird ausgewertet.
- **Rätselkette:** im Mitschnitt finden, wer den Ort bekommt, aus Einzelzeilen ein Werbeprofil bauen, eine falsche Vermutung widerlegen und vier Angaben nach Herkunft ordnen, den Geldweg zusammensetzen (im Stil user mit fertigen Beträgen), die Schalter so stellen, dass die App funktioniert und trotzdem nichts Unnötiges abfließt.
- **Konkrete Geldkette:** Sportladen Kringel zahlt 50 Euro an Glanzwerbung, davon gehen 35 Euro an Planino. Ohne Profil wären es 14 Euro. Alle Zahlen sind erfunden und als erfunden gekennzeichnet. Verkauft werden Werbeplätze, keine Namenslisten.
- **Anderes Ende als bisher:** kein Ankreuzbericht. Die Spieler:in ergänzt einen Prüfbogen mit gefundenen Belegen und entscheidet zwischen drei Empfehlungen, die alle ihren Haken nennen. Die Wahl ändert den Aushang und Frau Demirs Antwort. Es gibt keine Strafpunkte.
- **Klare Einordnung:** Der Datenschutzbeauftragte sagt im Pflichtweg, dass für Daten von Kindern strengere Regeln gelten und Planinos Vorgehen nicht in Ordnung ist.
- **Freiwilliger Schritt am eigenen Handy** im Abschluss, ohne Eingabe und ohne Speicherung. Das Handbuch erklärt Fenster mit „Alle akzeptieren“.
- **Faire Gratis-Angebote** kommen vor: „Offenplan“ (erfunden, durch Spenden bezahlt) ist eine der drei Empfehlungen, echte Beispiele stehen nur im Lexikon.
- **Neue App „Prüfstand“** mit den Ansichten Profil, Geldweg, Schalter und Prüfbogen. Jede Ansicht erscheint erst in ihrem Beat. Es ist die einzige neue App.
- **Neues Übungsgerät `test-handy`**, erreichbar über die vorhandene Anmeldung mit geteiltem Zugang.
- **Handbuch:** Einträge „Eingetippt, nebenbei, vermutet“, „Wer bezahlt gratis?“ und „Vier Fragen an jede App“. Der letzte lässt sich auf eigene Apps übertragen, im Kopf oder auf Papier.
- **Lexikon:** Artikel „Daten und Werbung“.
- **Freiwillige root-Challenge „Ohne Namen“:** Warum eine Umfrage ohne Namen trotzdem nicht anonym sein muss.

Nicht Teil dieses Changes: echte Marken in der Story, Eingabe eigener Daten oder App-Namen, Auswertung des Spielverhaltens, neue Terminal-Befehle, ein neuer Rang, eine eigene Spielstandversion, Rechtsberatung.

## Capabilities

### New Capabilities
- `missions/preis-von-gratis`: Auftrag, Ablauf, Rätsel, Entscheidung, Folgen und Abschluss von Mission 6.
- `app-pruefstand`: die App „Prüfstand“ mit ihren Ansichten, Probelauf, Bedienung per Tastatur und Screenreader.

### Modified Capabilities
- `handbook`: Einträge zu Mission 6.
- `encyclopedia`: Artikel „Daten und Werbung“.
- `hint-system`: Hinweisstufen für die Rätsel aus Mission 6, Entscheidung ohne Hinweis.
- `mission-select`: Startzustand und Lösungsfreiheit für Mission 6.
- `fake-desktop`: App „Prüfstand“ auf dem Desktop.
- `save-system`: Stand des Prüfstands im gemeinsamen Feld der neuen Missionen.

## Abhängigkeiten

- `prepare-social-missionen` muss umgesetzt sein. Genutzt werden: Missionsende ohne Rang, Auftragsmappe, Spielstandversion 12, Panel „Hilfe für dich“ (unverändert), aufgeteilte Story- und Textdateien. Die genutzten Bausteine und Felder stehen in design.md, D13.
- Mission 5 wird vorher ausgeliefert (B3), ist inhaltlich aber keine Voraussetzung. Mission 6 erscheint vor Mission 7 und 8.

## Impact

- `src/engine`: `AppId` `pruefstand`, `HostId` `test-handy`, `MissionId` `m6`, Einträge in `MARK_TASKS` und `DIALS`, Aktionen zum Belegen, Prüfen und für den Probelauf.
- `src/logic`: neues reines Modul `pruefstand.ts` (Regeln, Beträge, Probelauf).
- `src/content/de`: Dateien und Daten des Test-Handys, Beats, Mails, Texte in drei Stilen, Hinweise, Handbuch, Lexikon, Startprofil, Erwachsenenseite, Bilder in `metaphern.ts`.
- `src/ui`: App Prüfstand, Aushang in der Auftragsmappe, Effekt „ABFLUSS GESTOPPT“.
- Keine neuen Abhängigkeiten, keine Netzwerkzugriffe, CSP unverändert.

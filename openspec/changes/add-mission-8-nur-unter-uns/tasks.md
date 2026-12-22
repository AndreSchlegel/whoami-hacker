# Tasks

**Hinweis (B8, 2026-12-22):** Umsetzung und Veröffentlichung warten nicht auf die Fachstelle. Die Gruppen zur Fachprüfung und externen Freigabe laufen im Anschluss und blockieren die übrigen Gruppen nicht. „Kein Push“ und „nur lokal“ gelten nicht mehr.

## 1. Prolog-Korrektur (kann vorab erscheinen)

- [ ] 1.1 Nach Paket A alle Stellen aus `fachstelle.md`, Abschnitt „Kleine Korrektur im Prolog“, erneut mit dem aktuellen Text vergleichen.
- [ ] 1.2 Neue Fassungen durch Lektorat und Didaktik prüfen lassen, dann übernehmen. Den Verweis auf den Artikel „Cybergrooming“ weglassen, bis es ihn gibt. Prüfung: Lesebudget des Prologs und Story-Tests bleiben grün. **Die Korrektur ist in `main`, der Verweis kam mit dem Artikel in Mission 8.**
- [x] 1.3 Inhaltstest: Prolog, Handbuch und Lexikon sagen nirgends, dass geduldige oder nette Kontakte echt oder sicher sind.
- [ ] 1.4 Veröffentlichung nur nach Zustimmung der projektverantwortlichen Person.

## 2. Voraussetzungen

- [ ] 2.1 `prepare-social-missionen` ist umgesetzt, die App „Übungsraum“ mit `SafetyEvidence` ist vorhanden. Mission 7 ist freigegeben und steht vor Mission 8.
- [ ] 2.2 Eigener, lokaler Branch. Kein Push, solange die Entscheidung zum öffentlichen Repo fehlt. Nichts außer Gruppe 1 vor der Freigabe zusammenführen.

## 3. Fachprüfung der Texte (B4), vor der Umsetzung

- [ ] 3.1 `fachstelle.md` durch Didaktik und Lektorat lesen lassen: kein Vorwurf, Sätze für 10-Jährige, Gendern mit Doppelpunkt.
- [x] 3.2 Hilfsangebote, Zeiten und Rechtsaussagen am Original prüfen, Prüfdatum setzen. **Geprüft am 22.12.2026.**
- [ ] 3.3 Projektverantwortliche Person wählt eine Fachstelle mit Erfahrung zu sexualisierter Gewalt und gibt das Anschreiben frei. Erst dann geht etwas nach außen.
- [ ] 3.4 Rückmeldungen je Prüffrage unter `docs/reviews/` ablegen, ohne Namen der Prüfenden, solange sie nicht zugestimmt haben. Texte in `fachstelle.md` anpassen und neu zählen. Rät die Stelle ab, Gruppe 4 bis 6 nicht beginnen.

## 4. Inhalte

- [x] 4.1 Texte wörtlich aus `fachstelle.md` übernehmen: Vorwarnung, Schutzkarte, Lesetext, Mail, Zettel, Karten, Hilfeweg, Abschluss, Blatt für die Mappe.
- [x] 4.2 Beats `m8-tor` bis `m8-ende` nach design.md D2, ohne Chat-Wahlen und ohne `puzzle`. Prüfung: Story-Test in allen Stilen, Neuladen in jedem Beat, Ende auch als letzte Mission im Spiel. **Abweichung: `m8-frei` als Rätsel ohne Tipps, siehe design.md.**
- [x] 4.3 Missionsauswahl mit Startprofil nach D2. Prüfung: Direkteinstieg führt zur Vorwarnung, setzt keine frühere Mission voraus, zeigt die Teamseite und enthält kein `start.direct:m8`. Dazu die Kette „Direktstart Mission 7, dann 8“.
- [x] 4.4 Handbuch und Lexikon mit neu geprüften Links. Prüfung: Drohung mit Bildern und „zu Hause nicht sicher“ stehen in „Im echten Leben“, ohne neues Feld in `HandbookEntry`.
- [x] 4.5 Elternseite mit den Texten aus `fachstelle.md`.
- [x] 4.6 Inhaltstests: Lesebudget höchstens 850 Wörter, Satz- und Zeichengrenzen nach D9, Bilderregel im gemeinsamen Wortlaut neben jedem Rat zum Sichern, 116 111 nie ohne Zeiten und Angebot rund um die Uhr, „ein Bild geschickt“ nie ohne „von dir“ oder „von sich“, Zeichen nirgends in der Reihenfolge Lob, Geschenk, Kanal, Geheimnis, Druck, Bilder, keine verbotenen Formulierungen aus D5, „sexuell“ genau einmal im Pflichttext, keine echten Marken, nie nur Eltern als Vertrauenspersonen.

## 5. Oberfläche

- [ ] 5.1 Ansichten für Vergleich, Zettel und Geheimniskarten im Übungsraum. Prüfung: vollständig per Tastatur, eine Ansage je Aktion, sichtbar ohne Scrollen bei 1024 × 768. **Umgesetzt, Tastatur und Ansage getestet. Offen: Sichtprüfung bei 1024 × 768 im Browser.**
- [x] 5.2 Ansicht für Levins Weg. Prüfung: Alle drei nächsten Personen helfen, die Ausnahme steht im selben Kasten, „Weiter“ erscheint erst nach der Schuldfrage.
- [x] 5.3 Ansicht für die Hilfekarte. Prüfung: Alle 20 Auswahlen sind erlaubt und führen zum selben Ende.

## 6. Abnahme

- [x] 6.1 Tests der Vorarbeit für heikle Missionen mit `m8` laufen lassen: gleicher Export-Code für Spielen, Lesen und Überspringen an jedem Beat, Export-Code und localStorage während der Mission wie am Tor.
- [x] 6.2 Durchspielen in allen Stilen, Neuladen, Tab schließen und „Pause / Raus hier“ in jedem Beat, keine Netzwerkanfragen.
- [ ] 6.3 Code-, Didaktik- und Sicherheitsreview, Durchlauf mit Screenreader, Zeit je Beat messen. **Die Reviews liegen vor. Offen: Screenreader, Zeitmessung und Sichtprüfung der Nachbesserungen.**
- [x] 6.4 Befunde aus Code-, Didaktik- und Schutz-Review eingearbeitet (Liste in design.md, „Nach den Reviews“).

## 7. Freigabe und Veröffentlichung (B4)

- [ ] 7.1 Fachstelle sieht die nicht öffentliche Vorschau oder Aufnahmen aller Szenen und gibt ein Gesamturteil ab. Kein Test mit Kindern vorher.
- [ ] 7.2 Test mit Kindern nur, wenn die Fachstelle ihn befürwortet und die Bedingungen festlegt. Geänderte Schutztexte erneut zeigen.
- [ ] 7.3 Hilfsangebote und Links am Tag der Veröffentlichung prüfen. Freigabe in `docs/ENTSCHEIDUNGEN.md` und Vermerk unter `docs/reviews/` festhalten.
- [ ] 7.4 Veröffentlichung nur nach ausdrücklicher Zustimmung der projektverantwortlichen Person. Danach KONZEPT nachziehen und den Change archivieren.

# Tasks

**Hinweis (B8, 2026-12-22):** Umsetzung und Veröffentlichung warten nicht auf die Fachstelle. Die Gruppen zur Fachprüfung und externen Freigabe laufen im Anschluss und blockieren die übrigen Gruppen nicht. „Kein Push“ und „nur lokal“ gelten nicht mehr.

## 1. Voraussetzungen

- [x] 1.1 `prepare-social-missionen` ist umgesetzt. Die Angaben in design.md D2 mit der Schnittstelle für heikle Missionen abgleichen und Abweichungen hier nachtragen.
- [ ] 1.2 Projektverantwortliche Person wählt die Fachstelle und gibt das Anschreiben frei. Erst danach geht etwas nach außen.

## 2. Fachprüfung der Texte (B4), vor der Umsetzung der Inhalte

- [ ] 2.1 `fachstelle.md` durch Didaktik und Lektorat lesen lassen: Sätze für 10-Jährige, Gendern mit Doppelpunkt, kein Vorwurf.
- [x] 2.2 Hilfsangebote, Zeiten und Rechtsaussagen am Original prüfen und das Prüfdatum setzen. **Geprüft am 22.12.2026.**
- [ ] 2.3 `fachstelle.md` an die Fachstelle geben. Rückmeldungen je Prüffrage unter `docs/reviews/` ablegen, ohne Namen der Prüfenden, solange sie nicht zugestimmt haben.
- [ ] 2.4 Änderungen in `fachstelle.md` einarbeiten und das Lesebudget neu zählen. Die Datei bleibt die Quelle der Texte.

## 3. Eigener Branch

- [ ] 3.1 Mission 5 und 6 sind veröffentlicht oder stehen vor 7 in der Reihenfolge.
- [ ] 3.2 Auf eigenem, lokalem Branch arbeiten. Kein Push, solange die Entscheidung zum öffentlichen Repo fehlt, und kein Zusammenführen vor der Freigabe.
- [ ] 3.3 Vorschau für die Fachstelle vorbereiten, die nicht öffentlich erreichbar ist.

## 4. Engine und Logik

- [x] 4.1 `MissionId` `m7`, `AppId` `uebungsraum` und Einträge in `MARK_TASKS` und `DIALS` ergänzen. Prüfung: Neuladen im selben Tab setzt jeden Schritt fort, unbekannte Kennungen werden abgelehnt.
- [x] 4.2 Aktionen für den Übungsraum, die nur den laufenden Stand ändern. Prüfung: Nach jedem möglichen Klick sind Export-Code und localStorage Zeichen für Zeichen wie am Tor. **Umgesetzt mit den allgemeinen Aktionen `setMarks` und `setDial`; der Test geht den Lösungsweg Klick für Klick.**
- [x] 4.3 Reine Logik für Filter, Regel und Protokoll. Prüfung: alle 15 Regeln gegen die Tabelle in D4, alle 16 Schalterstellungen gegen D7.
- [x] 4.4 Die Tests der Vorarbeit für heikle Missionen auch mit `m7` laufen lassen, als mittlere und als letzte Mission: gleicher Export-Code nach Spielen, Lesen und Überspringen an jedem Beat, Tab geschlossen, keine Angebote, keine Fehlversuche.

## 5. Inhalte

- [x] 5.1 Texte aus `fachstelle.md` wörtlich übernehmen, dazu Mail, Antwort-Mail, Aufgabenzeile, Tipps, Vorwarnung, Schutzkarte, Lesetext und Abschluss. Prüfung: Ein Test vergleicht die Schutztexte in allen drei Stilen auf Gleichheit.
- [x] 5.2 Beats `m7-tor` bis `m7-ende` nach D3. Prüfung: Story-Test in allen Stilen. Jede Aktion vor ihrem Beat bleibt ohne Wirkung.
- [x] 5.3 Missionsauswahl mit Startprofil nach D2. Prüfung: Direkteinstieg hat Chat, Teamseite und Übungsraum, auch bei der Kette „Direktstart Mission 6, dann 7“. Er enthält kein `start.direct:m7`, zeigt die Vorwarnung und setzt kein Wissen aus Mission 5 oder 6 voraus.
- [x] 5.4 Blatt für die Auftragsmappe, Handbuch „Mobbing in Gruppen“ und Lexikon „Cybermobbing“ mit neu geprüften Links. Beide sind auch nach dem Überspringen lesbar.
- [x] 5.5 Elternseite mit den Texten aus `fachstelle.md`, dazu die Zahl der Missionen in der Überschrift anpassen.
- [x] 5.6 Inhaltstests: Lesebudget nach D13, Satz- und Zeichengrenzen nach D13, Bilderregel und Zeiten der 116 111 nach D10, keine Definition von Mobbing nur mit „viele“ oder „mehrere“, keine Beschämung („hättest“, „selbst schuld“, „petz“ nur in „kein Petzen“), keine echten Marken, nie „deine Eltern“ allein als Vertrauensperson.

## 6. Oberfläche

- [ ] 6.1 App „Übungsraum“ mit dauerhafter Kennzeichnung, Verlaufsansicht und „Weiter“. Prüfung: Bedienung nur mit Tastatur, Ansage per Live-Region, sichtbare Rückmeldung ohne Scrollen bei 1024 × 768 und „Sehr groß“. **Umgesetzt, Tastatur und Ansage getestet. Offen: Sichtprüfung bei 1024 × 768 und „Sehr groß“ im Browser.**
- [x] 6.2 Schritte Wortfilter, Einordnen und Regel.
- [x] 6.3 Schritt Sam mit dem gemeinsamen Baustein `SafetyEvidence`. Prüfung: „Weiter“ erscheint erst nach den beiden Hilfewegen und mit sichtbarer Ausnahme.
- [x] 6.4 Schritte Meldestelle und Begrüßungstext. Prüfung: Der Hinweis „Hier wird nichts wirklich gemeldet“ ist immer sichtbar.
- [x] 6.5 Abschluss ohne Konfetti, Ton oder Rang.

## 7. Abnahme

- [x] 7.1 Durchspiel-Test je Stil, Direkteinstieg, Neuladen und Tab schließen in jedem Beat, Überspringen vor dem Start und „Pause / Raus hier“ in jedem Beat.
- [x] 7.2 Datenschutztest: keine Netzwerkanfragen. Spielstände nach verschiedenen Klickwegen sind gleich.
- [ ] 7.3 Code-, Didaktik- und Sicherheitsreview, dazu ein Durchlauf im Browser mit Tastatur und Screenreader. Zeit je Beat messen. **Die Reviews liegen vor. Offen: Durchlauf mit Screenreader, Zeitmessung und Sichtprüfung der Nachbesserungen.**
- [x] 7.4 Befunde aus Code-, Didaktik- und Schutz-Review eingearbeitet (Liste in design.md, „Nach den Reviews“).

## 8. Freigabe und Veröffentlichung (B4)

- [ ] 8.1 Fachstelle sieht die spielbare Vorschau oder Aufnahmen aller Szenen und gibt ein Gesamturteil ab. Kein Test mit Kindern vorher.
- [ ] 8.2 Bei positivem Urteil: begleiteter Test mit informierten Eltern, Abbruchrecht und Ansprechperson. Befunde einarbeiten, geänderte Schutztexte der Fachstelle erneut zeigen.
- [ ] 8.3 Hilfsangebote und Links am Tag der Veröffentlichung prüfen, Freigabe in `docs/ENTSCHEIDUNGEN.md` und den Vermerk unter `docs/reviews/` festhalten. Erst dann den Branch zusammenführen.
- [ ] 8.4 Veröffentlichung nur nach ausdrücklicher Zustimmung der projektverantwortlichen Person. Danach KONZEPT, ENTSCHEIDUNGEN und ARBEITSWEISE nachziehen und den Change archivieren.

# Tasks

## 1. Projekt-Grundgerüst

- [x] 1.1 Vite-Projekt mit React + TypeScript (strict) anlegen, Vitest und React Testing Library einrichten; Prüfung: `npm run build` und `npm test` laufen ohne Fehler
- [x] 1.2 Ordnerstruktur `src/engine`, `src/logic`, `src/ui`, `src/content/de` anlegen und `README.md` mit Start-, Build- und Testbefehlen schreiben; Prüfung: die Befehle aus der README funktionieren wie beschrieben
- [x] 1.3 Neon-Theme als CSS-Variablen mit Systemschriften, rem-basierter Schriftgröße und `prefers-reduced-motion` anlegen; Prüfung: Kontrast der Text- und Hintergrundfarben per Skript oder Kontrastrechner ≥ 4,5:1 und im Theme-Kommentar dokumentiert

## 2. Spielzustand und Speichern (`save-system`)

- [x] 2.1 Typisierten Spielzustand mit Reducer und Context umsetzen (Story-Schritt, Einstellungen, Name, Rang, Freischaltungen, Hinweise, Versuche, Entscheidungen); Prüfung: Unit-Tests für alle Reducer-Aktionen
- [x] 2.2 Automatisches Speichern in `localStorage` mit Versionsnummer und „Weiterspielen“ umsetzen; Prüfung: Test speichert, lädt neu und vergleicht den Zustand
- [x] 2.3 Export-/Import-Code (Base64url + CRC32) mit verständlicher Fehlermeldung bei ungültigem Code umsetzen; Prüfung: Tests für Hin- und Rückweg, veränderten Code, abgeschnittenen Code und unveränderten Bestand bei Fehler
- [x] 2.4 „Spielstand löschen“ mit Bestätigung umsetzen; Prüfung: Test, dass danach kein Spielstand mehr im `localStorage` liegt

## 3. Einstellungen (`game-settings`)

- [x] 3.1 Stilauswahl user/admin/root mit neutralen Beschreibungen (admin vorausgewählt) und Einstellungsdialog umsetzen; Prüfung: Komponententest für Vorauswahl und Wechsel ohne Fortschrittsverlust
- [x] 3.2 Schriftgröße (3 Stufen) und Effekte-Schalter mit Standard aus `prefers-reduced-motion` umsetzen; Prüfung: Test mit simuliertem Media-Query und sichtbare Änderung im Browser
- [x] 3.3 Textauflösung je Stil mit Rückfall auf die Standardfassung umsetzen; Prüfung: Unit-Test für vorhandene und fehlende Stilfassungen

## 4. Story-Engine

- [x] 4.1 Beat-Modell (Bedingung `waitFor`, Effekte, Texte je Stil) und Engine umsetzen, die auf Spielereignisse reagiert; Prüfung: Unit-Tests mit einer kleinen Test-Story inklusive Speichern und Fortsetzen mitten in der Folge
- [x] 4.2 Effekte umsetzen: App, Befehl oder Handbuch-Eintrag freischalten, Chatnachricht senden, Rang setzen, Einblendung zeigen; Prüfung: Unit-Test je Effekt

## 5. Fake-Smartphone und Fake-Desktop (`fake-desktop`)

- [x] 5.1 Smartphone-Ansicht mit Benachrichtigungen und Vollbild-Apps umsetzen; Prüfung: Komponententest öffnet eine Benachrichtigung und die zugehörige App
- [x] 5.2 Fenster-Manager (öffnen, Fokus/Vordergrund, verschieben, schließen, Tastaturbedienung) umsetzen; Prüfung: Komponententests für Fokuswechsel und Schließen per Tastatur
- [x] 5.3 Freischaltung von Apps mit „Neu“-Markierung und Rang-Anzeige auf dem Desktop umsetzen; Prüfung: Test, dass gesperrte Apps unsichtbar sind und die Markierung nach dem ersten Öffnen verschwindet
- [x] 5.4 Hinweis bei Bildschirmbreite < 1024 px mit „Trotzdem weiter“ umsetzen; Prüfung: Komponententest mit simulierter Breite
- [x] 5.5 Apps Browser (mit festen In-Game-Seiten), Mail und NEON-Chat (Tipp-Animation, Antwortknöpfe) umsetzen; Prüfung: Komponententests für Seitenwechsel, Mail-Aktion und Antwortauswahl

## 6. Hilfesystem (`hint-system`)

- [x] 6.1 Logik für drei Hinweisstufen und proaktive Angebote je Stil (user 2 Fehlversuche/60 s, admin 3/120 s, root nur auf Anfrage) umsetzen; Prüfung: Unit-Tests mit Fake-Timern
- [x] 6.2 Hilfe-Knopf in jedem Rätsel und Hinweise als Nyx-Sprechblasen im Hilfe-Panel umsetzen; Prüfung: Komponententest fordert drei Hinweise in Reihenfolge an
- [x] 6.3 Einmaligen Vorschlag zum Stilwechsel nach 5 Fehlversuchen im Stil root umsetzen; Prüfung: Unit-Test für Angebot, Ablehnung und Nicht-Wiederholen

## 7. Pinnwand (`clue-board`)

- [x] 7.1 Sammelbare Textstellen (Maus und Tastatur), Hinweiskarten mit Quelle und Duplikatschutz umsetzen; Prüfung: Komponententests für Sammeln und erneutes Anklicken
- [x] 7.2 Baukasten (Karten + freie Zahlen/Zeichen, Ziehen und Tastatur) mit Übergabe an das aktive Eingabefeld umsetzen; Prüfung: Komponententest baut `Krümel2014` per Tastatur
- [x] 7.3 Versuchsprotokoll mit Erkennung wiederholter Kandidaten umsetzen; Prüfung: Unit-Test, dass Wiederholungen nicht als Fehlversuch zählen

## 8. Terminal (`terminal`)

- [x] 8.1 Befehlsregister mit `help`, `whoami`, `clear`, toleranter Eingabe und Levenshtein-Vorschlag umsetzen; Prüfung: Unit-Tests für `WhoAmI`, `whoamu` und unbekannte Befehle
- [x] 8.2 Terminal-UI mit Historie (Pfeiltasten), Tab-Vervollständigung und anklickbaren Vorschlägen im Stil user umsetzen; Prüfung: Komponententests für Historie, Tab und Vorschlag

## 9. Handbuch und Fortschritt (`handbook`, `progression`)

- [x] 9.1 Handbuch-App mit Kernsatz, Kurzerklärung, aufklappbarer Vertiefung (im Stil root offen), Abschnitt „Im echten Leben“ und Anzeige „x von y entdeckt“ umsetzen; Prüfung: Komponententests für Stil root und Zählung
- [x] 9.2 Handbuch-Einträge „Kodex“, „Fake-Kontakte erkennen“, „Passwörter“ und „OSINT“ schreiben; Prüfung: alle vier Einträge erscheinen im Prototyp an den Stellen laut Storyboard
- [x] 9.3 Ränge und Aufstiegs-Zeremonie mit Liste der Freischaltungen umsetzen; Prüfung: Unit-Test, dass Ränge nur über Story-Meilensteine steigen, und Code-Review gegen die Liste verbotener Mechaniken aus `progression`

## 10. Prolog (`missions/prolog`)

- [x] 10.1 Startbildschirm mit „Neues Spiel“, „Weiterspielen“, „Code laden“ und Platzhalterseite „Für Erwachsene“ umsetzen; Prüfung: Komponententest mit und ohne Spielstand
- [x] 10.2 Beats P2–P4 umsetzen (Ayla-Nachricht, NEON-Seite mit verstecktem Wort, Hackername mit Vorschlägen und 3–16 Zeichen); Prüfung: Durchspielen im Browser, Markieren mit Strg+A macht `whoami` sichtbar
- [x] 10.3 Beats P5–P7 umsetzen (Nyx-Verifikation über Teamseite, Fake-Kontakt mit beiden Wegen, Kasten „Im echten Leben“); Prüfung: beide Wege im Browser durchspielen, kein Weg endet im Game Over
- [x] 10.4 Beats P8–P9 umsetzen (Kodex, Rang Signal, Übergang zum Desktop mit Mail und Handbuch); Prüfung: Durchspielen im Browser bis zum Desktop

## 11. Mission 1 (`missions/der-test`)

- [x] 11.1 Beats M1–M4 umsetzen (Auftrags-Mail mit Erlaubnis, Fotobox-Profil mit 2 Lösungshinweisen und 4 Ablenkern, Pinnwand-Freischaltung); Prüfung: Durchspielen im Browser
- [x] 11.2 Passwort-Bewertung mit allen Feedback-Regeln aus Storyboard M6 umsetzen; Prüfung: Unit-Tests für Name allein, 2024, Groß-/Kleinschreibung, ue-Variante, Ablenker und `Krümel2014`
- [x] 11.3 Beat M7 umsetzen (Hack-Effekt abschaltbar, Einordnung, Handbuch-Freischaltungen); Prüfung: Durchspielen mit Effekten an und aus
- [x] 11.4 Passwort-Werkstatt (Sortieren, Passphrase aus Wortkarten, Ratezeit-Vergleich, Warnhinweis, keine freie Eingabe) umsetzen; Prüfung: Unit-Test der Ratezeit-Berechnung und Komponententest ohne Passwort-Textfeld
- [x] 11.5 Optionale root-Challenge (Größenordnungen zuordnen, im Stil root hervorgehoben) umsetzen; Prüfung: Mission lässt sich mit und ohne Challenge abschließen
- [x] 11.6 Beats M10–M11 umsetzen (Bericht mit Kodex-Reaktion und neuer Wahl, freiwilliger Check ohne Speicherung); Prüfung: Komponententest, dass Check-Antworten nicht im Spielstand landen
- [x] 11.7 Beats M12–M13 umsetzen (`whoami`, Aufstieg zu Spark, Export-Code-Hinweis, Pause ohne Countdown); Prüfung: Durchspielen im Browser bis zum Abschluss

## 12. Integration und Playtest-Bereitschaft

- [x] 12.1 Prolog und Mission 1 in jedem Stil (user, admin, root) einmal vollständig durchspielen, auch nur mit Tastatur; Prüfung: Checkliste je Stil abgehakt, Spieldauer im Stil admin 20–30 Minuten
- [x] 12.2 In den DevTools prüfen, dass beim Durchspielen keine Netzwerkanfragen an fremde Ursprünge entstehen; Prüfung: Netzwerk-Tab zeigt nur eigene statische Dateien
- [x] 12.3 Spielstand mitten in Mission 1 exportieren, Speicher löschen, Code importieren und weiterspielen; Prüfung: Fortsetzung am selben Beat mit allen Hinweisen
- [x] 12.4 Playtest-Leitfaden in `docs/playtest.md` schreiben (Beobachtungspunkte: Abbruchstellen, Hinweisnutzung, Lesezeiten, Verständnis der Lernziele aus `design.md`); Prüfung: Dokument liegt vor und deckt alle Lernziele ab

## Workflow follow-up

- Begleitete Playtests mit je 2–3 Kindern um 10 und um 15 Jahre durchführen und Erkenntnisse in einen Folge-Change übernehmen.
- Change nach Review und Playtest archivieren (`openspec archive add-prolog-mission-1`).

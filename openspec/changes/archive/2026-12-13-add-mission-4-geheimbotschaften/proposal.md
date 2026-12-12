# Proposal

## Why

Prolog und die Missionen 1 bis 3 sind fertig. Passwörter, Dateien, Prozesse und Netze kann die Spieler:in schon anfassen. Verschlüsselung, Hashes und Phishing stehen bisher nur im Lexikon. Mission 4 „Geheimbotschaften“ (KONZEPT.md, Abschnitt „Missionen“, Zeile 4) macht sie spielbar und schließt das MVP ab: Sie bringt den letzten Rang Neon. Außerdem löst sie die Vorgabe aus `docs/ENTSCHEIDUNGEN.md` (Nachtrag Mission 3, F2) ein: Raptor zieht diesmal selbst die Grenze.

## What Changes

- **Mission 4 „Geheimbotschaften“** (~26 Min. geschätzt im Stil admin, mit 20 % Puffer ~31 Min., 8 Beats): Herr Okafor (bekannt aus Mission 3) bittet NEON wieder um Hilfe, mit schriftlicher Erlaubnis. Die Technik-AG hat ihm vor ihrem Abschied eine verschlüsselte Übergabe-Notiz und ein verschlüsseltes Backup der Webseite hinterlassen. Gleichzeitig landen im Postfach der Kiste verdächtige Mails, eine davon mit einer angeblich „neuen“ Backup-Datei. Die Spieler:in entschlüsselt die Notiz (Caesar, Häufigkeit), prüft per Prüfsumme, welches Backup echt ist, sortiert das Postfach (Phishing erkennen), achtet die Grenze beim Thema „zurückschlagen“, holt den Schlüssel auf einem zweiten Weg und entschlüsselt das Backup. Danach meldet sie alles an Herrn Okafor und überträgt das Gelernte auf das eigene Postfach.
- **Kryptolabor (neue App):** mit den Reitern „Caesar-Rad“, „Häufigkeit“, „Prüfsumme“ und „Schlüssel“. Die Reiter erscheinen erst in ihrem Beat. Jede Aktion zeigt den gleichwertigen Terminal-Befehl und läuft über denselben Runner. Die App ist vollständig per Tastatur bedienbar. Für Screenreader gibt es Text statt Grafik, und die Live-Region sagt nur kurze Zusammenfassungen an. Es gibt kein freies Textfeld für eigene Texte oder Passwörter.
- **Neue simulierte Terminal-Befehle:** `caesar`, `haeufigkeit`, `pruefsumme` und `entschluessele`. Sie werden gestaffelt freigeschaltet (Beat 1, 3, 6) und wirken nur auf Dateien aus den Inhaltsdaten. Eingaben sind gehärtet (`Object.hasOwn`, strikte Zahlen, Längengrenze). Ein eingegebener Schlüssel wird im Verlauf maskiert gespeichert. Echte Knack-Werkzeuge gibt es nicht, sie stehen auf der Sperrliste.
- **Postfach der Kiste prüfen (neue Capability):** In der Mail-App kommt ein zweites Postfach dazu. Absenderadresse und Linkziel lassen sich als Text anzeigen, ohne etwas zu öffnen. Mails werden als „Phishing“ markiert. Links und Anhänge in verdächtigen Mails bleiben gesperrt und werden mit dem Auftrag erklärt. Alle Absender:innen enden auf `.example` oder `.test`, es gibt keine echten Marken.
- **Raptors Grenz-Moment:** Herr Okafor fragt, ob man gegen die Absender:innen etwas tun kann. Die verlockende Antwort „Phishing-Seite lahmlegen“ wird nie ausgeführt. In jedem Weg zieht Raptor selbst die Grenze, mit Bezug auf Kodex-Punkt 1 und die eigenen Abkürzungen aus Mission 2 und 3. Die Wahl bleibt als Flag stehen (E5).
- **Viertes NEON-Mitglied Kiwi** (Rolle „Verschlüsselung“, steht schon auf der Teamseite) im gemeinsamen Chat. Nyx stellt Kiwi vor, die Teamseite dient als Prüfweg. Ohne Altersangabe, ohne Privatchat.
- **Handbuch:** vier neue Einträge, nämlich „Caesar und Häufigkeit“, „Prüfsummen und Hashes“, „Schlüssel statt Geheimverfahren“ und „Phishing erkennen“. Der letzte wird im Phishing-Rätsel gebraucht und hat einen Abschnitt „Im echten Leben“.
- **Lexikon:** neuer Artikel „Hashes und Prüfsummen“. „Verschlüsselung“ wird um das Prinzip „Verfahren öffentlich, Schlüssel geheim“ erweitert, „Phishing und Social Engineering“ um Doppelgänger-Adressen und Linkziele. Wiederholt wird nichts. Links nur auf Hosts der Whitelist.
- **Bericht an Herrn Okafor** mit Ablenkern und der verlockenden Haltungs-Option „Phishing-Seite mit falschen Daten fluten“. Danach folgt ein freiwilliger „Check für dich“ zum eigenen Postfach.
- **Optionale root-Challenge „Kiwis Gruß“:** eine kurze Botschaft mit unbekannter Verschiebung, nur in ihrem Beat lösbar.
- **Rang Neon und Abschluss des MVP** in einem einzigen Abschluss-Overlay mit Rückblick und einem Ausblick ohne Druck. Die Rangübersicht nennt bei Neon jetzt „nach Mission 4“.
- **Missionsauswahl:** Mission 4 erscheint automatisch, mit einem Startprofil ohne Lösungen aus Mission 1 bis 3.
- **Spielstand v9** mit Migration v8→v9 (`crypto: null`) und neuer Fixture `saveV8.ts`. Stände vom Ende von Mission 3 laufen nahtlos in Mission 4 weiter.

Nicht Teil dieses Changes: echte Kryptografie-Bibliotheken, echtes SHA-256 oder AES, Knacken von Hashes, Wörterbuchangriffe, eigene Freitexte zum Verschlüsseln, Mission 5, Ton.

## Capabilities

### New Capabilities
- `missions/geheimbotschaften`: Ablauf, Rätsel, Grenz-Moment, Bericht, Transfer und Abschluss von Mission 4 als Ende des MVP.
- `crypto-lab`: das Kryptolabor als App, mit Caesar-Rad, Häufigkeitsanalyse, Prüfsumme und Schlüssel-Reiter, bedienbar per Tastatur und Screenreader. Es ist für spätere Missionen wiederverwendbar.
- `mailbox-review`: ein fremdes Postfach im Auftrag prüfen. Absender und Linkziel als Text zeigen, Phishing markieren, Links und Anhänge gesperrt.

### Modified Capabilities
- `terminal`: Krypto-Befehle, Freischaltung je Beat, maskierte Schlüssel, gesperrte Knack-Werkzeuge, gehärtete Eingaben.
- `fake-desktop`: viertes NEON-Mitglied im Chat, Desktop-Symbol des Kryptolabors, Ordner, die erst mit der Story erscheinen.
- `handbook`: Einträge zu Mission 4, Nachschlagen im Phishing-Rätsel.
- `encyclopedia`: Artikel zu Hashes, Erweiterungen zu Verschlüsselung und Phishing, nur reservierte Namen in Beispielen.
- `hint-system`: Hinweisstufen für Krypto- und Postfach-Rätsel.
- `attention-highlight`: genau ein leuchtendes Ziel je Tipp.
- `progression`: Aufstieg zu Neon nach Mission 4, Meilenstein von Neon, Abschluss des MVP ohne Druck.
- `mission-select`: Startprofil und Lösungsfreiheit für Mission 4.
- `save-system`: Krypto-Zustand speichern, Weiterspielen vom Ende von Mission 3.

## Abhängigkeiten

Keine offenen Changes. Voraussetzung ist der Stand auf `main` mit Spielstand v8. Vor der Umsetzung müssen die Fragen F1–F5 in `docs/reviews/2026-12-12-plan-mission-4-fragen.md` beantwortet sein. Die Specs setzen jeweils die empfohlene Option um. Weicht eine Antwort ab, werden Texte und Namen angepasst, die Struktur bleibt gleich (siehe design.md, „Offene Fragen“).

## Impact

- `src/engine`: Zustand `crypto` und die Reducer-Aktionen `mailMark` und `cryptoRun`. `connect` auf den bereits verbundenen Rechner bleibt ohne Wirkung. Neue Werte: `Speaker` `kiwi`, `AppId` `kryptolabor`, `MissionId` `m4`. `SAVE_VERSION` 9 mit Migration und Ladeprüfung.
- `src/logic`: `crypto.ts` (rein: Caesar, Häufigkeit, Übungs-Prüfsumme, Entschlüsseln gegen Inhaltsdaten), Terminal-Handler für vier Befehle, Sichtbarkeit von Ordnern per Flag im Dateisystem, Maskierung des Schlüssels.
- `src/content/de`: `uebergabe.ts` (Dateien, Prüfsummen, Schlüssel), `postfach.ts` (Postfach der Kiste), Beats, Mail mit Erlaubnis-Block, Texte in drei Stilfassungen, Hinweise, Handbuch, Lexikon, Bericht, Rang, Missionsauswahl.
- `src/ui`: App Kryptolabor, zweites Postfach in der Mail-App, Hack-Effekt „ENTSCHLÜSSELT“, Abschluss-Overlay des MVP.
- Keine neuen Abhängigkeiten, keine Netzwerkzugriffe, CSP unverändert. `crypto.subtle` wird nicht verwendet.

# Lexikon: Pflege der Artikel und Links

Das Lexikon (Code und Capability: `encyclopedia`) liegt in `src/content/de/encyclopedia/`: ein Modul je Artikel, `index.ts` (Liste, Themenblöcke, Suche), `links.ts` (Whitelist) und `spoilers.ts` (Lösungs-Token). Externe Seiten ändern sich. Deshalb werden alle Links **einmal im Jahr** und **vor jedem Release mit neuen Artikeln** von Hand geprüft. Die Tests laufen ohne Netz und prüfen nur Form und Whitelist, nicht die Erreichbarkeit.

Der Inhaltstest `encyclopedia.test.ts` schreibt eine Warnung (`console.warn`, kein Fehlschlag), sobald ein `checkedAt` älter als 12 Monate ist.

## Checkliste je Link

1. **Aufrufen:** Seite in einem normalen Browserfenster öffnen. Lädt sie ohne Fehler (kein 404, keine Weiterleitung auf eine Startseite)?
2. **Passung:** Erklärt die Seite noch das Thema des Artikels? Widerspricht sie dem Artikel nicht (z. B. „Hacker“ nur als Kriminelle)?
3. **Zielgruppe:** Stimmt die Angabe `audience` („für Kinder“, „für Jugendliche“, „für Erwachsene“) noch?
4. **Sauber:** Keine Werbung, kein Shop, keine Anleitung zum Eindringen in fremde Systeme, keine Anmeldung nötig.
5. **Adresse:** `https`, Host auf der Whitelist (`ALLOWED_HOSTS`), keine Query-Parameter und kein Abschnitts-Anker, wenn es sich vermeiden lässt.
6. **Datum:** `checkedAt` im Artikelmodul auf das Prüfdatum setzen (ISO, `JJJJ-MM-TT`).

Fällt ein Link durch: Ersatz aus `openspec/changes/archive/2026-12-12-add-enzyklopaedie/inhalte/QUELLEN.md` (Abschnitt „Reserve“) oder eine andere Seite einer Whitelist-Domain wählen. Jeder Artikel braucht 2–4 Links, Kinderquellen (Klexikon, Internet-ABC) zuerst.

## Neue Quelle oder neuer Artikel

- Neue Domains nur nach Review in `ALLOWED_HOSTS` aufnehmen. Die CSP in `vite.config.ts` bleibt unverändert: Links sind reine Navigation in einem neuen Tab.
- Neue Artikel: Kurzfassung 80–150 Wörter, Sätze höchstens 20 Wörter, Gendern mit Doppelpunkt, keine Figuren oder Missionen des Spiels, keine Lösungen. Hacking-Themen nennen „Erlaubnis“ und „§ 202a“.
- Neue Missionen tragen ihre Lösungs-Token (Passwörter, Codes, Pfade, Prozessnamen, PIDs, Befehlsfolgen) in `spoilers.ts` ein.

## Begriffe und Verweise aus dem Spiel (add-lexikon-verweise)

- **Begriffe:** Ein Artikel kann im Feld `terms` kurze Begriffe tragen (`id` in kebab-case, `title`, `keywords`, `text`). Je Begriff 50–100 Wörter, Sätze höchstens 20 Wörter, gleiche Sprachregeln wie für Artikel. Kein Satz eines Begriffs steht zusätzlich in Kurzfassung oder Vertiefung desselben Artikels (verschieben statt doppeln). Keine Spoiler-Token, keine Lösungsadressen, keine Aufrufe echter Werkzeuge; Beispieladressen nur aus 192.0.2.0/24, 198.51.100.0/24, 203.0.113.0/24 oder mit .example/.test. Die Suche findet Begriffe über Titel und Stichwörter und springt direkt zum Begriff.
- **Markup im Spieltext:** `[[ziel|Linktext]]`, Ziel `artikel` oder `artikel#begriff`. Der Linktext ist genau das Wort, das sonst im Satz steht; neue Wörter für Verweise gibt es nicht (Lesebudgets). Erlaubt nur in Chat-Nachrichten aus `texts.ts` (nicht `choice.*`, `tip.*`, `task.*`), Mail-Texten, Handbuch `short`/`deep` und Nyx-Antworten in `ask.ts`. Verboten in `ui.ts`, Hinweisen, Pinnwand, Dateien, Terminal-Ausgaben, Bericht-Formular und im Postfach der Kiste (`postfach.ts`).
- **Dichte:** höchstens ein Verweis je Chat-Nachricht, höchstens drei je Mail und je Handbuch-Eintrag; je Mission und Kanal nur beim ersten Vorkommen des Wortes und je Ziel nur einmal.
- **Freischaltung:** `src/content/de/lexikon-verweise.ts`. `LEX_GATES` nennt für Begriffe den Handbuch-Eintrag, ab dem ein Verweis aktiv ist. Für ganze Artikel gilt `article.handbook[0]`, sonst der erste Handbuch-Eintrag, der auf den Artikel zeigt; ohne beides ist das Ziel sofort frei. Gesperrte Verweise erscheinen als reiner Text.
- **Terminal:** `COMMAND_TERMS` ordnet jedem Spielbefehl (samt Aliassen) ein Ziel für `lexikon <befehl>`, `man <befehl>` und die Zeile unter `help <befehl>` zu. Ein neuer Spielbefehl braucht hier einen Eintrag (Test).
- **Tests:** `src/logic/lexikon.test.ts` (Parser, Auflösung, Brücke), `src/content/lexikon-verweise.content.test.ts` (Felder, Dichte, erstes Vorkommen, Freischaltung in allen Durchspielen), Begriffs-Tests in `encyclopedia.test.ts`.

## „Hilfe für dich“ (Nummern und Zeiten)

Die Angebote stehen in `src/content/de/help.ts`. Sie werden **alle sechs Monate** und **vor jeder Veröffentlichung** an den Originalseiten geprüft, danach `HELP_CHECKED_ON` setzen und hier eintragen. Nächste Prüfung spätestens am 2027-06-22. „Anonym“ nur schreiben, wo es der Anbieter für genau diesen Weg sagt.

| Datum | Angebot | Quelle | Ergebnis |
|---|---|---|---|
| 2026-12-22 | Nummer gegen Kummer 116 111 | https://www.nummergegenkummer.de/kinder-und-jugendberatung/kinder-und-jugendtelefon/ | bestätigt: Mo bis Sa 14 bis 20 Uhr, kostenlos, anonym |
| 2026-12-22 | Chat und Mail dort | https://www.nummergegenkummer.de/kinder-und-jugendberatung/online-beratung/ | bestätigt: Chat Mo bis Sa 14 bis 20 Uhr, Mail jederzeit, Anmeldung ohne echten Namen |
| 2026-12-22 | krisenchat.de | https://krisenchat.de/ | bestätigt: rund um die Uhr, unter 25, kostenlos. Zur Anonymität steht dort keine lesbare Antwort |
| 2026-12-22 | juuuport.de/beratung | https://www.juuuport.de/beratung | bestätigt: Antwort innerhalb von zwei Tagen, kostenlos, „vertraulich“ |
| 2026-12-22 | Hilfe-Telefon Sexueller Missbrauch 0800 22 55 530 | https://www.hilfe-portal-missbrauch.de/hilfe-telefon | bestätigt: Mo, Mi, Fr 9 bis 14 Uhr, Di, Do 15 bis 20 Uhr, nicht an bundesweiten Feiertagen, am 24. und 31. Dezember. Laut Seite auch anonym |

## Prüfprotokoll

| Datum | Umfang | Ergebnis |
|---|---|---|
| 2026-12-12 | alle 36 URLs der 11 Artikel (Abruf, HTTP-Status) | alle erreichbar (200); Inhalte und Zielgruppen siehe `QUELLEN.md` |
| 2026-12-13 | geprüft: `de.wikipedia.org/wiki/Ping_(Datenübertragung)` (Kandidat für „IP-Adresse und DNS“) | **abgelehnt**: für 10-Jährige zu technisch, Weblinks führen zu Online-Ping-Diensten für echte Ziele; der Begriff „Ping“ deckt das Thema ab |
| 2026-12-22 | „Feeds und Empfehlungen“: `klexikon.zum.de/wiki/Soziale_Medien`, `de.wikipedia.org/wiki/Empfehlungsdienst` (Abruf und Inhalt) | beide erreichbar und passend; der Wikipedia-Artikel ist für Erwachsene gekennzeichnet, Klexikon nennt echte App-Namen |
| 2026-12-22 | Artikel „Cybermobbing“ und „Cybergrooming“: Klexikon Mobbing, klicksafe Cybermobbing und Cybergrooming, Internet-ABC Cybergrooming | alle erreichbar und passend. klicksafe richtet sich vor allem an Erwachsene. Klexikon erklärt Mobbing als „mehrere gegen einen“, das Spiel nennt auch einzelne Personen |
| 2026-12-22 | geprüft: `www.polizeifuerdich.de` (Kandidat für „Cybergrooming“) | **nicht aufgenommen**: rät zu Screenshots und hätte einen neuen Host gebraucht, dafür klicksafe |

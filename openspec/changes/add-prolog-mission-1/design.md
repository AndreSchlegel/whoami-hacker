# Design

## Context

Das Projekt hat noch keinen Code. Motivation und Umfang stehen in `proposal.md`, das verbindliche Verhalten in den Specs dieses Changes. Rahmenbedingungen aus `KONZEPT.md` und `openspec/config.yaml`: statische Seite (Vite + TypeScript + React), keine Datenübertragung, nur PC/Laptop mit Tastatur, Texte ausgelagert und i18n-fähig, eine Hauptstory mit Spielstil-Schalter. Dieses Dokument legt die **Spielgestaltung** (Core Loop, Mechaniken, Lernziele, Storyboard) und die **technische Architektur** des Prototyps fest.

## Goals / Non-Goals

**Goals:**
- Einen Core Loop und eine Mechanik-Grammatik festlegen, die spätere Missionen wiederverwenden.
- Ein Storyboard, das jede Handlung und jeden Hinweis des Prototyps beschreibt und sich direkt in Inhaltsdateien umsetzen lässt.
- Eine Architektur, in der neue Missionen überwiegend aus Inhalten bestehen statt aus neuem Code.

**Non-Goals:**
- Endgültige Grafik, Sound, Vorlesefunktion.
- Ein allgemeines Dialog- oder Story-Framework. Gebaut wird nur, was Prolog und Mission 1 brauchen.
- Automatisierte Ende-zu-Ende-Tests im Browser (kommen, wenn der Prototyp stabil ist).

## Decisions

### D1 Core Loop

Jede Mission folgt demselben Takt. Ziel: höchstens 60–90 Sekunden Lesen zwischen zwei eigenen Handlungen.

```
Auftrag (mit Erlaubnis) → Erkunden → Hinweise sammeln → Kombinieren & Ausprobieren
   → sichtbares Feedback (Hack-Moment) → Einordnung (≤ 3 Sätze) → Belohnung
     (neues Tool / Handbuch-Eintrag / Rang) → Melden & Transfer ins eigene Leben
```

Erwogen wurde ein freier Sandbox-Ansatz (alles offen, Spieler:in sucht sich Ziele). Verworfen, weil Kinder ohne Vorwissen Orientierung brauchen und das Hilfesystem einen klaren nächsten Schritt kennen muss.

### D2 Kernmechaniken (Rätselgrammatik)

| # | Mechanik | Erstes Auftreten |
|---|---|---|
| K1 | Hinweise sammeln (markieren → Pinnwand) | Mission 1 |
| K2 | Kombinieren & Ausprobieren (Baukasten → Login/Eingabe) | Mission 1 |
| K3 | Befehl ausführen (Terminal) | Mission 1 (Ende), ab Mission 2 zentral |
| K4 | Daten durchsuchen und filtern (Dateien, Logs, Feeds) | Mission 2 |
| K5 | Muster entschlüsseln (Codes, Chiffren, Drop-Raten) | Mission 4 |
| K6 | System-Diagramm bedienen (Netzwerkkarte) | Mission 3 |
| K7 | Entscheiden (Dialogwahl mit Folgen, Kodex) | Prolog |

Regel: Jede Mission nutzt 2–3 Mechaniken und führt höchstens eine neu ein. Der Prototyp führt K7, K1 und K2 ein und zeigt K3 als Ausblick.

### D3 Lernziele

**Prolog:** Nach dem Prolog kann ich …
- erklären, dass Webseiten Inhalte enthalten können, die man nicht sofort sieht,
- prüfen, ob ein Online-Kontakt echt ist (unabhängige Quelle vergleichen),
- drei Warnzeichen von Fake-Kontakten nennen (falsche Identität, Frage nach privaten Daten, Zeitdruck),
- einen Fenster-Desktop grundlegend bedienen (öffnen, wechseln, schließen).

**Mission 1:** Nach der Mission kann ich …
- erklären, warum Passwörter aus persönlichen Infos (Haustier, Jahreszahl) leicht zu erraten sind,
- benennen, welche öffentlich sichtbaren Profilinfos Angreifer:innen nutzen (OSINT),
- eine Passphrase aus zufälligen Wörtern bilden und begründen, warum sie stärker ist,
- erklären, warum Hacken nur mit Erlaubnis geht und Funde gemeldet werden.

**Transfer:** … und habe für mich überlegt, ob eines meiner Passwörter oder Profile zu viel verrät.

### D4 Storyboard

Zeitangaben sind Richtwerte im Stil admin. Hinweise H1/H2/H3 entsprechen den drei Stufen aus `hint-system`.

#### Prolog „Die Nachricht“ (~8 Min.)

| Beat | Was passiert | Handlung der Spieler:in | Hinweise |
|---|---|---|---|
| P0 Start | Startbildschirm im Neon-Look, Link „Für Erwachsene“ (Platzhalterseite) | „Neues Spiel“ | – |
| P1 Einstellungen | Stilwahl mit neutralen Beschreibungen: user „Kurze Texte, viele Tipps, Befehle zum Anklicken“, admin „Ausgewogen“, root „Mehr Hintergrund, Hilfe nur auf Wunsch, alles selbst tippen“. Danach Schriftgröße und Effekte | Stil wählen | – |
| P2 Smartphone | Benachrichtigung von einer Freundin, Ayla: „Hast du das gesehen?? NEON sucht Rätselfans 👀“ mit Link | Benachrichtigung öffnen, Link antippen | – |
| P3 NEON-Seite | Öffentliche Seite: „Wir sind NEON – Jugendliche, die Technik verstehen und anderen helfen, sicher im Netz zu sein. Offenes Rätsel: Auf dieser Seite ist ein Wort versteckt.“ Das Wort `whoami` steht in Hintergrundfarbe zwischen zwei Absätzen | Text markieren (Strg+A oder mit der Maus ziehen), Wort eintippen | H1 „Manches auf Webseiten sieht man erst, wenn man genauer hinschaut.“ H2 „Versuch mal, den ganzen Text zu markieren – Strg+A.“ H3 Lösung + Erklärung „Text in Hintergrundfarbe“ |
| P4 Gelöst | „Gelöst! Du kannst Kontakt mit NEON aufnehmen.“ Hackername mit Hinweis „Kein echter Name!“ und Knopf „Vorschlag“ | Name wählen, „Kontakt aufnehmen“ | – |
| P5 Nyx | NEON-App auf dem Smartphone. Nyx: „Hey {name}! Ich bin Nyx, bei NEON. Bevor wir reden: Woher weißt du, dass ich echt bin? Trau Fremden im Netz nicht blind – auch mir nicht. Auf unserer Teamseite steht mein Prüfcode. Vergleich ihn mit dem in meinem Profil.“ | Profil öffnen (Code `NX-7-LUX`), Teamseite im Browser öffnen, vergleichen, „Stimmt überein“ wählen | H1 „Wo könnte NEON öffentlich zeigen, wer dazugehört?“ H2 „Die NEON-Seite hat einen Bereich ‚Team‘.“ H3 Lösung |
| P6 Fake | Während P5 schreibt „Nyx_offiziell“: „Ich bin der ECHTE Nyx. Der andere ist fake. Schnell, schick mir deinen echten Namen und deine Schule, sonst fliegst du raus!“ Profilcode `NX-7-LUK` | Blockieren und melden oder antworten (K7) | Bei „antworten“ greift Nyx ein, nichts wird gesendet |
| P7 Echtes Leben | Kasten „Im echten Leben“ (außerhalb der Story-Optik): „Wenn dich Unbekannte anschreiben: Schick keine privaten Daten oder Fotos. Sprich mit einer erwachsenen Person, der du vertraust.“ | Schließen | – |
| P8 Kodex | Nyx stellt den Kodex vor: 1. Wir hacken nur mit Erlaubnis. 2. Wir schützen die Daten anderer und schaden niemandem. 3. Wir melden, was wir finden – an die, die es beheben können. 4. Wir teilen Wissen, keine Beute. 5. Wir haben keine Geheimnisse vor den Menschen, die auf uns aufpassen. | „Ich nehme den Kodex an“ | – |
| P9 Aufnahme | Rang **Signal**. Nyx: „Für echte Hacker-Arbeit brauchst du mehr als ein Handy. Hier ist dein Laptop.“ Übergang Smartphone → Desktop | Weiter | – |

#### Mission 1 „Der Test“ (~15 Min.)

| Beat | Was passiert | Handlung | Hinweise |
|---|---|---|---|
| M1 Desktop | Desktop mit Mail und Handbuch (Kodex). Einblendung: „Doppelklick oder Enter öffnet eine App.“ | Mail öffnen | – |
| M2 Auftrag | Mail von Nyx, Betreff „Dein Aufnahmetest“, mit Erlaubnis-Block: „Ich, Nyx, erlaube dir, das Testkonto ‚Mika Sonnberg‘ auf dem NEON-Übungsserver zu testen. Mika ist erfunden – ich habe das Konto für diesen Test angelegt. Ziel: herausfinden, ob Mikas Passwort sicher ist.“ | „Auftrag annehmen“ → Browser und Chat werden frei | – |
| M3 Profil | Browser (Rätsel „profile“ mit H1–H3, damit auch hier der Hilfe-Knopf da ist): „Fotobox (Übungsserver)“, Profil von Mika, 15. Bio: „⚽ FC Neonstadt · 🐶 Hundepapa · Lichtenberg-Schule“. Posts: (a) Foto Hund „Mein Krümel pennt schon wieder 😴“, (b) „Heute vor 10 Jahren ist Krümel bei uns eingezogen 🎉“ datiert 14.03.2024, (c) „Pizza-Freitag 🍕“, (d) „Mein 15. Geburtstag 🎂“ datiert 02.09.2024 | Hinweise anklicken (K1) | – |
| M4 Pinnwand | Beim ersten Hinweis schaltet Nyx die Pinnwand frei: „Alles, was dir auffällt, kommt hierhin. Viele Leute bauen Passwörter aus Dingen, die sie mögen.“ | Weitere Hinweise sammeln. Sammelbar sind: Krümel, „vor 10 Jahren“ (14.03.2024), FC Neonstadt, Lichtenberg-Schule, Pizza, 15. Geburtstag (02.09.2024) | – |
| M5 Login | Login-Seite der Fotobox mit Feld für Mikas Passwort. Kandidaten im Baukasten bauen (K2) oder direkt tippen | Ausprobieren | H1 „Was mag Mika am meisten? Und viele hängen eine Jahreszahl an.“ H2 „Der Hund heißt Krümel. Wann ist er eingezogen? Rechne vom Datum des Posts zurück.“ H3 „`Krümel2014` – der Post von 2024 sagt ‚vor 10 Jahren‘.“ |
| M6 Rückmeldungen | Regeln (Auszug): nur Name → „Nur der Name reicht nicht. Viele hängen noch Zahlen an.“ · Krümel + 2024 → „Fast gedacht! Das Datum ist vom Post – wann ist Krümel *eingezogen*?“ · Groß-/Kleinschreibung oder „ue“ → „Fast! Passwörter achten auf jeden Buchstaben.“ · Ablenker → „Nope. Aber gut, dass du es ausprobiert hast.“ | – | proaktiv nach `hint-system` |
| M7 Hack-Moment | Login gelingt: Neon-Glitch (abschaltbar), „ZUGANG ERHALTEN“. Nyx: „Krass – unter 5 Minuten. Mika hat Dinge aus dem eigenen Profil benutzt. Jeder, der das Profil sieht, kann raten.“ Handbuch: „Passwörter“, „OSINT“ | Weiter | – |
| M8 Werkstatt | Passwort-Werkstatt: `1234`, `Krümel2014`, `K!r5#m` (kurz, aber zufällig) und eine Passphrase nach Stärke sortieren, dann vier Wortkarten aus einem gezogenen Satz zu einer Passphrase legen. Anzeige der Ratezeit im Vergleich. Warnhinweis: „Gib nie dein echtes Passwort in Spiele oder Webseiten zum ‚Testen‘ ein.“ | Sortieren, Passphrase legen | H-Stufen zur Sortierung |
| M9 root-Challenge (optional) | „Wie viele Versuche?“ PIN mit 4 Ziffern (10⁴), `Krümel2014` als Name + Jahr aus einer Liste (Annahme: 10.000 Namen × 100 Jahre = 10⁶), Passphrase aus 4 Wörtern einer Liste mit 2.000 Wörtern (2000⁴ ≈ 1,6 × 10¹³). Größenordnungen zuordnen | Zuordnen | H-Stufen |
| M10 Melden | Bericht an Nyx: Funde ankreuzen (schwaches Passwort ✓, Haustier und Jahr öffentlich ✓, Pizza-Vorliebe ✗) und den Empfänger wählen: „Bericht an Nyx, damit Mika informiert wird“ oder „Screenshot in die Klassengruppe“ (K7) | Wählen | Bei Gruppe: Nyx erklärt den Kodex im Chat-Ton, neue Wahl; zählt nicht als Fehlversuch, die Wahl bleibt gespeichert (E5) |
| M11 Check für dich | Optional: drei Fragen nur für dich („Steckt in einem deiner Passwörter ein Name oder Geburtsjahr?“ …), nichts wird gespeichert, danach ein Tipp | Ausfüllen oder überspringen | – |
| M12 whoami | Terminal wird frei. Nyx: „Letzter Schritt. Tipp `whoami`.“ (im Stil user als anklickbarer Vorschlag) → Ausgabe `{name}` + „Willkommen bei NEON.“ | Tippen | H1 „Klick ins Terminal und tipp genau: whoami“ |
| M13 Abschluss | Aufstieg zu **Spark** (neu: Terminal, Pinnwand bleibt). Export-Code mit Hinweis. Nyx: „Gönn dir eine Pause. Mission 2 wartet, wann du willst.“ | Code kopieren (optional) | – |

Texte gibt es je Spielstil in Kurz- (user), Standard- (admin) und Langfassung (root). Fehlt eine Fassung, wird die Standardfassung benutzt, damit nicht jeder Text dreifach geschrieben werden muss.

### D5 Architektur

- **Zustand:** ein zentraler Spielzustand (`useReducer` + Context): aktueller Story-Schritt, Einstellungen, Hackername, Rang, freigeschaltete Apps, Befehle und Handbuch-Einträge, gesammelte Hinweise, Versuchsprotokoll und Entscheidungen. Alles ist serialisierbar. *Alternative:* Zustand-Bibliothek wie Zustand oder Redux. Verworfen, weil der Umfang klein ist und es keine Abhängigkeit braucht.
- **Story als Daten:** Prolog und Mission sind lineare Folgen von Beats mit Bedingungen (`waitFor`: Ereignis wie `clue.collected`, `login.success`, `choice.made`), Effekten (App freischalten, Nachricht senden, Rang setzen) und Texten je Stil. Eine kleine Engine reagiert auf Spielereignisse und schaltet weiter. *Alternative:* ink/Yarn Spinner. Verworfen, weil die Interaktionen überwiegend außerhalb von Dialogen liegen (Desktop, Login, Pinnwand).
- **Inhalte:** typisierte TypeScript-Module unter `src/content/de/`, getrennt von der Logik. Texte werden über Schlüssel angesprochen, damit eine spätere Übersetzung nur neue Inhaltsdateien braucht. *Alternative:* JSON. Verworfen, weil TypeScript Tippfehler in Schlüsseln und Beat-Verweisen schon beim Bauen findet.
- **Rätsel-Logik:** reine Funktionen ohne UI: Passwort-Bewertung mit Feedback-Regeln, Levenshtein-Vorschläge im Terminal, Zeitpunkte der Hinweise, Ratezeit-Berechnung. Sie sind einzeln mit Vitest testbar.
- **Fenster-Manager:** eigene Komponenten (Fenster mit z-Index, Fokus, Verschieben per Maus, Tastaturkürzel), keine Bibliothek.
- **Speichern:** Der Spielstand wird mit Versionsnummer als JSON in `localStorage` abgelegt. Der Export-Code ist Base64url des JSON plus Prüfsumme (CRC32), um Tippfehler und Manipulation zu erkennen, nicht als Sicherheitsmerkmal. Die Versionsnummer erlaubt spätere Migrationen.
- **Darstellung:** CSS-Variablen für das Neon-Theme mit geprüftem AA-Kontrast und Systemschriften (keine Webfonts, keine CDNs). `prefers-reduced-motion` setzt den Standard für Effekte. Schriftgröße über die rem-Basis.
- **Tests:** Vitest und React Testing Library für Logik und zentrale Komponenten. Dass das Spiel keine Netzwerkanfragen stellt, wird vor dem Playtest manuell in den DevTools geprüft.

## Risks / Trade-offs

- [Prolog-Rätsel mit Strg+A ist für manche zu versteckt] → Hinweisstufen greifen schnell, und im Stil user ist der Hinweis auf Markieren schon in der Aufgabenstellung angedeutet.
- [Jahresrechnung „vor 10 Jahren“ überfordert 10-Jährige] → H2 nennt die Rechnung ausdrücklich. Im Playtest beobachten, ggf. Datum direkt nennen.
- [Fake-Szene wirkt belehrend] → kurz halten (≤ 4 Nachrichten), Nyx reagiert locker und lobt, keine Strafe.
- [Textmenge trotz Stilen zu hoch] → Faustregel 60–90 Sekunden Lesen zwischen Handlungen. Im Playtest Lesezeiten beobachten.
- [Mika als Teenager-Profil könnte echten Kindern ähneln] → klar als erfunden und als Übungsserver gekennzeichnet, kein Foto echter Personen, nur Illustrationen.
- [Eigene Story-Engine wächst unkontrolliert] → bewusst nur lineare Beats mit Bedingungen. Verzweigungen verändern nur Reaktionen, nicht den Pfad.
- [Ratezeiten sind Vereinfachungen] → im Handbuch als Größenordnungen unter einer genannten Annahme kennzeichnen.

## Migration Plan

Entfällt: Es gibt noch keine bestehende Version. Gespielt wird der Prototyp lokal (`npm run dev`) oder als statischer Build in begleiteten Playtests.

## Open Questions

- Wer sind die ersten Playtester:innen (je 2–3 Kinder um 10 und um 15), und wer beobachtet? Das beeinflusst nicht den Bau, nur den Testtermin.
- Text der Seite „Für Erwachsene“. Im Prototyp ist das ein Platzhalter, der Inhalt folgt mit einem eigenen Change.

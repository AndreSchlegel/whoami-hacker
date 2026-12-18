# Proposal: Themen-Einführungen durch Nyx und Erklär-Animationen im Handbuch

## Why

Beim Selbsttest kam die Frage: „Wie kommt man ohne `help ls` auf `ls -a`?“ Heute gibt es darauf nur zwei Antworten: die erste Hinweisstufe von `HINTS.hidden` („Probier help ls“) oder eigenes Ausprobieren. Dass es `help <befehl>`, `man <befehl>` bzw. `lexikon <begriff>`, die Tab-Vervollständigung und den Befehlsverlauf gibt, erklärt Nyx nirgends. Die ganze Einführung ins Terminal (`nyx.terminal` in Beat `m12-whoami`) lautet: „Öffne es und tipp: whoami“. Ebenso knapp starten die übrigen neuen Themen: Dateien und Ordner (Mission 2), Netzwerk (Mission 3) und Verschlüsselung (Mission 4) beginnen mit einer Vorstellung der neuen NEON-Figur, nicht mit einem Satz, worum es geht. Im Handbuch fehlt außerdem ein Eintrag „Terminal“, obwohl es das wichtigste Werkzeug des Spiels ist.

Dazu kommt der Wunsch nach kurzen, animierten Erklär-„Videos“ im Handbuch: Für viele 10-Jährige ist ein tippendes Terminal oder ein aufklappender Ordnerbaum leichter zu verstehen als ein Absatz Text.

## What Changes

**Schritt 1: Einführungen und Handbuch-Eintrag „Terminal“**
- **Einführungskarte „Kurz erklärt“:** Beim ersten Kontakt mit einem Thema erscheint im NEON-Chat unter Nyx' Nachricht eine kleine Karte mit 3–4 Schritten zu je ein bis zwei Sätzen, durchblätterbar mit „Weiter“ und „Zurück“. Vier Themen: Terminal (`m12-whoami`), Dateien und Ordner (`m2-auftrag`), Netzwerk (`m3-auftrag`), Verschlüsselung (`m4-auftrag`). Die Karte blockiert nichts, setzt keinen Fokus und ändert kein `until` eines Beats.
- **Führung nach Spielstil:** user bekommt die Karte aufgeklappt mit anklickbaren Befehlen, admin zugeklappt mit Knopf „Kurz erklärt“, root zugeklappt, dafür mit je einem Satz „Warum“ mehr (wie bei den übrigen Texten).
- **Terminal-Einführung:** Befehl tippen und Enter, `help` und `help <befehl>`, `man`/`lexikon`, Tab-Vervollständigung und Pfeil hoch, Tippfehler machen nichts kaputt. Die Einführung zu Dateien und Ordnern ergänzt die Optionen mit Minus („Welche Optionen ein Befehl kennt, verrät `help <befehl>`“), **ohne `-a` zu nennen**. `ls -a` bleibt das Aha im Versteck-Rätsel.
- **Nyx' Satz `nyx.terminal`** wird neu gefasst (kein Textblock, Lesebudget Mission 1 bleibt ≤ 900 Wörter).
- **Befehlsliste:** Unter der Ausgabe von `help` steht eine Fußzeile „Mehr zu einem Befehl: help <befehl> · Tab ergänzt Namen“.
- **Handbuch-Eintrag „Terminal“**, freigeschaltet in `m12-whoami` und in den Startprofilen von Mission 2 bis 4.

**Schritt 2: Player und erstes Video „Terminal“**
- **Erklär-Player** im Handbuch-Eintrag: Abspielen/Pause, Szene zurück/vor, Wiederholen, Anzeige „Szene 2 von 7“. Startet nie von selbst, hält am Ende an, schlägt kein nächstes Video vor.
- **Datengetrieben:** ein Video besteht aus Szenen mit Untertitel, Dauer und einer Bildbeschreibung (Art plus Daten). Gezeichnet wird nur mit SVG und CSS im eigenen Bündel, ohne Bibliothek, ohne Canvas, ohne externe Datei, mit unveränderter CSP.
- **Barrierefrei:** Untertitel stehen immer als Text unter dem Bild und beschreiben alles Wichtige. Pause ist jederzeit möglich (WCAG 2.2.2). Bei `prefers-reduced-motion` oder „Effekte aus“ zeigt der Player eine Bildfolge mit „Weiter“ statt Bewegung. Alles ist per Tastatur bedienbar, der gesamte Text ist auch als Abschrift lesbar.
- **Erstes Video „Terminal“** (etwa 60 s), nur mit Befehlen aus Mission 1.

**Schritt 3 ff.: weitere Videos, je eine eigene Aufgabe**
- „Dateien und Ordner“ (Ordnerbaum klappt auf), „Netzwerk“ (Pakete wandern über den Router), „Verschlüsselung“ (Caesar-Scheibe dreht sich). Jedes mit eigenen Beispieldaten, ohne Lösungen der Missionen.
- Die letzte Karte einer Einführung darf auf das Video im Handbuch verweisen. Pflicht im Spielablauf ist kein Video.

Nicht Teil des Changes: Ton (die CSP sperrt `media-src`, siehe design.md Offene Fragen), Videos zu Prolog-Themen, Videos im Lexikon, ein Zähler „gesehen“.

## Capabilities

### New Capabilities
- `topic-intros`: Einführungskarten beim ersten Kontakt mit einem Thema. Auslöser, Inhalt je Thema, Führung je Spielstil, keine Spoiler, Lesebudgets, Direkteinstieg, Bedienung per Tastatur.
- `explainer-videos`: Erklär-Animationen im Handbuch. Datenmodell aus Szenen, Player-Bedienung, Untertitel und Abschrift, Pause, Bildfolge bei reduzierter Bewegung, Fotosensibilität, nur eigene Mittel, keine Suchtmechanik, Inhalte der vier Videos.

### Modified Capabilities
- `handbook`: neuer Eintrag „Terminal“ mit Freischaltung, Video-Knopf in Einträgen mit Video.
- `terminal`: Fußzeile unter der Befehlsliste von `help`, Begrüßungszeile nennt `help <befehl>`.

## Impact

- **Inhalte:** neu `src/content/de/intros.ts` und `src/content/de/videos.ts`, geändert `texts.ts` (`nyx.terminal`, Kartentitel `intro.*`), `handbook.ts` (Eintrag `terminal`, Feld `video`), `ui.ts` (Player- und Kartentexte, `term.help.footer`, `term.welcome`), `story.ts` (je eine Nachricht `intro.*` in vier Beats), `missions.ts` (Startprofile).
- **Engine und Spielstand:** keine Änderung. Die Karte hängt an einer gewöhnlichen Chat-Nachricht mit eigenem Textschlüssel `intro.<thema>` und wird über diesen Schlüssel gefunden (design.md D3). Kein neuer Effekt, kein neues Speicherfeld, Spielstand bleibt v11.
- **UI:** neu `src/ui/IntroCard.tsx`, `src/ui/explainer/Player.tsx` und je Bildart eine Szene (`TerminalScene`, `TreeScene`, `PacketScene`, `WheelScene`), geändert `Chat.tsx`, `Handbook.tsx`, `styles.css`.
- **Tests:** Lesebudgets M1–M4, Zählung „x von 18 entdeckt“ (`ui.test.tsx`, `encyclopedia.test.tsx`), Startprofile, neue Tests für Karten, Player (Fake-Timer), Spoiler-Schutz und CSP.
- **Abhängigkeiten:** keine neuen. **CSP:** unverändert.
- **Aufwand grob:** Schritt 1 etwa 1–1,5 Tage, Schritt 2 etwa 1,5–2 Tage, jedes weitere Video etwa 0,5–1 Tag, dazu Reviews (Didaktik, Lektorat, UX/Barrierefreiheit, Security).

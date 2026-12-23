# Gremium: Spielspaß (Game Design)

**Gespielt (1280×800, Stil admin):** Prolog bis zur Namenswahl; Mission 2 ab `m2-versteckt` bis zum Hack (`kill 3170`); Mission 3 Geräte und Karte; Mission 4 Caesar-Rad und Abschluss; Mission 5 vom Auftrag bis Runde 2 der Schleife. **Nur im Code gelesen:** Mission 1, Berichte, Mission 6, der Ablauf von Mission 8. Mission 7 nicht geprüft. Wirkung auf Kinder ist Einschätzung, kein Kind hat gespielt.

**Kurzbild:** Die Rätsel sind gut. Zäh ist das Drumherum: Eigenes Ausprobieren wird abgewiesen, die besten Momente bleiben ein Textband im Fenster, und nach dem höchsten Rang ist der Laptop leer.

---

## 1. Übungskiste: Auf dem eigenen Laptop gibt es endlich etwas zu tun

**Problem:** Mit Rang Neon und allen Werkzeugen habe ich auf dem eigenen Laptop `ls`, `ps`, `scan 10.0.0.1` und `caesar alle test` getippt. Viermal dieselbe Antwort: „Du bist auf deinem Laptop. Ohne Auftrag gibt es hier nichts zu tun.“ Derselbe Satz steht in Dateien, Netzwerkkarte und Kryptolabor (`ui/common.ts:391`, `LoginNeeded.tsx:15`). Wer am meisten kann, darf am wenigsten. Am Ende steht nur „Neu spielen: Mission wählen“ (`ui/common.ts:60`), und das ersetzt den Spielstand (`ui/common.ts:56`).

**Lösung:** Ein Ordner `~/uebungskiste` auf dem eigenen Laptop, gefüllt von den NEON-Leuten. Nach jeder Mission liegen dort neue, freiwillige Knobeleien, passend zu den gerade gelernten Befehlen:
- nach M2 (Raptor): `keks.log`, rund 60 Zeilen Küchenprotokoll. Wer nahm den letzten Keks? Lösbar mit `grep`. Dazu eine versteckte Datei mit einer Pointe.
- nach M3 (Pixel): kleines Übungsnetz mit 6 erfundenen Geräten. Eines meldet sich unter falschem Namen, zu finden mit `scan` und `nslookup`.
- nach M4 (Kiwi): drei Caesar-Zettel, jeder nennt den nächsten; drei fast gleiche Dateien, nur eine hat die richtige Prüfsumme.
- nach M6: ein Fall ohne Schrittvorgabe, der `grep`, Netz und Prüfsumme verbindet („Der Snackautomat bestellt sich selbst Snacks“).

Bau in Stufen. **Stufe 1:** `OWN_FILES` (`ownFiles.ts`) um Ordner, versteckte Dateien und Geheimtexte erweitern; `ls -a`, `cd`, `cat`, `grep`, `caesar`, `haeufigkeit`, `pruefsumme` und die Apps „Dateien“ und „Kryptolabor“ lesen lassen. **Stufe 2:** Übungsnetz und freier Fall. Gelöst zeigt eine Knobelei ihre Pointe, mehr nicht. Kein Zähler, kein „3 von 6“, kein „Neu“-Schild, keine Fehlversuche. `term.login.noTask` heißt danach: „Kein Auftrag gerade. In der Übungskiste liegt etwas zum Knobeln.“

**Nutzen:** Neugier bekommt ein Zuhause, Gelerntes wird ohne Anleitung angewendet, Ältere bekommen die fehlenden offenen Aufgaben. Entspricht I17, zurückgestellt „nach den neuen Missionen“; die sind jetzt gebaut.
**Aufwand:** Stufe 1 M, Stufe 2 L. **Risiko:** Texte zählen nicht zum Pflichtweg, der Budget-Test muss sie ausnehmen. In Mission 7 und 8 bleibt die Kiste zu. Eigener Laptop und fremdes Gerät müssen klar getrennt bleiben.

## 2. Das Terminal antwortet, wenn man Quatsch macht

**Problem:** Kinder tippen als Erstes Unsinn. Ich habe in Mission 2 `hallo`, `hack` und `matrix` getippt: dreimal „Diesen Befehl kenne ich nicht“, danach erschien „Hängst du fest? Willst du einen Tipp?“. Ursache: Jeder unbekannte Befehl zählt als Fehlversuch (`terminal.ts`, `check()`, `failed: true`), im Stil admin reichen drei, im Stil user zwei (`hints.ts`). Nach fünf schlägt das Spiel sogar einen leichteren Stil vor. Ausprobieren gilt als Scheitern. Auch `witz` und `nyx` laufen ins Leere.

**Lösung:** Eine Liste `EASTER` mit etwa 15 Wörtern und je einer kurzen Antwort, kein Fehlversuch, nicht in `help`, kein Sammelzähler. Beispiele:
- `hallo` → „Hallo {name}. Ich bin ein Terminal. Mehr Small Talk kann ich nicht.“
- `hack` → „So geht das nur im Film. In echt: erst lesen, dann tippen.“
- `matrix` → drei Zeilen Zufallszeichen, dann „Sieht toll aus. Bedeutet nichts.“
- `witz` → wechselnd, z. B. „Es gibt 10 Sorten Menschen: die, die Binär verstehen, und die anderen.“
- `keks`, `kaffee`, `42`, `bitte`, `nyx`, `raptor` ähnlich; `katze` zeigt eine kleine ASCII-Katze.
- `sudo` behält die Sperre, bekommt aber einen freundlichen zweiten Satz.

Nur der Schlüssel der Antwort kommt in den Verlauf (Eintrag in `LINE_PARAMS`). `soundsLikeCrisis` läuft weiterhin **vor** dieser Liste. Ein unbekanntes Wort ohne Ähnlichkeit zu einem Befehl zählt nicht mehr als Fehlversuch, echte Tippfehler (`unknown.suggest`) schon.

**Nutzen:** Der erste Lacher kommt vom eigenen Einfall. Das Terminal wirkt lebendig statt streng.
**Aufwand:** S. **Risiko:** Kein Wort darf einen Hilferuf überdecken (bestehende Notlagen-Tests mitlaufen lassen). In Mission 7 und 8 abschalten.

## 3. Hack-Momente verändern die Welt, nicht nur eine Zeile

**Problem:** Nach `kill 3170` steht „PROZESS GESTOPPT“ im Terminal. Das Beste sieht man bei 1280×800 nicht: CPU-Anzeige und „Gratis-Skins“-Fenster liegen hinter dem Terminal. Sie verschwinden unbemerkt, die Taskleiste sagt schon „Schreib den Bericht“. Im Prolog folgt auf das gelöste Rätsel sofort ein Formular mit Namensfeld, 9 Avataren und 6 Farben.

**Lösung:** Ein gemeinsamer Baustein `HackScene`: 2 bis 3 Sekunden, im Fenster des Geräts, überspringbar, ohne neuen Pflichttext.
- **M2:** Popups fallen nacheinander zusammen, die Last läuft sichtbar von 91 auf 8 %, das Lüfterrad (SVG) wird langsamer. Im neuen Fernwartungs-Fenster muss die Systemanzeige dafür **immer sichtbar** neben dem Terminal stehen.
- **M3 (DNS repariert):** In der Karte läuft ein Lichtpunkt vom kiste-pc über den Router zum Namensserver und zurück, danach leuchten die Linien.
- **M4 (Backup entschlüsselt):** Ein Schloss-SVG öffnet sich.
- **Prolog:** Das versteckte Wort `whoami` leuchtet eine Sekunde auf der Seite auf, erst dann kommt die Namenswahl.

Ohne Effekte oder bei `prefers-reduced-motion` gleich der Endzustand; Screenreader bekommen einen Satz.

**Nutzen:** „Das war ich!“ statt „Da steht, dass es geklappt hat“.
**Aufwand:** M. **Risiko:** Kein Blitzen (höchstens drei Pulse, wie entschieden). Der nächste Story-Schritt darf die Szene nicht überdecken.

## 4. Geheimschrift live knacken

**Problem:** Im Kryptolabor sieht man vor dem Drehen den Geheimtext gar nicht, nur das Rad und „A wird zu A“. Die Live-Vorschau gibt es nur im Stil user (`Kryptolabor.tsx`, `{user && cipher && …}`). In admin und root dreht man blind, klickt „Anwenden“, und der fertige Text ist schlagartig da. Der schönste Aha-Moment der Mission findet nicht statt. Unter dem Rad ist der halbe Fensterplatz leer.

**Lösung:** Unter dem Rad stehen zwei Zeilen übereinander: oben die erste Zeile des Geheimtexts, darunter dieselbe Zeile mit der aktuellen Verschiebung, Buchstabe für Buchstabe ausgerichtet. Beim Drehen kippen die Buchstaben mit; bei 7 wird aus Kauderwelsch plötzlich „HALLO“. Für alle Stile. Der Rest erscheint nach „Anwenden“ von links nach rechts (unter 1,5 s). Das Rad lässt sich auch ziehen; Knöpfe und Pfeiltasten bleiben. „Alle durchprobieren“ rückt nach unten und erscheint nach drei eigenen Versuchen (S16). root darf die Vorschau aus lassen, sieht aber den Geheimtext.

**Nutzen:** Man *fühlt* den Schlüssel einrasten, statt ein Ergebnis abzurufen.
**Aufwand:** S. **Risiko:** Der Text ist fürs Lesebudget unkritisch, wenn die Vorschau wie bisher nicht zählt; prüfen, denn Mission 4 liegt bei 899 von 900 Wörtern. In admin wird das Rätsel leichter, das Häufigkeits-Werkzeug braucht einen klaren Anlass (z. B. Text ohne „HALLO“ in der Übungskiste).

## 5. Das Feed-Labor soll wie ein Feed aussehen

**Problem:** Eine Mission über Kurzvideos zeigt kein einziges Bild. „Protokoll“ ist eine kleine Tabelle mit sechs Knöpfen, darunter ist mehr als das halbe Fenster leer; die Antwort liest man in der ersten Zeile ab. „Nachbau“ zeigt zwei Listen mit je 10 Textkarten. Das Ergebnis liegt meist unter dem sichtbaren Rand, die Reihenfolge springt ohne Bewegung (`styles.css:729` ff.). Ist Swyps Regel geknackt, der Hack der Mission, erscheint nur eine fette Zeile.

**Lösung:**
- Je Beitrag ein kleines Vorschaubild (10 einfache SVGs, z. B. Kater mit Socke, Rampe, Mond neben Jupiter), Länge als Marke im Bild. „Sehr reißerisch“ zeigt das Bild selbst: grell, Zacken, Pfeil. Die Textmarke bleibt als Alternative.
- Protokoll als waagerechte Balken (Hinschauen) mit Herzen (Likes). Der lange Balken **ohne** Herz fällt auf. Die Tabelle bleibt für Screenreader.
- Im Nachbau kompakte Karten (Bild und Titel in einer Zeile), damit die vier wichtigen Plätze ohne Scrollen neben den Reglern stehen. „Karte 1 von 10“ wird zur Platznummer. Beim Berechnen gleiten Karten an ihren neuen Platz.
- Treffer: „REGEL GEKNACKT“ im gleichen Stil wie die anderen Hack-Momente.
- Drei Runden: Farbkacheln, die sichtbar eintöniger werden.

**Nutzen:** Man sieht, wie der Feed enger wird, statt es zu lesen. Weniger Text.
**Aufwand:** M. **Risiko:** Der Feed darf nicht selbst fesseln: kein Autoplay, sichtbares Ende bleibt.

## 6. Missionsende als Fallkarte statt Textliste

**Problem:** Der Höhepunkt „Rang Neon“ besteht aus einem Wort, einem Satz, einer Befehlsliste und einem großen Kasten mit Zeichensalat (Export-Code), dann muss man scrollen (`Overlays.tsx`, `RankOverlay`). Alle Rangabschlüsse benutzen denselben Aufbau. Die eigenen Entscheidungen kommen bei Mission 1 bis 4 nicht vor. „Alle Ränge“ ist eine lange Textliste. Schließt man Mission 4, wartet sofort die nächste Mail: kein Ausklang.

**Lösung:**
- Oben eine **Fallkarte** (SVG, je Mission ein Motiv: Schloss, Lupe über Prozess, Netz, Caesar-Rad), dazu ein Satz und **eine** eigene Entscheidung aus vorhandenen Flags, z. B. „Du hast Lenas Ordner nicht geöffnet, sondern gemeldet.“
- Rang als leuchtendes Abzeichen, das mit jedem Rang einen Neonring dazubekommt. Dasselbe Bild ersetzt die Textliste in „Alle Ränge“, Freischaltungen aufklappbar.
- Export-Code hinter „Spielstand sichern“ zugeklappt (S8).
- Nach Mission 4 ein Gruppenbild der fünf Avatar-Symbole und je ein kurzer Gruß. Danach kommt die Mail zu Mission 5 erst, wenn man „Nächster Auftrag“ wählt.
- Die Fallkarten liegen später in der Auftragsmappe, ohne leere Plätze.

**Nutzen:** Stolz statt Verwaltungsfenster, und man erkennt die eigene Geschichte wieder.
**Aufwand:** M. **Risiko:** Mission 4 hat ein Wort Luft: Die Befehlsliste muss Text abgeben. Nicht für Mission 7 und 8. Das Zuklappen darf das Sichern nicht verstecken.

## 7. Kleine Entdeckungen am Wegrand

**Problem:** Auf den Popups steht „Jetzt klicken!“, ein Klick tut nichts (`SystemMonitor.tsx`: bloße `div`, `aria-hidden`; schon S18). Nebenordner bestrafen Neugier mit Leere: „Die Fotos liegen auf dem Schul-Server, nicht hier.“, `farben.txt` mit drei Einstellungen (`agpc.ts`). Die `musikbox` in Mission 3 antwortet auf `ping` wie jedes andere Gerät.

**Lösung:** Pro Mission zwei bis drei freiwillige Pointen, nie nötig, nie gezählt:
- **Popup** wird ein echter Knopf. Klick: Es zerplatzt, zwei kleinere kommen (höchstens fünf), beim ersten Mal sagt Raptor: „Klassiker. Klicken macht’s schlimmer. Die Quelle finden wir im Terminal.“ Lehrt genau die richtige Regel.
- **Entwurf-Schulfest.txt:** die Zeile „Überschrift Nr. 7: ‚Kuchen!‘ (Nr. 1 bis 6 auch)“ statt Fülltext.
- **farben.txt:** „Mauszeiger: normal (Banane abgewählt am 12.3.)“.
- **musikbox** pingen: ein kleiner Notenbalken neben der Antwort und „spielt gerade: Fahrstuhlmusik“.
- **Kicker-Steckdose** (root): „angeschlossen: Kicker. Strombedarf: 0“.

**Nutzen:** Umschauen lohnt sich, die Welt wirkt bewohnt. Humor lockert die ernsten Regeln auf.
**Aufwand:** S. **Risiko:** Pointen ersetzen vorhandene Zeilen, damit das Lesebudget hält. Sie dürfen keine falschen Spuren legen und niemanden bloßstellen, auch Jonas nicht.

## 8. Nicht jede Mission beginnt mit Mail und endet mit Ankreuzen

**Problem:** Mission 1 bis 6 beginnen alle mit „Mail lesen, Auftrag annehmen“ (`story/m1.ts` bis `m6.ts`, `until: mail.action:…`). Mission 1 bis 4 enden mit demselben Ankreuz-Formular: richtige Sätze finden, Ablenker meiden (`reports.ts`). In Mission 2 sind es 14 Sätze, 6 davon Pflicht. Nach dem Hack fühlt sich das an wie ein Test (S9, noch offen).

**Lösung:** Zwei Missionen umbauen, zwei lassen:
- **Mission 3, Bericht als Netzplan:** Herr Okafor bekommt die Karte. Man setzt drei Marken auf Geräte oder Leitungen: „kaputt“ (alter Namensserver), „offen“ (Kamera), „trennen“ (Gäste-WLAN). Jede Marke zeigt sofort die Folge im Bild, z. B. rücken die Gäste in ein eigenes Netz. Gleiche Prüfung wie heute, nur mit Marken statt Sätzen; Haltungsfrage zur Kamera bleibt als Wahl im Chat. Als Tastatur-Alternative der Reiter „Liste“.
- **Mission 4, anderer Anfang:** Statt Mail steht ein Zettel in Geheimschrift auf dem Bildschirm, die Mail mit der Erlaubnis kommt nach dem ersten Blick darauf. Knacken geht erst nach „Auftrag annehmen“.
- Mission 1 und 2 behalten den schriftlichen Bericht, dort wird Melden gelernt.

**Nutzen:** Man weiß nicht mehr nach zwei Missionen, was als Nächstes kommt. Der Plan zeigt, was man bewirkt hat.
**Aufwand:** M bis L. **Risiko:** Story-Tests und Spielstände hängen an `report.sent:kiste`; das Ereignis behalten. Erlaubnis muss immer vor dem Hacken stehen.

---

## Reihenfolge und Wunsch zum Fernwartungs-Fenster
- Schnell und spürbar: 2, 4, 7. Größte Wirkung: 1 und 3.
- Fernwartung: beim Verbinden kurzer Aufbau („Verbinde … Gerät antwortet“), beim Trennen klappt das Fenster zusammen, damit man das Gehen spürt. CPU und Lüfter bleiben immer im Blick (siehe 3).

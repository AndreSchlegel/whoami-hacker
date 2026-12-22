# Bewertung aus Sicht einer Informatiklehrkraft: „whoami: Hacker“

Stand: 22.12.2026, Commit b3b5f03. Pfade ohne Präfix liegen in `src/content/de/`, `logic/` und `engine/` in `src/`.

**Grundlage:** alle Kindertexte, alle 15 Lexikon-Artikel und die Spiellogik gelesen, Zahlen nachgerechnet, einzelne Fakten nachgeschlagen. **Das Spiel wurde nicht gespielt.** Die Noten sind eine fachliche Einschätzung am Text, kein Ergebnis einer Erprobung mit Kindern. `docs/ENTSCHEIDUNGEN.md` habe ich erst nach meinem Urteil gelesen, die Reviews nur per Stichwortsuche durchsucht.

## 1. Gesamturteil

| Alter | Note | Stil | Kurzbegründung |
|---|---|---|---|
| 10 | 3 | user | M1 und M2 gut, mit Begleitung; M3 und M4 bringen zu viele Begriffe auf einmal |
| 12 | 2 | admin | beste Passung von Sprache, Tiefe und Rätseln |
| 14 | 2- | admin/root | motivierend, aber wenig Eigenleistung und Tiefe |
| 16 | 4 | root | guter Überblick, fachlich zu flach; kein Skript, keine asymmetrische Kryptografie in der Praxis |

Die Fachbasis ist überwiegend solide. Die Fehler häufen sich bei Passwort- und Schlüsselstärke und bei zwei Sicherheitsregeln (Phishing, Prüfcode).

## 2. Fachliche Korrektheit

### Nachgerechnet und richtig
- Knackzeiten bei 1.000 Versuchen/s: PIN 10 s; Name + Jahr rund 17 min; 6 Zeichen aus 70 rund 3,7 Jahre; 4 Wörter aus 2.000 rund 507 Jahre.
- 2^128 = 3,4·10^38, also „über 340 Sextillionen“; auch der Vergleich mit dem Alter des Universums stimmt.
- Caesar: Notiz mit Verschiebung 7 und Gruß mit 11 ergeben sinnvollen Klartext. Die Häufigkeitsanalyse führt bei der Notiz zur richtigen Verschiebung (L am häufigsten, 25-mal).
- Ports 22, 23, 25, 53, 80, 443, 445, 631, „über 65.000 Ports“, TTL-Prinzip, Kerckhoffs 1883: richtig (Fachwissen, nicht einzeln nachgeschlagen).

### Falsch oder schädlich
I1 bis I6, siehe unten.

### Irreführend vereinfacht
I7 bis I13, dazu:
- `encyclopedia/hashes-pruefsummen.ts:15,17`: Hash und Prüfsumme werden gleichgesetzt. Einfache Prüfsummen (etwa CRC) schützen vor Übertragungsfehlern, nicht vor Absicht.
- `handbook.ts:172`: „unterscheiden sich nur in der letzten Zahl“ gilt für das gezeigte Netz, nicht allgemein. Die Schreibweise `/24` (Netzangabe `kiste.ts:205`) wird nie erklärt.

### Zulässig vereinfacht
- „Jedes Paket findet seinen eigenen Weg“ (`encyclopedia/netzwerk-internet.ts:11`): besser „kann einen eigenen Weg nehmen“.
- Browser als ein Prozess (`encyclopedia/prozesse.ts:20`).
- Rechtslage: Das Spiel zieht die Grenze strenger als § 202a StGB, dessen Versuch laut Recherche nicht strafbar ist. Als Verhaltensregel für Kinder ist das richtig, als Rechtsauskunft zu pauschal (`handbook.ts:76`, `intros.ts:145-147`).
- Vereinfachte Prüfsumme: wird im Handbuch und im Lexikon offengelegt.

### Simulierte und echte Befehle

| Im Spiel | In echt | Offengelegt? | Schaden beim Umstieg |
|---|---|---|---|
| `whoami`, `pwd`, `cd`, `cat`, Pipe, `nslookup name server` | gleich | nicht nötig | keiner |
| `ls -a` | zeigt auch `.` und `..` | nein | gering |
| `ps` | zeigt ohne Optionen meist nur eigene Terminal-Prozesse (`ps aux`) | nein | mittel |
| `grep` | unterscheidet Groß/klein, Zeilennummern erst mit `-n` | nein | mittel |
| Dateinamen, Schreibweise egal | unter Linux nicht egal | nein | mittel |
| `traceroute` | Windows: `tracert` | nein | gering |
| `verbinde`, `trennen` | `ssh`, `exit` | nein (`exit` genannt) | mittel |
| `router` | kein solcher Befehl | nein | mittel |
| `scan` | eigene Werkzeuge | ja, `ui.ts:624` | keiner; Werkzeugname fehlt zu Recht |
| `caesar`, `haeufigkeit`, `entschluessele` | keine Standardbefehle | nein | mittel |
| `pruefsumme` | `sha256sum`, `shasum` | teilweise | gering |

## 3. Bewertung nach Alter

### 10 Jahre: Note 3
- **Verständlichkeit:** Stil user ist kurz und freundlich, die Vergleiche tragen. In M3 kommen IP, Router, Ping, Traceroute, Port, Scan und DNS dicht nacheinander, in M4 Hash, Schlüssel und Phishing.
- **Tiefe:** ausreichend. Häufigkeitsanalyse und DNS-Diagnose sind für viele zu früh.
- **Motivation:** Detektivgeschichte, Haustier-Passwort und Geheimschrift passen sehr gut.
- **Es fehlt:** Pausen mit Wiederholung, eine Verständnisfrage je Begriff. Die Lösungs-Chips machen Durchtippen leicht.

### 12 Jahre: Note 2
- **Verständlichkeit:** admin trifft das Niveau.
- **Tiefe:** gut. Prozesse über den Pfad unterscheiden, DNS-Fehler eingrenzen und Buchstaben zählen sind echte Denkaufgaben.
- **Motivation:** Verantwortung und Auftrag statt „Einbrechen“ überzeugen.
- **Es fehlt:** eine Abschlussaufgabe ohne Schrittvorgabe, freies Üben am eigenen Laptop.

### 14 Jahre: Note 2-
- **Verständlichkeit:** problemlos.
- **Tiefe:** Optionen, reguläre Muster, Rechte, Bits und Hexadezimal fehlen oder werden nur benutzt.
- **Motivation:** Story trägt, aber mancher Schritt ist nur Abtippen.
- **Es fehlt:** ein selbst gebautes kleines Skript, Tabelle „Spiel und echtes Terminal“, KI-gestützte Täuschung.

### 16 Jahre: Note 4
- **Verständlichkeit:** unterfordernd, Ton wirkt jünger.
- **Tiefe:** root bringt mehr Text, aber kaum schwierigere Aufgaben. Salt, langsame Hashverfahren und Signaturen fehlen; asymmetrische Verfahren stehen nur kurz im Lexikon (`encyclopedia/verschluesselung.ts:21`).
- **Motivation:** als kurzer Einstieg brauchbar, nicht als eigener Lerngang.
- **Es fehlt:** Programmieren, offene Aufgaben, Wege zu Wettbewerben. Ehrlicher wäre „10 bis 14, ab 15 als Einstieg“.

## 4. Handbuch, Lexikon, Karten, Videos
- **Gut:** einheitliche Bilder in Karten, Handbuch, Lexikon und Videotexten; „Wo der Vergleich hinkt“; Begriffe direkt verlinkt; drei Textlängen.
- **Widersprüche:** `kill` „hält an“ gegen „beenden“; Passphrase mit vier gegen drei Wörtern; Prüfsumme „auf sicherem Weg“ gegen Notiz im selben Ordner.
- **Lücken:** Schadsoftware (das Handbuch erklärt Trojaner in `handbook.ts:150-163`, ein Lexikon-Artikel fehlt), Bit/Binär/Hexadezimal, Algorithmus/Skript, Künstliche Intelligenz.
- **Weiterführendes:** für 10 bis 12 gut. Für 14 bis 16 fast nur Wikipedia und BSI, also Lesestoff ohne Übung.
- **Links:** 29 von 44 antworteten mit Status 200. 15 Wikipedia-Links lieferten 429 (zu viele Anfragen) und sind damit ungeprüft, nicht defekt.

## 5. Lernwirkung
**Verständnis nötig:** zwei `systemhelper` nur am Pfad unterscheiden (admin/root), DNS-Diagnose, Passwortkombination mit 2024 - 10, Challenge mit langer Ausgabe und `grep`.

**Ohne Verständnis lösbar:**
- Hinweisstufe 3 enthält die Lösung, im Stil user als Chips zum Antippen.
- Phishing: Man kann alle Mails markieren. Echte Mails zählen zwar je einmal als Fehlversuch (`engine/reducer.ts`, `mailMark`), blockieren aber nicht.
- Kamera: Dasselbe gilt für alle Geräte auf der Karte (`mapFlag`); im Stil user verrät „Achtung“ das Ziel.
- Prüfsumme und Schlüssel: Übernehmen und Bestätigen per Knopf.
- DNS: Die Reparatur klappt auch ohne vorherige `nslookup`-Diagnose.
- `caesar alle`: Lesen statt Analysieren. Als Brute-Force-Erlebnis trotzdem wertvoll.

**Wiederverwendung:** An- und Abmelden und der Kodex kehren wieder, `ls`/`cd`/`cat` teilweise. `ps`/`kill`, Ping und Ports werden nach ihrer Mission kaum gebraucht.

## 6. Lehrplanbezug (GI-Bildungsstandards Sek I)
Maßstab sind die fünf mir vorgegebenen Inhaltsbereiche. Es gibt eine Neufassung von 2025, die erstmals Kompetenzen zu KI enthält. Deren Volltext konnte ich nicht auslesen; die Zuordnung stammt daher aus Fachwissen.

| Inhaltsbereich | Abdeckung |
|---|---|
| Informatiksysteme | stark: Dateien, Prozesse, Netze, Dienste |
| Informatik, Mensch und Gesellschaft | stark: Erlaubnis, Datenschutz, Melden, Social Engineering |
| Information und Daten | teilweise: Verschlüsselung, Hash; keine Codierung |
| Sprachen und Automaten | ansatzweise: Befehlssyntax, Optionen, Pipe |
| **Algorithmen** | **fast gar nicht: wichtigste Lücke** |

**Unterricht:** Einsetzbar in Klasse 6 bis 8, als Einstieg oder Vertretungsreihe. Günstig sind kein Konto, kein Tracking, Direkteinstieg je Mission und Export-Code. Es fehlen Lernziele mit Standardbezug, Zeitplan, Arbeitsblatt, Lösungen und Reflexionsfragen.

## 7. Verbesserungsvorschläge

### Muss

**I1 Passwortstärke nennt den gefährlichen Fall nicht** | alle, v. a. 12 bis 16 | Aufwand klein (Text), mittel (Werkstatt)
- Fundstellen: `handbook.ts:59`, `handbook.ts:233`, `ui.ts:384`, `encyclopedia/hashes-pruefsummen.ts:17,21`, `encyclopedia/passwoerter.ts:22`, `logic/crack.ts:4-8`.
- Problem: 1.000 Versuche/s gelten laut Codekommentar für eine Login-Seite. Der Kommentar sagt, das stehe im Handbuch; dort fehlt es. Das Lexikon verspricht zugleich Schutz bei gestohlenen Hashes. Rechnet man dort mit 10 Milliarden/s (schnelles Verfahren, vorsichtig angesetzt; veröffentlichte Werte einer aktuellen Grafikkarte liegen bei MD5 bei rund 160 bis 220 Milliarden/s), fallen vier Wörter aus 2.000 in etwa 27 Minuten und sechs Zufallszeichen in etwa 12 Sekunden. Das BSI schlägt 5 bis 6 Wörter vor.
- Text Handbuch: „So schnell geht es ungefähr an einer Login-Seite. Stiehlt jemand die gespeicherten Hashes, kann er zu Hause raten: oft Milliarden Mal pro Sekunde. Dann reichen vier Wörter aus einer kleinen Liste nicht. Nimm für wichtige Konten sechs zufällige Wörter aus einer großen Liste und schalte 2FA ein.“
- Text Lexikon (ersetzt `:21`): „Wie gut eine Passphrase nach einem Diebstahl schützt, hängt von ihrer Länge und vom Verfahren des Dienstes ab.“ Für root zusätzlich Salt und langsame Verfahren.
- Werkstatt: zweiter Balken „gestohlene Hashes“.

**I2 Der Schlüssel in Mission 4 ist schwächer als behauptet** | 12 bis 16 | klein
- Fundstellen: `uebergabe.ts:32`, `texts.ts:378`, `handbook.ts:243`.
- Problem: „Mehr als Sandkörner“ gilt für 128 Bit, nicht für `MOND-KICKER-TEE-42`. Kennt jemand das Muster und stammen die Wörter aus einer 2.000er-Liste, sind es 8·10^11 Möglichkeiten, bei 10 Milliarden/s rund 80 Sekunden. `TIGER-WOLKE-GABEL` hat ebenfalls nur drei Wörter.
- Vorschlag: sechs Wörter an beiden Stellen, dazu: „Das Verfahren ist stark. Aber eine kurze Passphrase macht auch ein starkes Verfahren schwach.“
- **Bewusst entschieden:** Der Schlüssel steht in ENTSCHEIDUNGEN, Nachtrag Mission 4, F1. Das Review M4 bestätigte nur die Zahl für 128 Bit. Soll er bleiben, reicht der Zusatzsatz und eine auf 128 Bit bezogene Zeile 378.

**I3 Phishing-Regel senkt die Vorsicht** | alle | klein
- Fundstellen: `handbook.ts:251`, `postfach.ts:61`.
- Problem: „Ein einzelnes Zeichen reicht nicht“ ist falsch, sobald nach Passwort oder Code gefragt wird oder das Linkziel abweicht.
- Text: „Druck allein beweist noch nichts. Fragt eine Mail aber nach Passwort, Code oder Geld, oder führt ein Link woanders hin, als dort steht, reicht das schon: nicht klicken, sondern auf anderem Weg nachfragen.“ In `postfach.ts:61`: „Dringend, aber niemand will Daten von dir, und du kennst die Stelle: Druck allein macht noch kein Phishing.“
- Das Review M4 hat die Regel geprüft und akzeptiert; ich widerspreche.

**I4 Prüfcode gilt als Echtheitsbeweis** | alle, v. a. 10 bis 12 | klein
- Fundstellen: `ui.ts:419`, `texts.ts:35` (root), Wiederholungen `texts.ts:148-149, 264-265, 339-340`.
- Problem: Ein öffentlicher, fester Code lässt sich abschreiben. Er entlarvt schlechte Fälschungen, beweist aber nichts. `texts.ts:41-43` räumt Fälschbarkeit ein, erklärt aber das Warum nicht.
- Text: „Einen öffentlichen Code kann jede:r abschreiben. Ein falscher Code entlarvt einen Fake. Ein richtiger beweist noch nichts.“ Den Halbsatz „die der andere nicht einfach fälschen kann“ streichen.
- Das Didaktik-Review (L1) sah das Risiko schon. Die Spielmechanik kann bleiben.

**I5 `ip` gibt es auf dem Mac nicht ab Werk** | 12 bis 16 | klein
- Fundstellen: `ui.ts:618`, `encyclopedia/ip-dns.ts:66`. Auf diesem Mac geprüft: `ip` fehlt, `ifconfig` ist da.
- Text: „ipconfig unter Windows, ip addr unter Linux, ifconfig auf dem Mac“.

**I6 Traceroute misst nicht einzelne Etappen** | 14 bis 16 | klein
- Fundstelle: `encyclopedia/ip-dns.ts:54`.
- Text: „… wer auf dem Weg liegt und wie lange es vom Start bis zu dieser Station und zurück dauert.“

### Soll

**I7 Spielbefehle kennzeichnen** | 12 bis 16 | mittel
- Fundstellen: `ui.ts:543-544, 614, 751-754`; Schreibweise `logic/fs.ts:31-34`.
- Vorschlag: „(Spielbefehl)“ in `help` und eine Handbuchseite „Spiel und echtes Terminal“ mit der Tabelle aus Abschnitt 2. Einstieg: „Manche Befehle gibt es genau so in echt. Andere haben wir erfunden, damit du dich auf die Idee konzentrieren kannst.“

**I8 Algorithmen: einen Ablauf selbst bauen** | 12 bis 16 | groß
- Fundstellen: `caesar` in `ui.ts:751`; Skript nur erwähnt in `encyclopedia/terminal.ts:13`.
- Vorschlag: freiwillige Challenge in M4. Bausteine ordnen: „Für jede Verschiebung von 1 bis 25: Text zurückschieben, prüfen, ob UND oder DER vorkommt, wenn ja: anhalten und zeigen.“ root füllt Lücken in Pseudocode. Schließt die größte Lücke und ersetzt `caesar alle` durch Verstehen.

**I9 Durchklicken erschweren** | 10 bis 14 | mittel
- Fundstellen: `engine/reducer.ts` (`mailMark`, `mapFlag`), `postfach.ts`, `kiste.ts`.
- Vorschlag: Beim Markieren einen Grund wählen (Adresse, Linkziel, Datenfrage). Vor der DNS-Reparatur eine Frage: „Woran erkennst du, dass es am DNS liegt?“ Kein Strafsystem.

**I10 `kill` einheitlich „beendet“** | alle | klein
- Fundstellen: `ui.ts:483, 509, 569`, `handbook.ts:144`, `texts.ts:190`, `adults.ts:26`; richtig in `encyclopedia/prozesse.ts:56`.
- Problem: Anhalten heißt fachlich pausieren. Text: „beendet einen Prozess“. Aus „Angehalten ist nicht gelöscht“ wird „Beendet ist nicht gelöscht“.
- Der Wortlaut stammt aus dem Game-Design-Review, eine ausdrückliche Entscheidung fand ich nicht.

**I11 Scan weiß zu viel** | 12 | klein
- Fundstelle: `texts.ts:431` (admin: „Login: Werkseinstellung“).
- Problem: Das erfährt man erst durch Ausprobieren eines Passworts, was der Auftrag verbietet. Text: „alter Fernzugang, unverschlüsselt“.

**I12 Prüfsumme liegt neben der Datei** | 14 bis 16 | klein
- Fundstellen: `uebergabe.ts:64-70`, gegen `handbook.ts:231`, `encyclopedia/hashes-pruefsummen.ts:59`.
- Problem: Wer das Backup tauscht, kann auch die Notiz tauschen. Vorschlag, Herr Okafor: „Die Technik-AG hat mir die Prüfsumme auch am Telefon gesagt: 4B7D-2E90. Passt.“ Oder als Denkfrage für root.

**I13 „Kein Internet“ trotz Fernwartung** | 12 bis 16 | klein
- Fundstellen: `agpc.ts:82, 100`. Text: „Senden: fehlgeschlagen (Server antwortet nicht)“.

**I14 Lexikon ergänzen** | 12 bis 16 | mittel
- Artikel „Schadsoftware“ und „Bits, Bytes und Hexadezimal“ (benutzt in `handbook.ts:241`, `ui.ts:777, 815`), Abschnitt zu `/24`, Abschnitt „Täuschung mit KI“ in `encyclopedia/phishing-social-engineering.ts:20`.
- Text: „Früher verrieten Rechtschreibfehler viele Phishing-Mails. Heute schreiben KI-Programme fehlerfrei und können sogar Stimmen nachahmen. Verlass dich deshalb nicht auf die Sprache, sondern frag auf einem anderen Weg nach.“

**I15 Material für Lehrkräfte** | Unterricht 10 bis 14 | mittel
- Fundstelle: `adults.ts`. Je Mission eine Seite: Lernziele mit GI-Bezug, Zeitbedarf, drei Reflexionsfragen, Lösungen.

**I16 Mission 3 und 4 für den Stil user entzerren** | 10 | mittel
- Fundstellen: `story.ts`, `intros.ts`. Traceroute und Häufigkeitsanalyse für user freiwillig machen; nach jedem Block eine Ein-Satz-Wiederholung.
- Zusätzliche „Kurz erklärt“-Karten sind laut Entscheidung F8 (18.12.) erst nach dem Kinder-Playtest dran. Damit abstimmen.

### Kann

**I17 Freies Üben und Abschlussfall** | 12 bis 16 | groß
- `pwd` und `ls` funktionieren auf dem eigenen Laptop nicht. Übungsordner anbieten und nach M4 einen kleinen Fall ohne Schrittvorgabe, der Prozesse, Netz und Prüfsumme verbindet.

**I18 Weiterführende Angebote** | 14 bis 16 | klein
- Fundstelle: `encyclopedia/links.ts:5`. Kandidaten: inf-schule.de, CrypTool, Informatik-Biber, Jugendwettbewerb Informatik. Vorher nach den eigenen Pflegeregeln prüfen; ich habe die Seiten nicht abgerufen.

**I19 Kleine Präzisierungen** | 12 bis 16 | klein
- Paketweg „kann“ (`encyclopedia/netzwerk-internet.ts:11`); Hash gegen einfache Prüfsumme (`encyclopedia/hashes-pruefsummen.ts:15`).

## 8. Was gut ist und bleiben soll
- Erlaubnis, klarer Auftrag und Melden als Kern jeder Mission; Grenzwahlen ohne Strafpunkte.
- „Wo der Vergleich hinkt“ und die durchgehenden Bilder.
- Beenden ist nicht Löschen; erst prüfen, dann handeln.
- Kerckhoffs-Prinzip und getrennter Weg für den Schlüssel: selten so früh so klar erklärt.
- Zwei gleichnamige Prozesse am Pfad unterscheiden; DNS-Diagnose.
- Reservierte Beispieladressen, keine echten Angriffswerkzeuge.
- Freundliche Fehlermeldungen, freiwillige Challenges, Elternhinweise und Hilfsangebote.

## 9. Nicht geprüft
- Spielverlauf im Browser, Videos in Bewegung, Tests, Wirkung auf echte Kinder.
- Volltext der GI-Standards 2025; 15 Wikipedia-Links; Inhalte der Linkziele, außer der BSI-Seite zu Passwörtern.
- Rechtsfragen nur per Websuche, keine Rechtsberatung.
- Reviews nur per Stichwortsuche; ähnliche ältere Befunde können mir entgangen sein.

## Quellen
- BSI, Sichere Passwörter erstellen: https://www.bsi.bund.de/DE/Themen/Verbraucherinnen-und-Verbraucher/Informationen-und-Empfehlungen/Cyber-Sicherheitsempfehlungen/Accountschutz/Sichere-Passwoerter-erstellen/sichere-passwoerter-erstellen_node.html
- Hashraten (Suchergebnis, Zweitquellen): https://www.tomshardware.com/pc-components/gpus/tests-show-usd30-000-ai-gpus-are-terrible-password-crackers-h200-and-mi300x-outperformed-by-rtx-5090 und https://tutorials.technology/blog/08-Hashcat-GPU-benchmarking-table-Nvidia-and-amd.html
- § 202a StGB: https://www.gesetze-im-internet.de/stgb/__202a.html ; zur Versuchsstrafbarkeit nur Suchzusammenfassung, u. a. https://kripoz.de/?p=14461
- GI-Bildungsstandards 2025 (nicht auslesbar): https://www.mnu.de/images/fachbereiche/Informatik/Bildungsstandards_Sek_I_2025__pdf-A_.pdf

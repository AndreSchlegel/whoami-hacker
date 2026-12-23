# Gremium: Lernen und Verstehen

Geprüft an `ausbau-2`: gespielt bei 1280×800 im Stil admin ab den Ständen m2-versteckt, m3-geraete, m4-postfach, m4-neon (p5-nyx nur angesehen). Texte von Mission 2 bis 4, Handbuch und der Artikel „IP-Adresse und DNS“ gelesen, übrige Lexikon-Artikel nur gezählt. Aussagen zum Stil user stammen aus dem Code. Keine Kinder haben getestet: Wirkungen auf Lernende sind meine Einschätzung. Pfade ab `src/`.

## 1. Mission 3: Der „Weg eines Namens“ als Schaubild, und die Karte hört auf, etwas Falsches zu zeigen

**Problem**
- Die Karte lehrt eine Fehlvorstellung. Vor der Reparatur sind alle Internet-Linien gestrichelt in Warnfarbe (`ui/apps/Netzkarte.tsx:256-261`, Klasse `broken`). Gleichzeitig antwortet `ping 192.0.2.53` mit „3 von 3“ (gespielt). Kaputt ist nur die Namensübersetzung, nicht die Leitung. Nach der Reparatur steht dort „VERBINDUNG STEHT“ (`content/de/ui/m3.ts:52`) und unter der Karte „verbunden“: Das verstärkt „DNS = Internetverbindung“. Der richtige Satz „Namen werden nicht übersetzt“ (`map.path.noNames`) steht nur im Reiter „Liste“.
- Die rote Linie vom Router zu `dns-technik-ag` läuft mitten durch `kiste-pc` (beide bei x = 50, `content/de/kiste.ts`). Es sieht aus, als hinge der tote Server am eigenen Rechner.
- `router dns 192.0.2.53` löst das Rätsel ohne jede Diagnose (gespielt, ohne `nslookup`); die Adresse steht in der Ausgabe von `router`.

**Lösung**
- `broken` für Internet-Linien streichen; Leitungen immer normal zeichnen. `alt-dns` seitlich versetzen (Position frei wählen, Test `netzkarteBand.test.ts` beachten).
- Über der Karte ab `m3-dns` ein Streifen als Inline-SVG mit vier Stationen: **kiste.example** (Name) → **Telefonbuch (DNS)** mit der eingetragenen Adresse → **Hausnummer** (`?` oder 198.51.100.20) → **Webseite**. Vorher: Kette reißt sichtbar am Telefonbuch, Symbol ✕ und Wort „keine Antwort“. Nachher: alle vier verbunden. Dazu eine zweite, immer heile Linie „mit Adresse geht es direkt“.
- Zustand nur aus `net.dns` und `net.discovered` ableiten. Die eingetragene Adresse erst zeigen, wenn sie entdeckt ist, sonst „noch nicht geprüft“.
- Banner „VERBINDUNG STEHT“ in „NAMEN WERDEN ÜBERSETZT“ ändern, „verbunden“ unter der Karte ebenso. Die Ergebniszeile `term.router.dnsSet` dafür auf „DNS-Server geändert: {ip}.“ kürzen.
- Kein Zwang zur Diagnose. Wer direkt repariert, sieht am Streifen trotzdem, was repariert wurde.
- Textalternative: ein Satz je Zustand; derselbe Satz im Reiter „Liste“.

**Nutzen:** Der schwerste Gedanke der Mission wird sichtbar: Die Seite war nie weg, nur das Nachschlagen klappte nicht.
**Aufwand:** M. **Risiko:** Gering bis mittel; Tests zu Kartenklassen und Bannertext anpassen. Spoiler vermeiden: nie die richtige Server-Adresse vorab zeigen.

## 2. Mission 4: Warnzeichen antippen statt nur „Als Phishing markieren“

**Problem**
- Man kommt ohne Lesen durch: Ich habe alle sechs Mails der Reihe nach markiert, danach war die Aufgabe erledigt.
- Wer richtig liegt, erfährt nicht warum: Die Rückmeldung lautet nur „Als Phishing markiert.“ (`ui/apps/Mail.tsx`, `mark`). Die Gründe liegen fertig in `content/de/postfach.ts` als `signs`, werden in der Oberfläche aber nirgends benutzt (nur in Tests).
- Offener Punkt aus Paket B (I9, „Grund wählen“) und aus dem Testlauf („Begründung bei richtig markierten Phishing-Mails“).

**Lösung**
- „Als Phishing markieren“ öffnet in der Mail eine Reihe mit vier Umschaltern samt Symbol: Absender, Linkziel, Druck, Frage nach Daten. „Druck“ fasst wie im Handbuch Druck und Geschenk zusammen.
- Ein richtig gewähltes, starkes Zeichen (Absender, Link oder Daten) genügt. Danach leuchten in der Mail **alle** Fundstellen mit Nummer und Rahmen: Absenderadresse, Linktext neben Linkziel, Drucksatz. Die Stellen brauchen ein kleines Feld `highlight` je Zeichen in `postfach.ts`.
- Nur „Druck“ gewählt: „Stimmt, aber Druck allein beweist noch nichts. Findest du ein zweites Zeichen?“ Kein Fehlversuch.
- Bei echten Mails bleibt der vorhandene `reason`.
- Ein Bild ersetzt den Handbuch-Kurztext zu „Phishing erkennen“: eine Beispielmail mit vier nummerierten Stellen, darunter vier kurze Zeilen. Eine eigene, erfundene Beispielmail nehmen, keine aus dem Postfach.
- Spielstand: `crypto.marked` bleibt; die gewählten Gründe nicht speichern.

**Nutzen:** Kinder üben genau den Blick, den sie in echten Mails brauchen.
**Aufwand:** M. **Risiko:** Mehr Klicks je Mail (admin 3, root 4). Deshalb reicht ein Zeichen. Lesebudget eng (im Code mit 899 von 900 vermerkt), Test laufen lassen.

## 3. Klarer Ort: Was zum fremden Rechner gehört, liegt nur im Fernwartungs-Fenster

**Problem (Wünsche an das geplante Fenster)**
- Die „Gratis-Skins!“-Fenster und die Systemanzeige von `ag-pc` liegen auf dem eigenen Hintergrund (`ui/SystemMonitor.tsx`, gespielt in Mission 2). Naheliegender Schluss: „Mein Notebook ist befallen.“
- Das „Postfach der Kiste“ ist ein Reiter im eigenen Mail-Fenster, ohne Gerätehinweis, und bleibt nach `trennen` offen (gespielt; Taskleiste zeigte „Dein Notebook“). Es ist an ein Flag gebunden, nicht an die Verbindung.
- Das Terminal ist mal das eigene, mal das fremde. Der Wechsel zeigt sich in Titel, Farbe und Prompt, also vor allem im Text.

**Lösung**
- Popups, CPU und Lüfter ausschließlich im Fernwartungs-Fenster zeichnen. Der eigene Hintergrund bleibt immer sauber.
- „Postfach der Kiste“ als App im Fernwartungs-Fenster, nur bei bestehender Verbindung. Eigene Mail zeigt nur eigene Post und Gesendetes. Der Tipp `tip.m4.postfach` und „Mail zeigen“ in der Hilfe müssen dorthin führen.
- Oben im Fenster ein festes Bild statt eines Satzes: Notebook-Symbol „du“ — Leitung — Rechner-Symbol „ag-pc, gehört der Schülerzeitungs-AG“, rechts „Trennen“. Beim Trennen verschwindet die Leitung, dann das Fenster.
- Das eigene Terminal behält ein eigenes Fenster. So ist sichtbar, dass es zwei Terminals gibt. Kommt ein Netz- oder Dateibefehl im eigenen, hilft ein Satz mit Knopf zum Fernwartungs-Fenster.

**Nutzen:** „Wo bin ich gerade?“ lässt sich ohne Lesen beantworten. Auch die Regel „fremde Postfächer nur im Auftrag“ wird räumlich erlebbar.
**Aufwand:** M zusätzlich zum laufenden Umbau. **Risiko:** Mittel; Hinweise, `focus: 'mail'` in `m4-postfach` und Tests hängen am heutigen Ort. Wer im Beat getrennt ist, braucht einen klaren Weg zurück zur Anmeldung.

## 4. Missionsende 1 bis 4: Rückschau in drei Bildern statt Befehlsliste

**Problem**
- Nach dem Rang kommt „Neu für dich“ mit App- und Befehlsnamen (`content/de/ranks.ts`), danach der Export-Code. Bei Mission 4 füllen Liste und Code fast das ganze Fenster (gespielt). Was man verstanden hat, steht in einem Satz (`rank.text.4`).
- Ein inhaltlicher Rückblick existiert erst ab Mission 5 (`content/de/missionEnds.ts`).

**Lösung**
- Die Befehlsliste durch drei Karten „Das nimmst du mit“ ersetzen: je ein kleines SVG und höchstens zehn Wörter.
  - M1: Hund + Jahr = erratbar · vier zufällige Wörter · erst fragen, dann hacken
  - M2: Punkt vor dem Namen = nur versteckt · gleicher Name, anderer Ort · beendet ist nicht gelöscht
  - M3: jede Tür braucht einen Grund · DNS schlägt Namen nach · nur Geräte aus dem Auftrag
  - M4: gleicher Fingerabdruck = gleiche Datei · Schlüssel auf zweitem Weg · Adresse und Linkziel prüfen
- Jede Karte ist ein Knopf zum passenden Handbuch-Eintrag.
- Neue Befehle in ein zugeklapptes „Neue Werkzeuge“, Export-Code in ein zugeklapptes „Spielstand sichern“.
- Keine Punkte, keine Sterne, kein Quiz.
- `rankOverlayItems` fließt in die Lesebudget-Tests ein; Zählung auf die Karten umstellen, nicht Text aus der Zählung verstecken.

**Nutzen:** Der Abschluss festigt Ideen statt Vokabeln und ist für schwache Leser:innen auf einen Blick erfassbar.
**Aufwand:** M. **Risiko:** Gering. Zugeklappter Export-Code könnte übersehen werden, deshalb gut beschriften.

## 5. Handbuch: Bild zuerst, Text danach

**Problem**
- Handbuch-Einträge sind reiner Text. „Ports“ nennt sieben Nummern in einem Fließsatz (`content/de/handbook.ts:185`), obwohl man sie im Rätsel vergleichen muss. Der Kurztext hat 54 Wörter, das passende Bild steckt nur hinter „Video ansehen (1:05)“.
- Die Bilder sind längst da: `Picture` kann jedes Videobild als Standbild zeigen, genutzt wird das außerhalb des Players nur in den Einführungskarten (`ui/IntroCard.tsx:69`).
- Ohne Bild und ohne Video sind unter anderem „Versteckte Dateien“, „Prozesse“, „Prüfsummen“, „Schlüssel“, „Phishing“.
- Im Lexikon hat jeder Artikel um 100 Wörter Kurztext als einen einzigen Absatz (`ArticleView.tsx`); „IP-Adresse und DNS“ hat dazu rund 380 Wörter Begriffe, immer aufgeklappt.

**Lösung**
- Feld `picture?: ScenePicture` in `HandbookEntry`, Ausgabe mit `StillPicture` direkt unter dem Kernsatz. Vorhandene Szenen für Terminal, Dateien, IP/Router, Ports, DNS, Caesar.
- „Ports“: die Aufzählung wird zur Haustür-Grafik mit Nummer, Dienst und Schloss offen/zu; die Liste entfällt im Fließtext und bleibt als echte Tabelle (Nummer, wofür, verschlüsselt?) zugänglich.
- Vier neue kleine Bilder: Ordner mit blassem Punkt-Namen; zwei gleiche Namen an zwei Orten; zwei Dateien mit gleichem/anderem Fingerabdruck; Datei und Schlüssel auf getrennten Wegen.
- Lexikon: dieselben Bilder oben im Artikel; Kurztext in Absätze zu zwei bis drei Sätzen teilen; Begriffe einklappen, Sprungziel öffnet sich automatisch.
- Bilder nach `metaphern.ts`, jeweils mit Textalternative.

**Nutzen:** Nachschlagen klappt auch mitten im Rätsel und mit wenig Leseausdauer.
**Aufwand:** S für vorhandene Bilder, M mit den neuen. **Risiko:** Gering. Kein Bild darf eine Lösung zeigen; das Szenenpaket wird nachgeladen, also Platz reservieren.

## 6. Mission 4: Häufigkeit zum Schieben

**Problem**
- Der Reiter „Häufigkeit“ zeigt dasselbe Ergebnis dreimal: Balken, Tabelle und noch einmal Rauten-Balken in der Ausgabe (gespielt). Der eigentliche Gedanke, „L steht für E, also 7 Stellen“, fehlt dort. Er steht nur im Handbuchtext und in Hinweisstufe 3.
- „Alle durchprobieren“ oder Drehen am Rad löst das Rätsel ohne diesen Gedanken. Als zweiter Weg ist das gut, die Analyse bleibt aber unverstanden.

**Lösung**
- Zwei Balkenreihen übereinander: oben blass „So oft kommen Buchstaben im Deutschen vor“ (A bis Z, E am höchsten), unten der Geheimtext (A bis Z statt der sechs häufigsten). Ein Schieber verschiebt die untere Reihe; er benutzt denselben Zustand `shift` wie das Rad.
- Eine Linie verbindet den höchsten Balken mit dem Buchstaben, auf dem er gerade liegt: „L liegt jetzt auf H“. Darunter die erste Zeile als Vorschau.
- Kein „richtig“: Man erkennt es am lesbaren Text. Dann „Anwenden“ wie bisher.
- Die Tabelle bleibt für Screenreader und hinter „Als Tabelle“; die doppelte Terminal-Ausgabe entfällt in diesem Reiter. `frequencies()` in `logic/crypto.ts` liefert schon alle Buchstaben.
- Die Vorschau gibt es am Rad bisher nur im Stil user; im neuen Reiter für user und admin, in root nicht.

**Nutzen:** Aus Ablesen wird Verstehen: Muster überleben die Verschiebung. Das ist der beste Algorithmus-Moment der Mission.
**Aufwand:** M. **Risiko:** Mittel; Häufigkeitswerte brauchen eine geprüfte Quelle. Der Schieber muss mit Pfeiltasten gehen (vorhandenen `ShiftSpinner` nutzen).

## 7. Mission 2: Programm, Prozess, Datei als ein Bild, das mitspielt

**Problem**
- `ps` zeigt im Stil admin zehn Zeilen mit vier Spalten (gespielt). Der Vergleich der zwei `systemhelper` ist der Kern, die Bedeutung der Spalten steht aber in einem anderen Fenster (Handbuch, Kurztext).
- `systemhelper` mit 83 % fällt sofort auf. Man kann die 3170 abtippen, ohne je auf den Pfad zu sehen, und nimmt „viel CPU = böse“ mit.
- „Beendet ist nicht gelöscht“ sagt nur ein Nebensatz (`nyx.m2.gestoppt`). Auf dem Bildschirm sind Popups weg und der Lüfter leise: Es wirkt, als wäre alles erledigt.

**Lösung**
- Die Systemanzeige im Fernwartungs-Fenster aufklappbar machen: links „Liegt auf der Platte“ (Datei `~/.skingen`), rechts „Läuft gerade“ (Prozess), dazwischen ein Pfeil „gestartet“. Erst sichtbar, wenn `ps` ausgeführt wurde.
- Tippt man in der `ps`-Ausgabe auf einen Namen, zeigt die Anzeige dessen Ausweis: Name, Nummer, Ort (Symbol System / Programme / Benutzerordner). Zwei Ausweise lassen sich nebeneinander legen. Kein Urteil, keine Farbe „böse“.
- Nach `kill`: rechts wird der Prozess blass („beendet“), links bleibt die Datei stehen, mit dem Pfeil „Neustart?“ als Brücke zur freiwilligen Autostart-Aufgabe.
- Nyx’ Satz kürzen: „Geschafft! Schau in die Systemanzeige: Was ist noch da?“ Im Bericht passt dann „von der AG entfernen lassen“ als logische Folge.
- Handbuch „Prozesse“ um den Satz ergänzen: „Viel CPU allein beweist nichts, auch ein Spiel braucht viel.“ Dafür einen anderen streichen.

**Nutzen:** Die drei verwechselten Begriffe werden getrennt, und der Ort wird als Beweis erkannt.
**Aufwand:** M. **Risiko:** Mittel; hängt am neuen Fernwartungs-Fenster. Alles auch per Tastatur und im Text.

## 8. Übungsecke im Handbuch: „Probier es noch einmal“

**Problem**
- Jede Idee kommt genau einmal vor. `ps`/`kill`, Ping und Ports werden nach ihrer Mission kaum noch gebraucht (so auch `docs/reviews/2026-12-22-ausbau/informatiklehrkraft.md`, Abschnitt 5). Wer mit Stufe 3 und Chips durchkam, hat keine zweite Gelegenheit.
- Freies Üben (I17) wurde nur zurückgestellt, bis die neuen Missionen da sind. Das hier ist die kleine Fassung davon.

**Lösung**
- Am Ende von fünf Einträgen ein Knopf „Ausprobieren“, der im Eintrag eine Mini-Übung aufklappt, je unter einer Minute:
  - Dateien: Schubladen-Bild, „Klick dich zu /home/kim/Musik“; der Pfad schreibt sich mit.
  - Ports: Haus mit Türen, „Welche Tür braucht dieser Drucker nicht?“
  - DNS: Namen zum Telefonbuch ziehen oder per Knopf nachschlagen, Adresse kommt zurück.
  - Prüfsumme: ein Zeichen ändern, der Fingerabdruck wechselt (Logik aus der Demo im Kryptolabor wiederverwenden).
  - Phishing: eine erfundene Mail, starkes Zeichen antippen (Bauteil aus Vorschlag 2).
- Andere Beispiele als in den Missionen, drei Varianten je Übung, fest hinterlegt.
- Nach jeder Antwort ein erklärender Satz. Nichts wird gespeichert, gezählt oder gelobt wie ein Gewinn. Kein „Neu“, kein Hinweis von Nyx, keine Pflicht.
- Erst Phishing und Ports bauen, dann mit Kindern prüfen.

**Nutzen:** Festigen in kleinen Portionen, auch für die Schule oder zum Wiedereinstieg nach einer Pause.
**Aufwand:** L (die ersten zwei: M). **Risiko:** Umfang wächst schnell; deshalb ein gemeinsamer Rahmen und höchstens fünf Übungen.

## Reihenfolge
Schnell und unabhängig: der Fehler in der Karte (aus 1) und die vorhandenen Bilder im Handbuch (aus 5). Mit dem Fernwartungs-Fenster zusammen: 3, dann 7. Danach 2, 4, 6. Zuletzt 8, weil es Bauteile aus 2 und 5 nutzt.

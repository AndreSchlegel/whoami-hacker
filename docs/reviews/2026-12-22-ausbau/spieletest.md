# Spieletest „whoami: Hacker“

Getestet im Browser auf https://andreschlegel.github.io/whoami-hacker/, Fenster 1280 × 800, Hackername „Byte-Wolf“.

## 1. Was gespielt wurde

| Teil | Stand | Stil |
|---|---|---|
| Startseite, Prolog, Mission 1 | vollständig | user |
| Mission 2 | vollständig, mit freiwilliger grep-Aufgabe | admin |
| Mission 3 | vollständig, mit traceroute-Aufgabe | admin, mitten in der Mission auf root |
| Mission 4 | vollständig, mit Kiwis Gruß | root |
| Videos „DNS“ und „Geheimschrift“ | ganz abgespielt | – |
| Handbuch | 4 von 18 Einträgen geöffnet (Kodex, Phishing, DNS, Caesar) | – |
| Lexikon | Übersicht, Suche, 1 von 15 Artikeln gelesen (IP-Adresse und DNS) | – |
| Einstellungen, Rangübersicht, „Mission wählen“ (nur Liste) | angesehen | – |

Nicht gespielt oder geprüft:
- keine Mission über „Mission wählen“ gestartet, kein zweiter Durchlauf
- „Code laden“, „Für Erwachsene“, „Spielstand löschen“, die Mausbedienung ohne Terminal in Mission 3
- die übrigen Videos, Handbuch- und Lexikonartikel
- Missionen 2 bis 4 im Stil user, Mission 1 in admin/root
- Hinweisstufen in den Missionen 3 und 4 (ich brauchte sie nicht)
- Bedienung nur mit Tastatur, Screenreader, Touch
- Fenster verschieben: Mein Testwerkzeug konnte nicht ziehen. Ob es geht, ist offen.
- Ton: Ich habe nur Bildschirmfotos und Text gesehen, kann also über Ton nichts sicher sagen. Einen Ton-Schalter gibt es in den Einstellungen nicht.

Den Quellcode habe ich nicht gelesen, ich steckte nie fest. Zwei Einschränkungen: Neue Texte habe ich zusätzlich mit einem kleinen Leseskript aus der Seite gelesen. Bei Fehler F2 habe ich das Seitenelement untersucht, um die Ursache zu klären. Spielfortschritt wurde nie per Skript gesetzt. Und: Ich kenne Terminal und Netze, ein Kind nicht. Die Schwierigkeit habe ich deshalb eher unterschätzt.

## 2. Wertung

| Punkt | Note (1–10) |
|---|---|
| Einstieg | 8 |
| Benutzbarkeit | 5 |
| Motivation | 7 |
| Spannung und Geschichte | 7 |
| Schwierigkeit und Rätsel | 8 |
| Abwechslung, Tempo, Wiederspielwert | 6 |
| Optik und Atmosphäre | 8 |

**Einstieg: 8.** Die Startseite ist klar, die Stilwahl verständlich. Nach wenigen Minuten hat man das unsichtbare Wort „whoami“ gefunden und einen Betrüger entlarvt. Abzug: Ausgerechnet dort scheint der Knopf „Auf der Teamseite prüfen“ nichts zu tun (F1).

**Benutzbarkeit: 5.** Leuchtrahmen und Aufgabenzeile führen meist gut. Das Terminal reagiert vorbildlich: Es versteht `ifconfig`, ergänzt mit Tab, erklärt `kill` ohne Nummer. Dagegen steht ein wiederkehrendes Problem: Rückmeldungen sind unsichtbar oder liegen außerhalb des sichtbaren Bereichs (F2, F3, F4). Dazu kommt die abgeschnittene Aufgabenzeile.

**Motivation: 7.** Neue Werkzeuge sind echte Belohnungen, die Ränge steigen sichtbar. „Es gibt keinen Countdown, nichts verfällt“ ist fair. Abzug: Jede Mission endet mit demselben Fenster samt langem Export-Code. Nach Mission 4 gibt es kein Finale.

**Spannung und Geschichte: 7.** Der falsche Nyx im Prolog ist stark. Das Spiel merkt sich Entscheidungen („Letztes Mal wolltest du Mika gleich warnen…“). Raptor entwickelt sich: In Mission 4 bremst er selbst („Stopp, ich nehme ja sonst gern Abkürzungen“). Abzug: Falsche Entscheidungen haben keine Folgen, Konflikte lösen sich nach einem Satz auf. Pixel und Kiwi bleiben blass.

**Schwierigkeit und Rätsel: 8.** Die besten Rätsel verlangen Denken: Krümels Einzugsjahr errechnen, zwei Prozesse namens „systemhelper“ unterscheiden, den richtigen DNS-Server aus zwei Notizen ableiten, den Schlüssel durch Buchstabenzählen finden. Reines Abtippen gibt es selten, etwa beim langen Pfad zu Lenas Datei in Mission 2. Textmenge: im Spielverlauf gut, in den Abschlussteilen zu viel.

**Abwechslung, Tempo, Wiederspielwert: 6.** Jede Mission hat ein eigenes Werkzeug und Thema. Der Rahmen ist aber in den Missionen 2 bis 4 gleich: Mail, Zugang holen, Ermittlung, Gewissensfrage, Ankreuzbericht, „Check für dich“, `trennen`, Fenster. Wiederspielwert liegt nur in anderen Stilen und freiwilligen Aufgaben.

**Optik und Atmosphäre: 8.** Die Neon-Optik ist stimmig. Der orange Rahmen bei Fernwartung zeigt immer, auf welchem Rechner man ist. Abzug: Fast bildschirmfüllende Fenster verdecken Schönes wie die Popups und die CPU-Anzeige in Mission 2.

## 3. Stärkste und schwächste Momente

Stärkste:
1. **Prolog, „Nyx_offiziell“:** Druck, Geheimhaltung und ein Code mit nur einem falschen Buchstaben (NX-7-LUK statt NX-7-LUX).
2. **Mission 3, DNS-Rätsel:** „Warum lädt kiste.example im Treff nicht?“ Browsermeldung, `nslookup`, zwei Notizen, eine falsche Fährte (der alte Vertrag), dann „VERBINDUNG STEHT“. Sogar `router dns 8.8.8.8` wird klug beantwortet.
3. **Mission 4, Geheimschrift:** Buchstaben zählen, L ist am häufigsten, also Verschiebung 7, und der Text wird lesbar.

Knapp dahinter: die Passwortsuche bei Mika mit genauen Rückmeldungen und der Doppelgänger-Prozess in Mission 2.

Schwächste:
1. **Mission 4, Phishing-Postfach:** Wer eine harmlose Mail markiert, sieht keine Reaktion (F2). Das beste Lernmoment der Mission verpufft.
2. **Ende von Mission 4:** gleiches Fenster wie immer, danach nur „Geschichte bis hierhin geschafft. Neu spielen: Mission wählen“, und diesen Knopf gibt es dort nicht (F5).
3. **Ende von Mission 1:** drei Textseiten zum Passwort-Manager, danach mehrere Dialoge. Der namensgebende Befehl `whoami` wird nach Sekunden vom Abschlussfenster verdeckt.

## 4. Echte Fehler mit Schritten zum Nachstellen

**F1 – Prolog: „Auf der Teamseite prüfen“ wirkt wie tot** (2× nachgestellt)
1. Prolog am Handy, NEON-App, Chat mit Nyx öffnen.
2. „Profil“ aufklappen, „Auf der Teamseite prüfen“ antippen.
3. Ist: Die Ansicht bleibt im Chat. Erst über Home → Browser ist die Teamseite zu sehen. Soll: Der Browser öffnet sich. Auf dem Laptop (Mission 3) klappt es.

**F2 – Mission 4: Rückmeldungen im Postfach der Kiste sind unsichtbar** (2× nachgestellt)
1. Mail → „Postfach der Kiste“ → „Erinnerung: Brandschutz-Übung morgen 10 Uhr“.
2. „Als Phishing markieren“ klicken.
3. Ist: Nichts Sichtbares passiert. Der Text „Dringend, aber von einer bekannten Stelle … Ein Zeichen allein reicht nicht.“ steht nur in einem Element für Screenreader (Klasse `sr-only`, 1 × 1 Pixel).
4. Auch nach „Öffnen“ beim gesperrten Anhang war im nächsten Bild kein Hinweis zu sehen, obwohl der Text „Gesperrt: …“ in der Seite stand.

**F3 – Bericht und Netzwerkkarte: Fehlermeldung unterhalb des sichtbaren Bereichs**
- Mission 2: im Bericht „Musikprogramm läuft“ ankreuzen, senden. Die Meldung war im Bild nicht zu sehen.
- Mission 3: „Kamera selbst per Fernzugang abschalten“ ankreuzen, senden. Das Häkchen verschwindet still, Nyx’ Erklärung war im Bild nicht zu sehen.
- Mission 3, Karte: Drucker „Als auffällig markieren“. Die Antwort („631 ist der Port zum Drucken…“) erscheint unter dem Detailkasten, erst nach Scrollen sichtbar. Sie bleibt außerdem stehen, wenn man ein anderes Gerät wählt.

**F4 – Handbuch: untere Einträge zeigen eine leere Seite** (3× nachgestellt)
1. Handbuch öffnen, Liste nach unten scrollen, „DNS“, „Caesar und Häufigkeit“ oder „Phishing erkennen“ wählen.
2. Ist: Rechts bleibt alles leer. Der Text steht oben außerhalb der Sicht.

**F5 – Spielende verweist auf einen Knopf, den es dort nicht gibt**
Nach Mission 4 nennt die Aufgabenzeile „Mission wählen“. Weder Aufgabenzeile noch Einstellungen führen dorthin. Ich kam nur durch Neuladen der Seite zum Hauptmenü.

**F6 – Terminal schneidet die letzte Zeile an**
Sobald die Ausgabe scrollt, liegt die unterste Zeile halb hinter der Eingabe (Missionen 2 bis 4, auch bei 1440 × 900 und 1920 × 1000).

**F7 – Mission 2: Lob zu früh**
`ls -a` in Downloads zeigt keine versteckte Datei, trotzdem meldet Nyx „Da sind sie: Namen mit Punkt zeigt ls nur mit -a.“

**F8 – Pinnwand: Reste aus Mission 1**
In Mission 4 zeigt die Pinnwand noch den Baukasten, „Am Login ausprobieren“ und „Zugang erhalten!“. Die neue Schlüsselkarte bietet „+ Baukasten“ an, gebraucht wird sie aber im Terminal.

**F9 – Kleinere Anzeigefehler**
- Prolog-Chat: Die gewählte Antwort „Die Codes sind verschieden“ steht vor der späteren „Stopp…“-Nachricht.
- Mika-Profil: Das Avatarbild überdeckt den Anfang der Bio.
- Handy: Uhr zeigt 08:14, die Nachrichten 19:02.

## 5. Verbesserungsvorschläge

### Muss

| Nr. | Stelle | Beobachtung | Vorschlag | Wirkung | Aufwand |
|---|---|---|---|---|---|
| S1 | Mission 4, Postfach | F2: keine sichtbare Antwort | Meldung sichtbar direkt unter dem Knopf zeigen | Aus Raten wird Lernen | klein |
| S2 | Bericht (M2, M3), Netzwerkkarte | F3: Antwort außer Sicht | Meldung neben den Knopf setzen oder hinscrollen, falsches Häkchen farbig zeigen | Kein „Knopf kaputt“-Gefühl | klein |
| S3 | Prolog, Profil | F1: Knopf wirkt tot | Browser-App nach vorn holen | Kein Abbruch in den ersten Minuten | klein |

### Soll

| Nr. | Stelle | Beobachtung | Vorschlag | Wirkung | Aufwand |
|---|---|---|---|---|---|
| S4 | Handbuch | F4: leere Fläche | Liste und Text getrennt scrollen lassen | Handbuch wird benutzbar | klein |
| S5 | Handbuch insgesamt | Ich habe alle Missionen geschafft, ohne einen Eintrag zu lesen. Am Ende leuchteten alle 18 als „Neu“, zugleich stand da „18 von 18 entdeckt“ | Pro Mission ein Rätsel, bei dem der passende Eintrag hilft, mit Direktlink. „Neu“ nur für die laufende Mission | Handbuch wird Werkzeug statt Anhang | mittel |
| S6 | Aufgabenleiste | Mit 3 bis 5 Fenstern blieb nur „M2 · Schrei…“ oder „M3“. Ab 6 Fenstern werden die Knöpfe zu Symbolen und es wird besser | Fensterknöpfe früher auf Symbole kürzen, Aufgabe bekommt Vorrang | Ziel immer sichtbar | klein |
| S7 | Ende Mission 4 | Kein Finale, F5 | Kurze Schlussszene mit allen Figuren und Rückblick auf die eigenen Entscheidungen, dazu Knopf „Mission wählen“ | Würdiger Abschluss, Lust auf neuen Durchlauf | mittel |
| S8 | Abschluss jeder Mission | Export-Code nimmt den meisten Platz | Rang und Rückblick zuerst, Code hinter „Spielstand sichern“ | Belohnung wirkt | klein |
| S9 | Missionen 2–4 | Immer gleiche Abfolge mit Ankreuzbericht am Schluss | In einer Mission anders enden, z. B. Befund im Chat erklären oder Beweise auf der Pinnwand ordnen | Weniger Routine | mittel |
| S10 | Gewissensfragen | Falsche Wahl wird nach einem Satz zurückgenommen | Milde, sichtbare Folge: eine Figur ist enttäuscht, eine Mail kommt später, der Bericht erwähnt es | Mehr Fallhöhe | mittel |
| S11 | Mission 1, Schluss | Passwort-Manager als reine Textseiten, Terminal kommt spät | Seiten kürzen oder zum Ausprobieren machen, `whoami` einige Sekunden allein wirken lassen | Mission endet mit Höhepunkt | mittel |
| S12 | Schreibtisch bei 1280 × 800 | Zweite Symbolspalte liegt halb unter den Fenstern (Dateien, Passwort-Manager, Netzwerkkarte, Kryptolabor). Bei 1440 × 900 frei | Kleinere Symbole oder Fenster weiter rechts | Weniger Suchen auf kleinen Schul-Laptops | klein |
| S13 | Terminal | F6 | Unten Abstand lassen | Letzte Zeile lesbar | klein |
| S14 | Chat | Springt ans Ende, die klebende Überschrift verdeckt Text | Zur ersten ungelesenen Nachricht springen, Überschrift deckend und mit Abstand | Nichts wird überlesen | klein |

### Kann

| Nr. | Stelle | Beobachtung | Vorschlag | Wirkung | Aufwand |
|---|---|---|---|---|---|
| S15 | Pinnwand | F8 | Baukasten nur in Mission 1 zeigen | Weniger Verwirrung | klein |
| S16 | Mission 4, Kryptolabor | „Alle durchprobieren“ steht gleich neben „Anwenden“ (nicht ausprobiert). Das gelöste Rätsel bekommt keinen Effekt wie „PROZESS GESTOPPT“ | Knopf erst nach eigenen Versuchen zeigen, Erfolg feiern | Stärkerer Aha-Moment | klein |
| S17 | Mission 3, Karte | Port 23 ist farbig hervorgehoben und verrät die Lösung | In admin und root neutral anzeigen | Mehr Denken | klein |
| S18 | Mission 2, Popups | Klick auf „Gratis-Skins!“ bewirkt nichts | Kleine Pointe von Nyx | Humor | klein |
| S19 | Lexikon | Suche „trojaner“ findet nichts, obwohl Mission 2 von einem Schadprogramm handelt | Artikel oder Suchwörter zu Schadsoftware | Neugier wird belohnt | mittel |
| S20 | Videos | Start erst nach zweitem Klick, Untertitel und Knöpfe liegen beim Öffnen außer Sicht | Beim Öffnen hinscrollen | Weniger Hürden | klein |
| S21 | Video und Kryptolabor | Im Video steht der Geheimbuchstabe außen, im Kryptolabor innen | Gleiche Anordnung | Übertragung leichter | klein |
| S22 | Antwortknöpfe | „Blockieren und melden“ wird als Nachricht an den Betrüger geschickt | Als Handlung statt als Nachricht zeigen | Glaubwürdiger | klein |
| S23 | F7, F9 | Kleine Unstimmigkeiten | Beheben | Mehr Feinschliff | klein |

## 6. Wirkung nach Alter (Einschätzung, kein Kind hat mitgespielt)

- **10 Jahre:** Prolog und Mission 1 dürften gut funktionieren, am besten zu zweit. Ab Mission 2 wird es viel: mehrere Fenster, Tippen, Fachwörter. Unsichtbare Rückmeldungen treffen diese Gruppe am härtesten. Stil user und Begleitung sind wichtig.
- **12 Jahre:** vermutlich die Kernzielgruppe. Detektivgefühl, erster Terminalkontakt und Skins als Thema passen. Risiko: Berichte und Textteile am Missionsende werden weggeklickt.
- **14 Jahre:** Missionen 3 und 4 dürften überzeugen, weil sie nach echter Technik aussehen. Die ständige Erlaubnis-Botschaft und folgenlose Entscheidungen könnten belehrend wirken.
- **16 Jahre:** Technisch Interessierte finden in root ordentliche Rätsel, sind aber vermutlich schnell durch. Wer schon Vorwissen hat, wird unterfordert. Es fehlen offene, schwerere Aufgaben.

## 7. Fazit

Inhaltlich ein gutes Lernspiel mit mehreren wirklich klugen Rätseln und ehrlicher Haltung. Was fehlt, ist weniger neuer Inhalt als sichtbare Rückmeldung an wenigen, wichtigen Stellen, mehr Folgen für Entscheidungen und ein richtiges Ende. Die drei Muss-Punkte schätze ich alle als kleinen Aufwand ein, ohne den Code gelesen zu haben.

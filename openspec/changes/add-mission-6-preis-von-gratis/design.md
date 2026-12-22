# Design

## Context

Vorgaben: `docs/ENTSCHEIDUNGEN.md` (E5, B1–B7), `docs/reviews/2026-12-22-ausbau/` und darin verbindlich `pruefung-festlegungen.md`. Am Code geprüft und für den Entwurf wichtig:

- `cat` und `grep` zeigen höchstens 20 Zeilen, `grep` kennt genau ein Muster je Aufruf, und hinter einem Befehl ist nur eine Pipe erlaubt.
- `nslookup` antwortet nur auf einem Gerät mit eigenem Übungsnetz (Mission 3) und wird im Startprofil späterer Missionen nicht freigeschaltet.
- Der Baukasten der Pinnwand ist fest auf das Passwort-Rätsel aus Mission 1 zugeschnitten.
- Hervorgehobene Stellen in Dateien werden in Terminal und Dateien-App zu Karten auf der Pinnwand.
- `m4-post` schaltet die Apps der Mission selbst frei. Das Startprofil von Mission 5 enthält weder Dateien noch Pinnwand.

## Goals / Non-Goals

**Goals:** Die Spieler:in kann am Ende

- L1: eingetippte, nebenbei entstandene und vermutete Daten unterscheiden,
- L2: an einem Beispiel nachvollziehen, wer wen wofür bezahlt,
- L3: entscheiden, welche Freigabe eine App für ihren Zweck braucht,
- L4: eine App mit vier Fragen bewerten und eine Empfehlung begründen.

Jedes Ziel wird durch eine Handlung geprüft: L1 Herkunft, L2 Geldweg, L3 Schalter, L4 Prüfbogen und Wahl.

**Non-Goals:** Abschreckung, Kritik an Menschen, die solche Apps nutzen, Aussagen zum „Wert“ eines Kindes, echte Firmen in der Story, Rechtsberatung, Auswertung des spielenden Kindes.

## Decisions

### D1: Rahmen und Erlaubnis
Frau Demir gibt den Auftrag. Herr Nowak, Datenschutzbeauftragter der Schule, hat das Test-Handy fünf Tage nach einem ausgedachten Plan herumgetragen. Damit sind die Ortsangaben plausibel, ohne dass ein Kind verfolgt wurde. Er ist keine Chat-Figur, Nyx zitiert ihn. Pixel erklärt Technik, Nyx ordnet ein, Raptor nutzt Planino gern und wird nicht belehrt.

Planino ist ein kleines Team, das Server bezahlen muss und offen antwortet. Das erklärt die Entscheidungen, entschuldigt sie aber nicht: Eine App für Schulkinder schickt deren Ort an eine Werbefirma und lädt fremde Kontakte hoch, ohne nach einer Zustimmung zu fragen. Das sagt im Pflichtweg der Datenschutzbeauftragte (D8).

### D2: Ablauf

| Beat | Zeit | Inhalt | Art der Aufgabe | Ende, wenn |
|---|---|---|---|---|
| `m6-auftrag` | 2 min | Mail mit Erlaubnis lesen | lesen | Auftrag angenommen |
| `m6-anmelden` | 1,5 min | Zugang einfügen, Raptor: „nichts zu verbergen“ | Terminal | angemeldet |
| `m6-mitschnitt` | 3 min | Adressen und Mitschnitt vergleichen: Wer bekommt den Ort? | im Terminal suchen, im Chat antworten | richtige Antwort |
| `m6-profil` | 5 min | nach den Regeln der Werbefirma Vermutungen belegen | Belege sammeln und bauen | Profil vollständig |
| `m6-irrtum` | 3,5 min | falsche Vermutung streichen, danach vier Angaben nach Herkunft ordnen | widerlegen | beides richtig |
| `m6-geldweg` | 5 min | Geldkette zusammensetzen, danach Herr Nowaks Satz | rechnen und zuordnen | Geldweg richtig |
| `m6-schalter` | 4 min | sechs Schalter, Probelauf, „ABFLUSS GESTOPPT“ | ausprobieren | sechs Ziele erfüllt |
| `m6-empfehlung` | 3,5 min | zwei offene Fragen im Prüfbogen, Empfehlung, Antwort lesen, abmelden | entscheiden | gewählt, abgemeldet und Antwort gelesen |
| `m6-ende` | 1 min | Abschluss, freiwillig: Blick aufs eigene Handy | – | `mission.closed:m6` |

Summe 28,5 Minuten, geschätzt und im Playtest zu prüfen. Natürliche Pause nach `m6-geldweg`.

Gegen Gleichförmigkeit: Der frühere Zuordnungsschritt „Empfänger“ ist jetzt eine Frage im Chat, die Herkunft hat vier statt sechs Karten und hängt am Irrtum, der Irrtum wird im fertigen Profil durchgestrichen, und im Prüfbogen sind zwei der vier Fragen durch die gelösten Rätsel schon beantwortet.

**Freischalten:** `m6-auftrag` schaltet selbst frei (ohne Wirkung, wenn schon vorhanden): Apps `chat`, `mail`, `browser`, `handbook`, `pinnwand`, `dateien`, `terminal`, `pwmanager`, die Befehle zum Lesen, Bewegen, Filtern, An- und Abmelden und die Seite `neon-team`, damit auch Direkteinsteiger:innen Pixel, Raptor und Nyx prüfen können. Der Prüfstand kommt mit `m6-profil`. So funktioniert jede Kette, auch Direktstart in Mission 5 und dann Mission 6.

**Abmelden:** Die Wahl löst Mail und `nyx.m6.abmelden` aus. Wer dann schon abgemeldet ist, erhält das Flag sofort und die Nachricht nicht. `m6-ende` entzieht den Zugang, löst `missionEnd` aus und endet mit `until: ['mission.closed:m6']`. So ist das Ende auch dann sauber, wenn danach keine Mission folgt, und eine später ergänzte Mission wird angeboten.

### D3: Eine neue App statt drei Umbauten
Profil, Geldweg, Schalter und Prüfbogen brauchen Darstellungen, die weder Pinnwand noch Mail heute können. Alternative ohne neue App: drei Sonderansichten in Pinnwand, Mail und Dateien. Das verteilt eine Aufgabe auf drei Orte und ändert drei fertige Apps. Gewählt ist deshalb eine App „Prüfstand“ mit vier Ansichten, die erst in ihrem Beat erscheinen. Sie läuft auf dem eigenen Laptop; nur die Ansicht „Schalter“ braucht die Anmeldung am test-handy. Entscheidung zu 1.2: Der Prüfstand nutzt keine Bausteine aus dem Feed-Labor (Mission 5). Mission 5 entsteht parallel, und die Schalter haben zwei oder drei benannte Stellungen statt eines Reglers. Verwendet werden einfache eigene Bedienelemente: Auswahllisten, Optionsgruppen und eine Ergebnisliste.

### D4: Mitschnitt
`adressen.txt` ordnet den Nummern Namen zu (Anknüpfung an DNS aus Mission 3, ohne `nslookup` und ohne Vorwissen). Alle Adressen stammen aus 203.0.113.0/24, alle Namen enden auf `.example`. Pixel sagt, dass der Mitschnitt vereinfacht ist und echte meist verschlüsselt sind.

`mitschnitt.log` (Nummern und Sternchen gehören nicht zur Datei):

```text
 1   Mo  07:02  203.0.113.5  Uhrzeit holen
 2   Mo  07:41  203.0.113.10  Stundenplan laden
 3   Mo  07:41  203.0.113.66  Ort: Haltestelle
 4 * Mo  16:10  203.0.113.66  Ort: Sporthalle
 5   Mo  18:00  203.0.113.10  Erinnerung holen: Mathe
 6   Mo  18:00  203.0.113.66  Bildschirm an
 7 * Mo  21:30  203.0.113.66  Ort: Lindenweg
 8 * Di  03:12  203.0.113.10  Mitteilung: Dein Plan vermisst dich!
 9 * Di  03:12  203.0.113.66  Bildschirm an
10   Di  07:40  203.0.113.10  Stundenplan laden
11   Di  07:40  203.0.113.66  Ort: Haltestelle
12   Di  18:00  203.0.113.10  Erinnerung holen: Englisch
13   Di  18:00  203.0.113.66  Bildschirm an
14 * Mi  16:05  203.0.113.66  Ort: Sporthalle
15   Mi  19:05  203.0.113.10  Kontakte hochladen (84)
16 * Mi  22:05  203.0.113.66  Ort: Lindenweg
17 * Do  02:58  203.0.113.10  Mitteilung: Dein Plan vermisst dich!
18 * Do  02:58  203.0.113.66  Bildschirm an
19   Do  07:39  203.0.113.10  Stundenplan laden
20   Do  07:39  203.0.113.66  Ort: Haltestelle
21 * Do  15:45  203.0.113.66  Ort: Eisdiele
22   Do  18:00  203.0.113.10  Erinnerung holen: Bio
23   Do  18:00  203.0.113.66  Bildschirm an
24 * Fr  17:10  203.0.113.66  Ort: Bahnhof
25 * Fr  20:15  203.0.113.66  Ort: Eisdiele
26   Fr  20:16  203.0.113.5  Uhrzeit holen
27 * Fr  21:10  203.0.113.66  Ort: Bahnhof
```

Die zwölf Zeilen mit * sind sammelbar, alle anderen sind einfacher Text. Das reicht für jede Lösung und für die Ablenker, ohne die Pinnwand zu füllen. Eine Karte heißt wie ihre Zeile ohne Nummer, etwa „Mo 21:30 Lindenweg“.

`cat` zeigt nur die ersten 20 der 27 Zeilen, `grep` wird also gebraucht. Antwort auf Pixels Frage: Der Ort geht an Glanzwerbung.

### D5: Profil, Irrtum, Herkunft
Lösung nach `regeln.txt` (D9): Wohnort = Zeilen 7 und 16 (Lindenweg), Hobby = 4 und 14 (Sporthalle), Schlaf = 9 und 18. Ablenker: „Eisdiele“ und „Bahnhof“ kommen je zweimal vor, aber nur einmal im passenden Fenster.

Irrtum: „schläft schlecht“ ist falsch. Zeile 8 oder 17 beweist es: In derselben Minute hat Planino eine Mitteilung geschickt. Beide Zeilen gelten. Hilfreiches Muster: Auch um 18 Uhr geht der Bildschirm immer dann an, wenn eine Erinnerung kommt. Das nächtliche „Dein Plan vermisst dich!“ ist ein Ausstellungsstück im Mitschnitt, das Spiel selbst schickt nie solche Mitteilungen.

Herkunft, vier Karten: eingetippt = Klasse 7b; nebenbei entstanden = Ort Sporthalle 16:10 und Bildschirm an 03:12; vermutet = macht gern Sport.

### D6: Geldweg
In der Ansicht steht „Erfundenes Beispiel“.

| Schritt | Rechnung | Ergebnis |
|---|---|---|
| Kringel zahlt an Glanzwerbung | 10 × 1.000 Anzeigen zu 5 Euro | 50 Euro für Werbeplätze vor einer passenden Gruppe |
| Glanzwerbung behält | 3 von je 10 Euro | 15 Euro |
| Planino bekommt | 7 von je 10 Euro | 35 Euro für Platz in der App und Angaben zur Nutzung |
| Toni zahlt | nichts | 0 Euro, gibt aber Aufmerksamkeit und Daten |
| Planino ohne Gruppe | 10 × 2 Euro, davon 7 von 10 | 14 Euro |

- **user:** Alle Beträge stehen fertig da. Zugeordnet wird nur, wer wofür zahlt (drei Plätze, vier Leistungskarten).
- **admin und root:** Dazu kommen vier Beträge aus den Karten 50, 35, 20, 15, 14 (20 ist der Ablenker: der Preis ohne Gruppe).
- Ablenker bei den Leistungen: „Eine Liste mit Namen“.
- Wechselt jemand den Stil, bleiben gesetzte Karten liegen. Ein gelöster Geldweg bleibt gelöst.

Im Großen passt es zusammen: 800.000 Anzeigen im Monat bringen Planino mit Gruppen 2.800 Euro, ohne nur 1.120 Euro, bei 2.500 Euro Kosten. Das zeigt den Grund, warum Planino den Ort haben will.

Sprachregel: nie „sie verkaufen deine Daten“ als Pauschale. Das Handbuch ergänzt, dass es Datenhandel zusätzlich gibt und dass auch Bezahl-Apps Daten auswerten können. „Du bist das Produkt“ wird präzisiert: Verkauft wird Aufmerksamkeit, ein Mensch ist keine Ware. Kein Betrag je Kind.

### D7: Schalter und Probelauf

| Schalter | Stellungen | Start | Lösung |
|---|---|---|---|
| Mitteilungen | immer, tagsüber, aus | immer | tagsüber |
| Standort | immer, beim Benutzen, aus | immer | aus |
| Kontakte | an, aus | an | aus |
| Hintergrund | an, aus | an | an |
| Nutzung für Werbung teilen | an, aus | an | aus |
| Mikrofon | an, aus | an | aus |

Der Probelauf rechnet jede Zeile des Mitschnitts neu. Sie erscheint genau dann, wenn ihre Bedingung gilt:

| Zeilen | Inhalt | Bedingung |
|---|---|---|
| 1, 26 | Uhrzeit holen | immer |
| 2, 10, 19 | Stundenplan laden | immer |
| 5, 12, 22 | Erinnerung holen (18 Uhr) | Hintergrund an **und** Mitteilungen nicht aus |
| 6, 13, 23 | Bildschirm an (18 Uhr) | wie Erinnerung **und** Nutzung teilen an |
| 8, 17 | Mitteilung in der Nacht | Hintergrund an **und** Mitteilungen immer |
| 9, 18 | Bildschirm an (nachts) | wie Mitteilung in der Nacht **und** Nutzung teilen an |
| 3, 11, 20 | Ort beim Öffnen der App | Standort nicht aus |
| 4, 7, 14, 16, 21, 24, 25, 27 | Ort unterwegs | Standort immer **und** Hintergrund an |
| 15 | Kontakte hochladen | Kontakte an |

„Bildschirm an“ steht also nie da, ohne dass etwas das Handy geweckt hat. Sind die Nacht-Mitteilungen aus, meldet die App immer noch jeden Abend um 18 Uhr, dass der Bildschirm an ist, bis „Nutzung teilen“ aus ist.

Die sechs Ziele:

1. **Der Plan lädt:** drei Zeilen „Stundenplan laden“.
2. **Erinnerungen kommen:** drei Zeilen „Erinnerung holen“.
3. **Nachts ist Ruhe:** keine Mitteilung in der Nacht.
4. **Nichts geht an Glanzwerbung:** keine Zeile an 203.0.113.66.
5. **Kontakte bleiben hier:** keine Zeile „Kontakte hochladen“.
6. **Was niemand braucht, ist aus:** „Nutzung für Werbung teilen“ und „Mikrofon“ stehen auf aus.

Genau eine von 144 Stellungen erfüllt alle sechs (D18). „Alles aus“ scheitert an Ziel 2, Standort „beim Benutzen“ an Ziel 4. Nach der Lösung bleiben acht Zeilen übrig: dreimal Plan, dreimal Erinnerung, zweimal Uhrzeit.

Der Probelauf zeigt erfüllte Ziele und noch abfließende Zeilen (Glanzwerbung und Kontakte), sagt aber nicht, welcher Schalter falsch steht. Ausprobieren zählt nie als Fehlversuch. Zum Mikrofon kommt nach dem Lösen ein ruhiger Satz (D9, Rückmeldungen), denn es gibt keinen Beleg, dass Planino mithört.

Grenzen des Hack-Moments: Der Mitschnitt zeigt nur, was vom Handy ausgeht. Was Planino vom eigenen Server weitergibt, sieht man nicht. Nyx sagt das und nennt das Recht, nachzufragen und Löschung zu verlangen, ohne ein sicheres Ergebnis zu versprechen.

### D8: Herr Nowak, Prüfbogen, Wahl und Folge
**Herr Nowak** (`nyx.m6.nowak`, Pflicht, direkt nach dem Geldweg): strengere Regeln für Daten von Kindern, meist Zustimmung der Sorgeberechtigten, Planino hat beim Einrichten nicht danach gefragt, er schreibt der Firma. Der Satz ist vorsichtig gebaut:

- „meist“, weil es auf die Rechtsgrundlage ankommt (Art. 8 DSGVO gilt für Einwilligungen bei Online-Diensten).
- keine Altersgrenze im Pflichttext. „In Deutschland unter 16“ steht mit Prüfdatum nur in Handbuch-Vertiefung und Erwachsenenseite, weil sich die Grenze ändern kann.
- „nicht in Ordnung“ statt „verboten“. Das Verbot von Profilwerbung im Digital Services Act wird nicht auf Planino bezogen, weil offen ist, ob es eine Online-Plattform wäre.

**Prüfbogen:** Die ersten zwei Antworten („Werbeplätze für Gruppen“, „Ort und Kontakte, nein“) stehen schon da, weil die Rätsel sie belegt haben. Offen sind „Was macht das Aufhören schwer?“ (Beleg: „Nachts: ‚Dein Plan vermisst dich!‘“) und „Kann ich melden, blockieren, löschen?“ (Beleg: „Löschen geht per Mail“, aus `antwort-planino.txt`). Ablenker: „4,6 Sterne“, „Kostet nichts“.

**Wahl**, mit kurzem Steckbrief zu jeder App:

| Empfehlung | Steckbrief | Haken im Knopf |
|---|---|---|
| Planino mit Schalter-Anleitung | „Gratis, bezahlt durch Werbung. Erinnert an Hausaufgaben. Nach dem Umstellen läuft sie ohne Ort und Kontakte.“ | wer nichts umstellt, gibt weiter Ort und Kontakte ab |
| Stundenfix | „2 Euro im Jahr, keine Werbung. Zählt mit, welche Knöpfe man drückt. Das lässt sich abschalten: Bezahlen allein schützt also nicht.“ | kostet Geld |
| Offenplan | „Gratis, bezahlt durch Spenden. Freiwillige bauen die App, jede:r darf mitmachen. Hilfe dauert manchmal.“ | keine Erinnerungen |

Alle drei Wege gehen, keiner wird als „gut“ oder als besser bezeichnet. Keine Wahl zählt als Fehlversuch. Herrn Nowaks Brief geht bei jeder Wahl raus. Die Wahl steht als Flag im Spielstand.

**Aushang** (Blatt in der Auftragsmappe). Gemeinsamer Teil: Überschrift „Geprüft von der Schülerzeitungs-AG und NEON“, die vier Fragen mit den vier Antworten, am Ende „Einstellungen helfen. Fair bauen müssen es die Firmen, und dafür gibt es Gesetze.“ Dazwischen je nach Wahl:

| Wahl | Text |
|---|---|
| Planino | „Wir empfehlen Planino, aber nur mit diesen Schaltern: Mitteilungen tagsüber, Hintergrund an, alles andere aus. Wer nichts umstellt, gibt Ort und Kontakte ab. Hilfe gibt es in der AG.“ |
| Stundenfix | „Wir empfehlen Stundenfix. Es kostet 2 Euro im Jahr und zeigt keine Werbung. Wenn das zu viel ist, zahlt der Förderverein. Stellt das Mitzählen in den Einstellungen aus.“ |
| Offenplan | „Wir empfehlen Offenplan. Es ist gratis, weil Leute spenden und mitbauen. Es erinnert euch nicht, darum steht die Hausaufgabe an der Tafel. Wer mag, hilft beim Übersetzen.“ |

### D9: Texte
„wie admin“ heißt: derselbe Text. Texte für user haben höchstens zwei Sätze, für admin und root höchstens drei.

Chat:

| ID | user | admin | root |
|---|---|---|---|
| `raptor.m6.verbergen` | wie admin | Ich nutze Planino gern. Ist gratis, und ich hab nichts zu verbergen. | wie admin |
| `nyx.m6.verbergen` | Du darfst die App mögen. Wir schauen nach, wer sie bezahlt. | Mögen darfst du es. Wir schauen nach, wer dafür bezahlt. | Mögen: klar. Nachsehen, wer zahlt: auch. |
| `nyx.m6.anmelden` | Frau Demir hat einen Zugang zum test-handy geteilt. Tipp im Terminal: verbinde test-handy | Frau Demir hat einen Zugang zum test-handy geteilt: verbinde test-handy. | Zugang fürs test-handy liegt im Passwort-Manager. |
| `pixel.m6.mitschnitt` | Lies erst adressen.txt, dann tipp: grep Ort mitschnitt.log. Der Mitschnitt ist vereinfacht: Wer bekommt den Ort? | Dieser Mitschnitt ist vereinfacht, echte sind meist verschlüsselt. In adressen.txt steht, wem welche Nummer gehört. Also: Wer bekommt den Ort? | Vereinfachter Mitschnitt, echte sind meist verschlüsselt. Wer bekommt den Ort? |
| `pixel.m6.ort.ok` | wie admin | Genau, eine Werbefirma. Und Planino hat 84 Kontakte hochgeladen: hier erfunden, sonst 84 Menschen, ungefragt. | wie admin |
| `pixel.m6.profil` | Öffne regeln.txt und klick im Mitschnitt passende Zeilen an. Im Prüfstand fehlt zu jeder Vermutung noch ein Beleg. | Denk wie Glanzwerbung. In regeln.txt steht, wie aus Zeilen Vermutungen werden. Bau das Profil mit Belegen. | Denk wie Glanzwerbung: Regeln lesen, Belege sammeln, Profil bauen. |
| `nyx.m6.irrtum` | Eine der drei Vermutungen ist falsch. Schau nach, was in derselben Minute noch passiert ist, und streich sie durch. | Eine dieser Vermutungen ist falsch, und der Mitschnitt zeigt, warum. | Eine Vermutung ist falsch. Streich sie, mit Beleg. |
| `nyx.m6.irrtum.ok` | Planino hat das Handy nachts selbst geweckt. „Schläft schlecht“ stimmt also nicht, und Toni würde das nie erfahren. | Planino hat das Handy nachts selbst geweckt. Im Profil steht trotzdem: schläft schlecht. Solche Fehler sieht man fast nie. | Planino weckt das Handy, Glanzwerbung schließt auf schlechten Schlaf. Falsch, und für Betroffene meist unsichtbar. |
| `nyx.m6.geldweg` | Wer bezahlt nun? Öffne den Ordner Geldweg und ordne im Prüfstand zu, wer wofür zahlt. | Wer bezahlt nun? Die Unterlagen liegen im Ordner Geldweg. | Rechnung, Preisliste, Antwort: Folge dem Geld. |
| `nyx.m6.geldweg.ok` | Kringel kauft keine Namen, sondern Platz für Werbung. Bezahlt wird für Tonis Aufmerksamkeit, aber ein Mensch ist keine Ware. | Kringel kauft keine Namen, sondern Werbeplätze. Verkauft wird Tonis Aufmerksamkeit, und das Profil macht sie teurer: 50 statt 20 Euro. Ein Mensch ist trotzdem keine Ware. | Verkauft werden Werbeplätze, keine Namen. Das Profil hebt den Preis von 20 auf 50 Euro. Ein Mensch ist keine Ware. |
| `nyx.m6.nowak` | Herr Nowak schreibt: „Für Daten von Kindern gelten strengere Regeln, und meist müssen Eltern oder Sorgeberechtigte zustimmen. Planino hat nicht danach gefragt: Das ist nicht in Ordnung, und das schreibe ich der Firma.“ | Herr Nowak schreibt: „Für Daten von Kindern gelten strengere Regeln. Bei Jüngeren müssen meist Eltern oder Sorgeberechtigte zustimmen. Planino hat beim Einrichten nicht danach gefragt: Das ist nicht in Ordnung, und das schreibe ich der Firma.“ | wie admin |
| `pixel.m6.schalter` | Stell im Prüfstand die Schalter um und starte den Probelauf. Du darfst so oft probieren, wie du willst. | Jetzt kappen wir den Abfluss. Der Probelauf geht beliebig oft. | Abfluss kappen, App am Leben lassen. Probelauf so oft du willst. |
| `nyx.m6.weg` | Vom Handy geht jetzt nichts mehr an Glanzwerbung, aber was schon weg ist oder was Planino selbst weitergibt, stoppt kein Schalter. Man darf verlangen, dass es gelöscht wird, am besten zusammen mit einer erwachsenen Person. | Vom Handy geht nichts mehr an Glanzwerbung. Was schon weg ist oder was Planino selbst weitergibt, stoppt kein Schalter. Aber man darf fragen, was gespeichert ist, und Löschung verlangen. | Handy dicht. Was schon weg ist oder was Planino selbst weitergibt, stoppt das nicht. Dafür gibt es Auskunft und das Recht, Löschung zu verlangen. |
| `nyx.m6.empfehlung` | Zwei der vier Fragen hast du schon beantwortet, ergänz die anderen. Dann wähl eine Empfehlung: Alle drei Wege gehen, jeder hat einen Haken. | Frau Demir braucht einen Aushang. Ergänz die zwei offenen Fragen und wähl eine Empfehlung. Alle drei Wege gehen, jeder hat einen Haken. | Zwei Fragen offen, dann deine Empfehlung. Drei Wege gehen, jeder hat einen Haken. |
| `nyx.m6.abmelden` | Tipp im Terminal: trennen | Melde dich mit trennen ab. | wie admin |

Weitere Texte, in allen Stilen gleich:

| ID | Text |
|---|---|
| `tip.m6.mail` | Neue Mail: Frau Demir fragt nach einer App. Öffne „Mail“. |
| `tip.login.manager` | Den Zugang fügst du ein. Öffne „Passwort-Manager“. |
| `tip.m6.pruefstand` | Neu auf deinem Laptop: Öffne „Prüfstand“. |
| `mail.m6.subject` | Ist diese App okay? |
| `mail.m6.body` | Hi {name}, Frau Demir schreibt: „Viele wollen die Gratis-App Planino für ihren Stundenplan. Bevor ich sie empfehle, frage ich mich: Wer bezahlt das? Unser Datenschutzbeauftragter Herr Nowak hat ein Test-Handy fünf Tage nach einem ausgedachten Plan herumgetragen. Toni Test gibt es nicht.“ Pixel hilft dir. Nyx |
| `mail.m6.permission` | Erlaubt: das test-handy ansehen, seinen Mitschnitt lesen, die Schalter für Planino darauf ändern. Nicht erlaubt: Server von Planino oder anderen Firmen betreten, Handys oder Konten von Schüler:innen ansehen, echte Daten eingeben. Die Freigabe endet mit dem Auftrag. |
| `mail.m6.action` | Auftrag annehmen |
| `access.m6` | Frau Demir. Planino prüfen |
| `choice.m6-ort-planino` | Planino |
| `choice.m6-ort-glanzwerbung` | Glanzwerbung |
| `choice.m6-ort-zeit` | Der Uhrzeit-Dienst |
| `hb.datenspuren` | Eingetippt, nebenbei, vermutet. Manche Daten tippst du ein, etwa deinen Namen. Andere entstehen nebenbei: Ort, Uhrzeit, Bildschirm an. Daraus zieht ein Programm Schlüsse. Die können stimmen oder falsch sein. |
| `choice.m6-wahl-planino` | Planino mit Schalter-Anleitung: gratis, aber wer nichts umstellt, gibt weiter Ort und Kontakte ab |
| `choice.m6-wahl-stundenfix` | Stundenfix: keine Werbung, aber 2 Euro im Jahr |
| `choice.m6-wahl-offenplan` | Offenplan: gratis durch Spenden, aber ohne Erinnerungen |
| `mail.m6.folge.planino` | Der Aushang hängt. Eine Klasse braucht noch Hilfe mit den Schaltern. Nach Herrn Nowaks Brief sind Ort und Kontakte bei neuen Konten jetzt von Anfang an aus. |
| `end.m6` | Mission 6 geschafft. Du hast einen Geldweg verfolgt, ein falsches Profil widerlegt und einen Abfluss gestoppt. Mach in Ruhe Pause. Nichts verfällt. Zum Laptop zurück |
| `end.m6.eigenes.titel` | Für dein eigenes Handy (freiwillig) |
| `mail.m6.folge.stundenfix` | Der Aushang hängt. Für einige Familien sind 2 Euro zu viel, deshalb zahlt der Förderverein. Herrn Nowaks Brief an Planino ist trotzdem raus. |
| `mail.m6.folge.offenplan` | Der Aushang hängt. Offenplan erinnert niemanden, also steht die Hausaufgabe wieder an der Tafel. Herrn Nowaks Brief an Planino ist trotzdem raus. |

Dateien:

| Datei | Inhalt |
|---|---|
| `adressen.txt` | 203.0.113.10 planino.example  203.0.113.66 glanzwerbung.example  203.0.113.5 zeit.example |
| `regeln.txt` | So bilden wir Gruppen. Wohnort: derselbe Ort an zwei Tagen zwischen 21 und 7 Uhr. Hobby: derselbe Ort an zwei Tagen zwischen 14 und 18 Uhr. Schlaf: Bildschirm in zwei Nächten zwischen 0 und 5 Uhr an. |
| `rechnung.txt` | Glanzwerbung an Sportladen Kringel: 10.000 gezeigte Anzeigen, Gruppe „macht Sport“. 50 Euro. |
| `preisliste.txt` | 1.000 Anzeigen vor allen: 2 Euro. Vor einer passenden Gruppe: 5 Euro. Von je 10 Euro gehen 7 an die App, 3 an uns. Namen geben wir nicht heraus. |
| `antwort-planino.txt` | Wir sind zu dritt. Server und Arbeit kosten im Monat 2.500 Euro. Werbung für Gruppen bringt uns 2.800 Euro, Werbung für alle nur 1.120 Euro. Auskunft und Löschung gehen per Mail an uns. |

Prüfstand, Pflichttexte (Punkte trennen einzelne Beschriftungen):

| ID | Text |
|---|---|
| `pruef.profil` | Profil von Toni Test. Wohnt am: Hobby am Ort: Schläft schlecht. Beleg 1. Beleg 2. Prüfen. |
| `pruef.irrtum` | Stimmt nicht, weil: |
| `pruef.herkunft` | Woher kommt das? Eingetippt. Nebenbei entstanden. Vermutet. Klasse 7b. Ort: Sporthalle, 16:10. Bildschirm an, 03:12. Macht gern Sport. |
| `pruef.geldweg` | Geldweg. Erfundenes Beispiel. Kringel zahlt … für … Glanzwerbung behält … Planino bekommt … für … Toni zahlt 0 Euro und gibt … Ohne Gruppe bekäme Planino … |
| `pruef.geldweg.karten` | Werbeplätze vor einer passenden Gruppe. Platz in der App und Angaben zur Nutzung. Aufmerksamkeit und Daten. Eine Liste mit Namen. |
| `pruef.ziele` | Der Plan lädt. Erinnerungen kommen. Nachts ist Ruhe. Nichts geht an Glanzwerbung. Kontakte bleiben hier. Was niemand braucht, ist aus. |
| `pruef.schalter` | Schalter. Mitteilungen. Standort. Kontakte. Hintergrund. Nutzung für Werbung teilen. Mikrofon. Probelauf. |
| `hack.m6` | ABFLUSS GESTOPPT |
| `pruef.bogen` | Prüfbogen. Womit verdient die App Geld? Werbeplätze für Gruppen. Was will sie wissen, und braucht sie das? Ort und Kontakte, nein. Was macht das Aufhören schwer? Kann ich melden, blockieren, löschen? |
| `pruef.bogen.karten` | Nachts: „Dein Plan vermisst dich!“ Löschen geht per Mail. 4,6 Sterne. Kostet nichts. |

Aufgaben in der Taskleiste (höchstens 70 Zeichen, root 50):

| Beat | user | admin | root |
|---|---|---|---|
| `m6-auftrag` | Lies die neue Mail und nimm den Auftrag an. | Lies die neue Mail und nimm den Auftrag an. | Lies die neue Mail. |
| `m6-anmelden` | Melde dich mit dem neuen Zugang am test-handy an. | Melde dich am test-handy an. | Melde dich am test-handy an. |
| `m6-mitschnitt` | Finde im Mitschnitt heraus, wer den Ort bekommt. | Finde im Mitschnitt heraus, wer den Ort bekommt. | Finde heraus, wer den Ort bekommt. |
| `m6-profil` | Ergänze im Prüfstand zu jeder Vermutung den Beleg. | Bau im Prüfstand das Profil mit Belegen. | Bau das Profil mit Belegen. |
| `m6-irrtum` | Streich im Prüfstand die falsche Vermutung durch. | Widerleg im Prüfstand die falsche Vermutung. | Widerleg die falsche Vermutung. |
| `m6-irrtum` (danach) | Ordne vier Angaben zu: Woher kommen sie? | Ordne vier Angaben zu: Woher kommen sie? | Ordne zu, woher die Angaben kommen. |
| `m6-geldweg` | Ordne im Prüfstand zu, wer wofür bezahlt. | Setz im Prüfstand den Geldweg zusammen. | Setz den Geldweg zusammen. |
| `m6-schalter` | Stell die Schalter so, dass nur Nötiges rausgeht. | Kapp den Abfluss, ohne die App lahmzulegen. | Kapp den Abfluss. Die App muss laufen. |
| `m6-empfehlung` | Ergänze den Prüfbogen und wähl eine Empfehlung. | Ergänze den Prüfbogen und wähl eine Empfehlung. | Ergänze den Prüfbogen. Wähl eine Empfehlung. |
| `m6-empfehlung` (danach) | Lies Frau Demirs Antwort und melde dich ab. | Lies Frau Demirs Antwort und melde dich ab. | Lies die Antwort und melde dich ab. |
| `m6-empfehlung` (schon abgemeldet) | Lies Frau Demirs Antwort in der Mail. | Lies Frau Demirs Antwort in der Mail. | Lies Frau Demirs Antwort. |

Rückmeldungen (freiwilliger Lesestoff, in allen Stilen gleich):

| Fall | Text |
|---|---|
| Ort: Planino | Schau noch mal auf die Nummer vor „Ort“. Planino hat die 10 am Ende. |
| Ort: Uhrzeit-Dienst | Die 5 am Ende fragt nur nach der Uhrzeit. Vor „Ort“ steht eine andere Nummer. |
| Profil: Zeit passt nicht | {Platz}: Nur eine der beiden Zeilen liegt im Zeitfenster aus regeln.txt. |
| Profil: verschiedene Orte | {Platz}: Die Regel braucht zweimal denselben Ort. |
| Profil: Art passt nicht | {Platz}: Diese Zeile sagt dazu nichts. Lies die Regel noch einmal. |
| Irrtum: falsche Vermutung | Dafür gibt es zwei gute Belege und nichts, was dagegen spricht. |
| Irrtum: falsche Zeile | Diese Zeile erklärt nicht, warum der Bildschirm anging. |
| Herkunft | {Karte}: Hat Toni das getippt, das Handy gemessen oder jemand daraus geschlossen? |
| Geldweg: Liste mit Namen | Lies den letzten Satz der Preisliste: Namen gibt Glanzwerbung nicht heraus. |
| Geldweg: andere Leistung, Kringel | Kringel: Was hat der Sportladen bestellt? Das steht in der Rechnung. |
| Geldweg: andere Leistung, Planino | Planino: Wo laufen die Anzeigen, und woher kennt Glanzwerbung die Gruppe „macht Sport“? |
| Geldweg: andere Leistung, Toni | Toni bekommt kein Geld und zahlt keins. Was gibt Toni trotzdem her? |
| Profil: zweimal dieselbe Zeile | {Platz}: Zweimal dieselbe Zeile ist nur ein Beleg. |
| Geldweg: Betrag | {Platz}: Rechne mit der Preisliste nach. Behalten und Bekommen ergeben zusammen den Rechnungsbetrag. |
| Geldweg: ohne Gruppe | Nimm den Preis für Anzeigen vor allen und davon 7 von je 10 Euro. |
| Prüfbogen: Sterne | Sterne zeigen, ob eine App gefällt. Die Frage beantworten sie nicht. |
| Prüfbogen: Kostet nichts | Das sagt, was du nicht zahlst. Die Frage beantwortet es nicht. |
| Prüfbogen: vertauscht | Der Beleg ist gut, aber für die andere Frage. |
| Platz leer | {Platz} ist noch leer. |
| Probelauf | {n} von 6 Zielen erfüllt. {z} Zeilen fließen noch ab. |
| Mikrofon (nach dem Lösen) | Im Mitschnitt steht keine Tonaufnahme. Das Mikrofon bleibt trotzdem aus, denn Planino braucht es nicht. |

### D10: Übertrag aufs eigene Handy
Im Abschluss-Overlay steht zugeklappt „Für dein eigenes Handy (freiwillig)“. Es gibt keine Eingabe, keine Frage nach dem Ergebnis, und das Aufklappen wird nicht gespeichert:

> Nimm dein Handy, wenn du magst, und such dir eine App aus.
> 1. Darf sie deinen Standort sehen? Braucht sie das?
> 2. Darf sie deine Kontakte lesen? Dann können auch Daten von anderen rausgehen.
> 3. Schickt sie Nachrichten, die nicht von Menschen kommen?
> 4. Findest du „melden“ und „Konto löschen“?
>
> Du hast schon viel freigegeben? Das geht den meisten so, und du hast nichts falsch gemacht. Jede Einstellung wirkt ab heute. Zu zweit geht es leichter, zum Beispiel mit jemandem aus der Familie oder der Schule.

Das Panel „Hilfe für dich“ bleibt daneben erreichbar und unverändert.

### D11: Hinweise

| Rätsel | H1 | H2 | H3 |
|---|---|---|---|
| Ort | Vergleich die Nummer vor „Ort“ mit `adressen.txt`. | Tipp: `grep Ort mitschnitt.log` | Es ist die 203.0.113.66, also Glanzwerbung. |
| Profil | Lies die Zeitfenster in `regeln.txt` genau. Zweimal derselbe Ort reicht nicht. | Wohnort: nur Zeilen nach 21 Uhr. Hobby: nur 14 bis 18 Uhr. Schlaf: Filter nach „Bildschirm“. | Lindenweg Mo und Mi, Sporthalle Mo und Mi, Bildschirm Di 03:12 und Do 02:58. |
| Irrtum | Handbuch „Eingetippt, nebenbei, vermutet“: Was könnte den Bildschirm sonst einschalten? | Tipp: `grep 03:12 mitschnitt.log`. Wer war in derselben Minute noch aktiv? Klick diese Zeile an, dann steht sie im Prüfstand zur Wahl. | „Schläft schlecht“ ist falsch, wegen der Mitteilung von Planino um 03:12. Klick sie im Mitschnitt an und wähl sie im Prüfstand aus. |
| Herkunft | Frag bei jeder Karte: Hat Toni das getippt? | Eine einzelne Messung ist nebenbei entstanden. Ein Schluss daraus ist vermutet. | Getippt: Klasse. Nebenbei: Ort, Bildschirm. Vermutet: Sport. |
| Geldweg (user) | Fang bei der Rechnung an: Was hat Kringel bestellt? | Die Preisliste sagt, was es nicht gibt: Namen. | Kringel: Werbeplätze. Planino: Platz und Angaben. Toni: Aufmerksamkeit und Daten. |
| Geldweg (admin, root) | Fang bei der Rechnung an und teil den Betrag mit der Preisliste auf. | 50 Euro sind fünfmal 10 Euro. Von je 10 gehen 7 an die App. | 50, 15, 35 und ohne Gruppe 14 Euro. Leistungen wie bei user. |
| Schalter | Lies nach dem Probelauf, welche Zeilen noch rausgehen. | Erinnerungen brauchen den Hintergrund. „Beim Benutzen“ heißt auch: morgens an der Haltestelle. | Mitteilungen tagsüber, Hintergrund an, alles andere aus. |
| Prüfbogen | Ein guter Beleg beantwortet genau die Frage. Sterne und Preis tun das nicht. | Schau in Planinos Antwort und in die Nacht auf Dienstag. | Aufhören: die Nacht-Mitteilung. Löschen: per Mail. |

Die Wahl hat keine Hinweise, sondern nur: „Hier gibt es kein Richtig oder Falsch. Lies die drei Steckbriefe.“ Als Versuch zählt nur ein vollständiges falsches „Prüfen“ oder eine falsche Antwort auf Pixels Frage, und nur für das Hilfe-Angebot.

Stile: Lösungen und Schutzaussagen sind gleich. user bekommt beim Profil je Vermutung einen Beleg vorgelegt, die `grep`-Befehle zum Anklicken und den Geldweg mit fertigen Beträgen. root nennt keine Dateinamen in den Aufgaben.

### D12: Freiwillige Aufgabe „Ohne Namen“ (in allen Stilen)
Nach dem Hack-Moment liegt `umfrage-anonym.txt` auf dem Gerät. Pixel fragt: „Freiwillig: Diese Umfrage hat keine Namen. Welche Zeile ist wohl Toni?“

```text
1  Lindenweg    Di+Do  zufrieden
2  Marktplatz   Mo+Mi  zufrieden
3  Lindenweg    Mo+Mi  Angst vor Mathe
4  Seestraße    Mo+Mi  zu viel Hausaufgaben
5  Lindenweg    keiner  zufrieden
6  Marktplatz   Di+Do  Pause zu kurz
7  Seestraße    keiner  zufrieden
8  Marktplatz   Fr     zufrieden
```

Lindenweg und Mo+Mi treffen einzeln je drei Zeilen, zusammen nur Zeile 3. Antwort über vier Knöpfe im Chat (Zeilen 1, 2, 3, 5). Danach: „Zwei Angaben reichen. Ohne Namen heißt noch nicht anonym.“ Bei falscher Zeile: „Eine Angabe passt, die andere nicht.“

### D13: Bausteine aus `prepare-social-missionen` und Spielstand

| Baustein | Verwendung |
|---|---|
| Effekt `missionEnd` mit `m6`, Overlay `mission-m6-end`, Inhalt in `MISSION_ENDS` | Abschluss ohne Rang, setzt `mission.closed:m6` |
| Auftragsmappe, Blatt mit eigenem Element | Aushang, Satz: „Du hast geprüft, wer für Planino bezahlt.“ |
| Spielstand 12: `marks` mit `MARK_TASKS`, `dials` mit `DIALS` | Zuordnungen und Schalter |
| Panel „Hilfe für dich“ | unverändert |
| Pinnwand-Gruppen für alle Missionen (`clue-board`) | Gruppe „Mission 6“ |
| Dateien je Mission (`story/`, `texts/`, `ui/`) | eigene `m6`-Dateien |

`marks`, Kennungen der Form `platz:karte`:

| Aufgabe | Beispiel | `max` |
|---|---|---|
| `m6-profil` | `wohnort1:z07` | 6 |
| `m6-irrtum` | `schlaf:z08` | 1 |
| `m6-herkunft` | `klasse:getippt` | 4 |
| `m6-geldweg` | `kringel:50`, `kringel-wofuer:werbeplaetze` | 7 |
| `m6-bogen` | `aufhoeren:nacht` | 2 |

`dials` (Start in Klammern): `m6-mitteilungen` 0–2 (2), `m6-standort` 0–2 (2), `m6-kontakte`, `m6-hintergrund`, `m6-teilen`, `m6-mikrofon` je 0–1 (1). 0 heißt „aus“, 1 bei Mitteilungen „tagsüber“ und beim Standort „beim Benutzen“.

`MARK_TASKS` kennt keine Plätze. Beim Belegen ersetzt der Reducer deshalb den bisherigen Eintrag desselben Platzes. Stehen in einem importierten Stand zwei Einträge für einen Platz, gilt der letzte. Zwei Belege derselben Vermutung sind vertauschbar. Gelöste Rätsel, Wahl und freiwillige Aufgabe stehen als Flags. Aushang und Prüfbogen-Vorgaben werden berechnet, nicht gespeichert.

**Startprofil** beim Direkteinstieg: Rang Neon, Mail, Handbuch, Terminal und eingerichteter Passwort-Manager, dazu `start.direct` und `start.direct:m6` (Mission 6 ist keine heikle Mission). Alles Weitere schaltet `m6-auftrag` frei. `solutionMarkers`: „Glanzwerbung bekommt den Ort“ und die Lösungen aus H3.

### D14: Architektur
- `src/logic/pruefstand.ts` ist rein: `checkProfile`, `checkRefutation`, `checkOrigin`, `checkMoney(style)`, `runTest(settings)`, `checkSheet`. Profilregeln, Beträge und Probelauf rechnen auf den Inhaltsdaten. Herkunft und Prüfbogen sind Zuordnungen in den Daten.
- `src/content/de/planino.ts` hält Mitschnitt (mit Bedingung und Sammel-Kennzeichen je Zeile), Adressen, Dateien, Schalter, Karten und Steckbriefe. Das Gerät `test-handy` hat kein eigenes Übungsnetz. Der Ordner `Geldweg` erscheint per Flag.
- Ereignisse: `choice:m6-ort-<ziel>`, `m6.profil.ok`, `m6.irrtum.ok`, `m6.herkunft.ok`, `m6.geldweg.ok`, `m6.probelauf`, `m6.abfluss.ok`, `m6.bogen.ok`, `choice:m6-wahl-<app>`, `m6.abgemeldet`.
- Bilder für neue Begriffe kommen zuerst in `metaphern.ts`: Profil = Steckbrief, den andere über dich schreiben; Werbeplatz = Plakatwand, die man mietet.

### D15: Barrierefreiheit
Zuordnen geht über Auswahllisten oder Knöpfe, nie nur durch Ziehen. Schalter sind Optionsgruppen mit sichtbarem Text. Der Geldweg ist eine geordnete Liste, Pfeile sind Dekoration. Durchgestrichenes ist zusätzlich als „falsch“ beschriftet. Der Probelauf meldet über die Live-Region nur die Zusammenfassung, etwa „5 von 6 Zielen erfüllt. 3 Zeilen fließen noch ab.“ Farbe trägt nie allein Bedeutung. Der Effekt „ABFLUSS GESTOPPT“ folgt der Bewegungs-Einstellung.

### D16: Handbuch, Lexikon, Erwachsenenseite
- `datenspuren` „Eingetippt, nebenbei, vermutet“, ab `m6-irrtum`, Text in D9 (`hb.datenspuren`).
- `gratis-geld` „Wer bezahlt gratis?“, ab `m6-geldweg`: „Kostet nichts? Dann frag: Wer bezahlt das hier, und wofür? Oft sind es Firmen, die Werbeplätze kaufen. Es können auch Spenden, Steuern oder Freiwillige sein.“ Vertiefung: „Manche Firmen handeln zusätzlich mit Daten. Auch Apps, die Geld kosten, können Daten auswerten. Du darfst fragen, was eine Firma über dich gespeichert hat, und verlangen, dass sie es löscht. Manches darf oder muss sie behalten. Für Kinder gelten strengere Regeln: In Deutschland müssen unter 16 meist Eltern oder Sorgeberechtigte zustimmen, wenn ein Online-Dienst eine Einwilligung braucht (geprüft am 22.12.2026).“
- `app-check` „Vier Fragen an jede App“, ab `m6-empfehlung`, wird hier eingeführt; Mission 5 verweist nur darauf. Kurzfassung: die vier Fragen aus D8. „Im echten Leben“: „Geh die Fragen im Kopf oder auf Papier durch, gern mit einer erwachsenen Person, der du vertraust. Fenster mit ‚Alle akzeptieren‘: Der bunte Knopf ist oft der, den die Firma will. Such ‚Ablehnen‘ oder ‚Einstellungen‘. Das ist erlaubt. Einstellungen helfen. Fair bauen müssen es die Firmen, und dafür gibt es Gesetze.“
- Lexikon „Daten und Werbung“: „Viele Apps und Webseiten kosten kein Geld. Bezahlt werden sie trotzdem. Häufig kaufen Firmen dort Werbeplätze. Für Plätze vor einer passenden Gruppe zahlen sie oft mehr. Deshalb sammeln manche Anbieter Daten: was du eintippst, was nebenbei entsteht, und was ein Programm daraus vermutet. Eine Liste mit Namen bekommt die werbende Firma normalerweise nicht. Es gibt aber auch Firmen, die mit Daten handeln. Und wer bezahlt, ist nicht automatisch geschützt. Nicht alles, was gratis ist, lebt von Werbung: Wikipedia wird vor allem durch Spenden bezahlt, das Klexikon ist ein freies Lexikon für Kinder ohne Werbung. Du darfst fragen, was über dich gespeichert ist.“ Links nur auf erlaubte Hosts: Klexikon (Datenschutz, Werbung), Internet-ABC (Datenschutz, Cookies). Aussagen zur Finanzierung und Links werden vor der Umsetzung erneut geprüft.
- Erwachsenenseite: Inhalt von Mission 6, freiwilliger Schritt am eigenen Gerät, Rechtsstand mit Datum, Gesprächsanlass „Welche App auf unseren Geräten weiß mehr, als sie braucht?“.

### D17: Lesebudget (admin)

| Teil | Wörter |
|---|---|
| Tipps | 23 |
| Mail | 89 |
| Chat | 255 |
| Passwort-Manager | 4 |
| Dateien | 210 |
| Prüfstand | 155 |
| Handbuch | 29 |
| Wahl | 29 |
| Folge | 27 |
| Abschluss | 51 |
| **Summe** | **872** |

Gezählt mit derselben Wortregel wie `src/test/budget.ts`, mit dem längsten der drei Folgetexte und dem vorhandenen Text zum Export-Code, ohne Anmelde-Vorlage. „Dateien“ enthält die Unterlagen und die Ausgaben der drei nötigen Filter. Nicht enthalten sind freiwillige Texte: Steckbriefe, Aushang in der Mappe, „Ohne Namen“, Hinweise, Rückmeldungen, D10. Reserve: 28 Wörter. Reicht sie nicht, wird anderer Text gekürzt, nie Herrn Nowaks Satz oder `nyx.m6.weg`. Verbindlich ist der Inhaltstest der Umsetzung.

### D18: Nachweis der Lösbarkeit
Ein Skript hat die Daten oben vollständig durchgerechnet: alle 351 Zeilenpaare je Profilregel, alle 120 Belegungen der Beträge und alle 144 Schalterstellungen mit den Bedingungen aus D7.

```text
OK   Mitschnitt länger als 20 Zeilen 27 Zeilen
OK   grep "203.0.113.66" höchstens 20 Treffer Zeilen 3,4,6,7,9,11,13,14,16,18,20,21,23,24,25,27
OK   grep "203.0.113.10" höchstens 20 Treffer Zeilen 2,5,8,10,12,15,17,19,22
OK   grep "Ort" höchstens 20 Treffer Zeilen 3,4,7,11,14,16,20,21,24,25,27
OK   grep "Lindenweg" höchstens 20 Treffer Zeilen 7,16
OK   grep "Bildschirm" höchstens 20 Treffer Zeilen 6,9,13,18,23
OK   grep "Kontakte" höchstens 20 Treffer Zeilen 15
OK   grep "03:12" höchstens 20 Treffer Zeilen 8,9
OK   Ort geht nur an eine Adresse 
OK   sammelbare Zeilen [
   4,  7,  8,  9, 14,
  16, 17, 18, 21, 24,
  25, 27
]
OK   Regel Wohnort: ein Paar von 351, beide sammelbar [[7,16]]
OK   Regel Hobby: ein Paar von 351, beide sammelbar [[4,14]]
OK   Regel Schlaf: ein Paar von 351, beide sammelbar [[9,18]]
OK   jedes nächtliche „Bildschirm an“ hat einen Auslöser in derselben Minute Zeilen 8,17
OK   auch jedes andere „Bildschirm an“ hat einen Auslöser 
OK   Beträge: eine von 120 Belegungen 50 / 15 / 35 / 14
OK   Monat Planino 2800 / 1120, Kosten 2500
OK   Schalter: genau eine von 144 Stellungen mitteilungen=tagsüber, standort=aus, kontakte=aus, hintergrund=an, teilen=aus, mikrofon=aus
     Start: erfüllt 1,2; 17 Zeilen fließen ab
     alles aus: erfüllt 1,3,4,5,6; 0 Zeilen fließen ab
     Lösung mit Standort „beim Benutzen“: erfüllt 1,2,3,5,6; 3 Zeilen fließen ab
     Lösung mit „Nutzung teilen“ an: erfüllt 1,2,3,5; 3 Zeilen fließen ab
     ohne Ziel 1 Der Plan lädt: 1 Lösung(en)
     ohne Ziel 2 Erinnerungen kommen: 5 Lösung(en)
     ohne Ziel 3 Nachts ist Ruhe: 2 Lösung(en)
     ohne Ziel 4 Nichts geht an Glanzwerbung: 3 Lösung(en)
     ohne Ziel 5 Kontakte bleiben hier: 2 Lösung(en)
     ohne Ziel 6 Was niemand braucht, ist aus: 2 Lösung(en)
     Mitschnitt nach der Lösung: Mo 07:02 Uhrzeit holen; Mo 07:41 Stundenplan laden; Mo 18:00 Erinnerung holen: Mathe; Di 07:40 Stundenplan laden; Di 18:00 Erinnerung holen: Englisch; Do 07:39 Stundenplan laden; Do 18:00 Erinnerung holen: Bio; Fr 20:16 Uhrzeit holen
OK   Umfrage: einzeln je 3 Zeilen, zusammen nur Zeile 3
```

„ohne Ziel“ zeigt, wie viele Lösungen es ohne das jeweilige Ziel gäbe. Ziel 1 ist immer erfüllt und beruhigt nur, die anderen fünf sind für die Eindeutigkeit nötig. Herkunft, Leistungskarten und Prüfbogen sind festgelegte Zuordnungen; ob Kinder sie ebenso eindeutig finden, zeigt erst der Playtest. Die Prüfungen werden als Inhaltstests übernommen (tasks.md, 3.4).

### D19: Abweichungen der Umsetzung

- Abgleich mit `prepare-social-missionen` (1.1): `missionEnd`, `MISSION_ENDS`, `marks`, `dials` und die Dateiaufteilung passen wie in D13. Das Mappenblatt trägt sich in `FOLDER_SHEETS` ein.
- Offen (5.6): `MissionEndText` aus der Vorarbeit zeigt `takeaway` immer ausgeklappt. „Für dein eigenes Handy“ steht deshalb als freiwillig bezeichneter Abschnitt offen im Abschluss. Zugeklappt geht es erst, wenn die Vorarbeit das unterstützt.
- Zwei Rückmeldungen mehr als in D9: „Keine der beiden Zeilen liegt im Zeitfenster“ und „Die Regel braucht zwei verschiedene Tage“, weil die Sätze aus D9 dort falsch wären.
- Pixels Frage zur Umfrage nennt die Datei beim Namen. Eigene Ergänzungen sind die Begrüßung am Gerät, der Betreff „Aushang“ und die Hilfsbeschriftungen `pruef.*`.
- Lexikon: Dass das Klexikon ohne Werbung ist, ließ sich nicht bestätigen. Dort steht jetzt, dass Menschen ehrenamtlich daran schreiben.
- Lesebudget (admin): 899 Wörter bei Planino, 895 und 894 bei den anderen Empfehlungen. Gegenüber D17 kamen Dateiausgaben und Beschriftungen dazu; Pixels Frage nach dem Ort ist dafür um ein Wort kürzer. Der ausgeklappte freiwillige Abschnitt zählt nicht mit.
- Frau Demirs Antwort hat einen Knopf „Gelesen“, und der Abschluss wartet darauf. Sonst sah sie niemand, der sich schon vor der Wahl abgemeldet hatte.
- Umfrage „Ohne Namen“: Falsche Zeilen fallen dauerhaft weg, es kommen also höchstens drei Nachfragen. Nach dem Missionsende blendet `choiceOpen` aus Mission 5 die Knöpfe aus.
- Beim Irrtum steht in der Ansicht „Fehlt eine Zeile? Klick sie im Mitschnitt an.“, solange keine widerlegende Zeile gesammelt ist.
- Nach dem Lösen liegt der Fokus auf dem Ergebnis, weil der Knopf verschwindet.
- „Frag Nyx“: Mission 6 bringt Namen, die Kinder wirklich tragen (Toni). Deshalb gilt ein Figurenname bei Notlagen als „jemand“ und schaltet nichts mehr ab. Der Preis sind einzelne Fehlalarme wie „ich glaube Toni mag Sport“.
- Die Teamseite wird erst in `m6-anmelden` freigeschaltet, wie in Mission 4.

## Risks / Trade-offs

- [Geldweg wirkt wie Mathe-Unterricht] → user ohne Rechnen, sonst glatte Zahlen und Karten. Im Playtest zuerst prüfen.
- [Zeitfenster über Mitternacht überfordern Jüngere] → user bekommt je Vermutung einen Beleg vorgelegt.
- [Schalter durch Ausprobieren lösbar] → bewusst erlaubt, so prüft man Apps wirklich.
- [Verharmlosung oder Angst] → Herr Nowak benennt das Unrecht, danach folgt sofort eine machbare Handlung.
- [Rechtslage ändert sich] → Pflichttext ohne Altersgrenze, Zahl mit Prüfdatum nur an zwei Stellen.
- [Budget knapp: 28 Wörter Reserve] → Texte zuerst schreiben und zählen, dann die Oberfläche bauen.
- [Die Vorarbeit ändert sich noch] → Abgleich ist Aufgabe 1.1.

## Migration Plan

Keine eigene Spielstandversion. Stände der Version 12 ohne Einträge zu Mission 6 bleiben gültig. Reihenfolge der Veröffentlichung: nach Mission 5, vor Mission 7. Rückbau: Beats, Register und App-Eintrag entfernen, aber nur vor der Veröffentlichung, weil Stände mit unbekannten Kennungen danach abgelehnt würden.

## Open Questions

1. Eine neue App „Prüfstand“ (Entwurf) oder Umbau von Pinnwand, Mail und Dateien (D3)? Weicht die Antwort ab, ändern sich D3, die Capability `app-pruefstand` und Gruppe 5 der Aufgaben.

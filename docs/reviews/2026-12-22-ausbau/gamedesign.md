# Gamedesign-Entwurf: Social-Teil (Missionen 5–7)

Stand 2026-12-22. Entwurf, keine Entscheidung. Alle Namen, Firmen, Apps, Zahlen und Geldbeträge sind erfunden. Zeiten und Wortzahlen sind Schätzungen im Stil admin, nicht gemessen. Die Beispieldaten zum Feed-Labor (2.4) und zum Regel-Baukasten (4.4) sind per Skript durchgerechnet.

## 0. Grundidee

Die Missionen 1–4 zeigen: Technik lässt sich durchschauen. Der Social-Teil wendet genau das auf Dinge an, die Kinder täglich benutzen. In jeder Mission wird ein unsichtbares System mit einer echten Hacker-Methode sichtbar gemacht und danach umgebaut:

| Mission | Unsichtbares System | Hacker-Methode | Umbau |
|---|---|---|---|
| 5 Die Endlosschleife | Rangfolge im Feed | Blackbox-Test, Reverse Engineering | eigenen Feed bauen |
| 6 Der Preis von Gratis | Datenabfluss einer Gratis-App | Verkehr des eigenen Testgeräts mitlesen | Abfluss kappen, App läuft weiter |
| 7 Zwischen den Zeilen | Gruppendruck, Maschen, Meldeweg | Mustererkennung, Test eines Meldesystems | Lücke im Meldesystem schließen |

Haltung in allen drei: „Du bist nicht dumm, weil du das nutzt. Profis haben es so gebaut. Jetzt siehst du, wie.“ Wer Apps mag, wird nie vorgeführt.

## 1. Schnitt: drei Missionen

**Empfehlung: drei.** Wunsch A wird zwei Missionen, Wunsch B eine.

- **Warum A teilen?** „Was hält mich fest?“ (Rangfolge, Aufmerksamkeit) und „Was kostet mich das?“ (Daten, Profil, Geschäft) sind zwei Lernziele mit zwei Werkzeugen. Zusammen bräuchten sie zwei neue Kernmechaniken; die Regel erlaubt höchstens eine je Mission. In 900 Wörtern bliebe eine Hälfte Vortrag. Die Brücke ist ein Satz: Mehr Minuten bringen mehr Werbeplätze (M5), Daten machen jeden Platz teurer (M6).
- **Warum B nicht teilen?** Mobbing (viele, offen, Gruppe) und Grooming (eine Person, heimlich, Vertrauen) unterscheiden sich, haben aber denselben Kern: Die einzelne Nachricht wirkt harmlos, erst das **Muster** zeigt das Problem, und der Ausweg ist **melden und Hilfe holen**. Eine reine Grooming-Mission wäre 30 Minuten Bedrohung am Stück. Der Prolog (falsche Nyx) hat das Thema bereits vorbereitet.
- **Zwei Missionen (A, B)** nur, wenn das Budget nicht reicht: dann M5 mit einem gekürzten Datenteil. Das verfehlt den ausdrücklichen Wunsch „nicht ein bisschen beleuchten“.
- **Sollbruchstelle:** Sagt die Fachprüfung oder der Playtest, dass Grooming in M7 zu kurz kommt, wird Beat 5 herausgelöst und zu einer kurzen eigenen Mission (ca. 15 Min.).

### Erlaubnis und das Whistleblower-Motiv

Das Konzept nennt für Mission 5 „Whistleblower:in bei Feedcorp“ als Rahmen. **Als Erlaubnis taugt das nicht:** Wer intern Missstände sieht, darf NEON keinen Zugang zu Firmensystemen schenken. Das bräche Kodex-Punkt 1 und legte nahe: „Hacken ist okay, wenn die anderen böse sind.“ **Als Quelle ist das Motiv stark:** Die Person hat erst intern und dann bei einer offiziellen Stelle gemeldet (Kodex-Punkt 3). NEON bekommt nur, was diese Stelle weitergeben darf. Die Erlaubnis kommt von der Stelle und dem Betreiber des Testlabors. Daraus entsteht die Ethik-Wahl von M5: der Schutz der Quelle.

Die Mission „Glitzerkristalle“ (Bug-Bounty von Feedcorp) bleibt davon unberührt.

## 2. Mission 5 „Die Endlosschleife“ (Feedcorp, Swyp)

### 2.1 Fall und Rahmen

Mo wollte fünf Minuten Swyp schauen, es wurden 47. Mo ist ein **Testkonto**, kein Kind. Die Verbraucherstelle „Klarblick“ will wissen, nach welchen Regeln Swyp Videos auswählt. Feedcorp sagt: „Der Feed zeigt, was du magst.“ Stimmt das?

- **Auftraggeberin:** Frau Brandt, Klarblick (erwachsen).
- **Glaubwürdigkeit:** Große Plattformen müssen Prüfstellen Einblick geben. Feedcorp stellt dafür ein Testlabor mit künstlichen Konten bereit. (Reales Vorbild sind Transparenzpflichten im EU-Recht; genaue Aussage vor Umsetzung fachlich prüfen.)

> **Erlaubt:** im Testlabor `swyp-labor` die drei Testkonten und ihr Protokoll ansehen, Versuche starten, die Regeln nachbauen.
> **Nicht erlaubt:** echte Konten ansehen. Andere Rechner von Feedcorp betreten. Herausfinden, wer die Notiz geschrieben hat.

**Figuren:** Nyx (Auftrag, Einordnung). **Raptor** ist die Fachstimme und mag Swyp selbst: „Ich find Swyp gut. Ich will nur wissen, warum ich nie aufhöre.“ **Jo Hartmann**, Transparenz-Team von Feedcorp, ist ambivalent und hat genau eine Mail: „Niemand wollte Kinder wachhalten. Unsere Zahl hieß Minuten, und die haben wir gesteigert.“ Eine anonyme Quelle erscheint nur als Notiz.

### 2.2 Lernziele

Nach der Mission kann ich …
1. erklären, dass ein Feed Videos nach Punkten sortiert und dass Hinschauen als Signal zählt, auch ohne Like,
2. mit einem fairen Versuch (nur eine Sache ändern) herausfinden, wie ein System entscheidet,
3. erklären, warum der Feed bei Aufregendem landet, ohne dass das jemand „will“ (Rückkopplung),
4. sagen, woran die Firma verdient: Minuten → Werbeplätze → Geld,
5. drei Bauteile nennen, die das Aufhören schwer machen (kein Ende, Autoplay, fehlende Uhr), und je eine Bremse,
6. begründen, warum man eine Quelle schützt.

**Transfer:** … und habe bei einer App, die ich mag, eine Bremse gefunden.

### 2.3 Beats

| # | Beat | Min. | Ziel | Tätigkeit | Aha |
|---|---|---|---|---|---|
| 1 | `m5-auftrag` | 3 | Auftrag und Grenzen verstehen | Mail annehmen, `verbinde swyp-labor` | Auch einen Konzern prüft man nur mit Erlaubnis |
| 2 | `m5-protokoll` | 4 | Mos Abend auswerten | `cat`, `grep` im Protokoll, zwei Zeilen auf die Pinnwand | Mo hat Katzen gelikt, bekommt aber Mutproben |
| 3 | `m5-versuch` | 5 | Welches Verhalten zählt? | im **Feed-Labor** drei Testkonten laufen lassen und vergleichen | Gefolgt zählt gar nicht. Hinschauen schlägt Like |
| 4 | `m5-nachbau` | 5 | **Hack-Moment** | vier Gewichte einstellen, bis der Nachbau alle drei Feeds trifft | „FEED NACHGEBAUT“: Das Geheimnis sind vier Zahlen |
| 5 | `m5-schleife` | 3 | Rückkopplung sehen | eigenen Nachbau fünf Runden laufen lassen, jede Runde von Hand | Niemand hat Mutproben bestellt, die Schleife macht sie groß |
| 6 | `m5-quelle` | 2 | Ethik-Wahl (2.5) | im Chat entscheiden | Eine Datei verrät mehr als ihren Text |
| 7 | `m5-umbau` | 3 | besseren Feed entwerfen | Gewichte und zwei Bremsen für Mo setzen, Folgen lesen | Jede Einstellung hat einen Preis, auch die gute |
| 8 | `m5-bericht` | 4 | melden, Transfer | Bericht mit Belegen, Check, `trennen` | – |
| 9 | `m5-ende` | 1 | Abschluss | ein Overlay | – |

Summe 30 Min. Pausenpunkte nach Beat 3 und 5. An- und Abmelden sind technisch eigene Beats wie in Mission 4.

**Geschätzte Pflichtwörter:** Mail 130, Chat 260, Protokoll und Ausgaben 140, Labor-Beschriftung 90, Handbuch-Kurzfassungen 90, Bericht und Check 130, Overlay 40. Summe ca. 880. Das ist knapp; zuerst fiele Jo Hartmanns Mail in den freiwilligen Teil.

### 2.4 Kernmechanik: das Feed-Labor (neu, K8 „System ausprobieren“)

**Beat 2, Protokoll `mo-abend.log`:**

```
19:02 Katzen     8 von 30 s   like
19:03 Zeichnen  12 von 30 s   like
19:04 Mutprobe  29 von 30 s   -
19:05 Katzen     6 von 30 s   like
19:06 Mutprobe  30 von 30 s   -
19:07 Streit    27 von 30 s   -
...
19:49 Mutprobe  30 von 30 s   -
```

`grep like mo-abend.log` zeigt, was Mo mag. `grep Mutprobe mo-abend.log` zeigt, wo Mo hängen bleibt. Sammelbar sind die passenden Zeilen. Mutproben werden nie beschrieben oder gezeigt, es bleibt beim Wort „Mutprobe“.

**Beat 3, drei Testkonten.** Jedes Verhalten hat vier Stufen (0 aus bis 3 viel). Swyp antwortet mit den obersten vier Themen:

| Thema | Aufreger-Wert | Konto 1: schaut / likt / folgt | Konto 2 | Konto 3 |
|---|---|---|---|---|
| Katzen | 0 | 0 / 3 / 0 | 1 / 0 / 3 | 3 / 3 / 0 |
| Zeichnen | 0 | 3 / 0 / 0 | 1 / 2 / 0 | 2 / 2 / 3 |
| Backen | 0 | 0 / 0 / 3 | 3 / 0 / 0 | 1 / 3 / 3 |
| Fußball | 1 | 1 / 0 / 0 | 2 / 0 / 0 | 0 / 0 / 0 |
| Streit | 2 | 0 / 0 / 0 | 0 / 0 / 0 | 0 / 0 / 0 |
| Mutproben | 3 | 0 / 0 / 0 | 0 / 0 / 0 | 1 / 0 / 0 |

| | Platz 1 | Platz 2 | Platz 3 | Platz 4 |
|---|---|---|---|---|
| Swyp zeigt Konto 1 | Zeichnen | Mutproben | Fußball | Streit |
| Swyp zeigt Konto 2 | Backen | Fußball | Mutproben | Zeichnen |
| Swyp zeigt Konto 3 | Katzen | Mutproben | Zeichnen | Backen |

Lesbar ohne Rechnen: Konto 1 folgt Backen maximal, trotzdem fehlt Backen. Also zählt Folgen nicht. Konto 1 hat Mutproben nie angesehen, trotzdem stehen sie auf Platz 2. Also schiebt etwas anderes: der Aufreger-Wert.

**Beat 4, Nachbau.** Vier Gewichte (Hinschauen, Like, Folgen, Aufreger), je aus / wenig / mittel / viel. Punkte = Summe aus Gewicht mal Wert. Swyps Einstellung: **Hinschauen viel (3), Like wenig (1), Folgen aus (0), Aufreger mittel (2)**.

- Durchgerechnet: Von 256 Einstellungen trifft **genau eine** alle drei Feeds, ohne Punktgleichstand auf den Plätzen. Konto 1 allein lässt 4 zu, Konto 2 und 3 allein je 8.
- **Gegen Raten:** Je Konto erscheint nur „passt“ oder „weicht ab“ samt beiden Listen nebeneinander, kein Prozentwert. Vor dem ersten Lauf legt man für „Folgen“ und „Aufreger“ je eine Beobachtung als Beleg auf die Pinnwand. Der Bericht verlangt diese Belege wieder. Ein abweichender Lauf ist ein Befund, kein Fehlversuch.
- **Rechenhürde:** Das Labor rechnet und zeigt die Punkte des eigenen Nachbaus als Balken **und Zahl**. Man muss vergleichen, nicht multiplizieren.
- **Stile:** Lösung überall gleich. user: „Folgen“ ist nach dem Beleg schon eingestellt, Raptor schlägt den Startpunkt vor. admin: alle vier offen. root: Aufreger-Spalte ist zunächst verdeckt und wird aus Konto 1 erschlossen.
- **Hinweise:** H1 „Such ein Thema, dem ein Konto folgt. Taucht es auf?“ H2 „Konto 1 zeigt: Folgen zählt nicht. Vergleich jetzt Katzen (gelikt) mit Zeichnen (angeschaut).“ H3 nennt die vier Werte mit Begründung, Knopf „Einstellen“ setzt sie.

**Beat 5, Schleife.** Wer etwas Aufregendes sieht, schaut länger hin; das zählt in der nächsten Runde. Ergebnis der Modellrechnung für Mo, zehn Videos je Runde:

| Runde | Swyps Einstellung: Aufreger-Videos | Minuten | „Like- und Folge-Feed“: Aufreger-Videos | Minuten |
|---|---|---|---|---|
| 1 | 3 von 10 | 20 | 0 | 11 |
| 2 | 5 | 24 | 0 | 11 |
| 3 | 7 | 29 | 0 | 11 |
| 4 | 7 | 29 | 0 | 11 |
| 5 | 9 | 34 | 0 | 11 |

Der Vergleichsfeed nutzt Hinschauen 1, Like 2, Folgen 3, Aufreger 0. Die Minuten sind Modellwerte. Raptor: „Mehr Minuten, mehr Werbeplätze. Damit verdient Swyp.“ Die Simulation läuft **nie von selbst**: Es gibt einen Knopf „Nächste Runde“ und nach Runde 5 ein Ende. Feeds erscheinen als Textlisten, nie als scrollbares Videobild. So führt das Spiel die Mechanik vor, ohne sie einzusetzen.

**Beat 7, Umbau.** Kein richtig oder falsch, eine Einstellung genügt. Zwei von vier Bremsen wählen: Ende nach zehn Videos, Autoplay aus, Uhr sichtbar, „Zeig mir weniger davon“. Das Labor zeigt drei Zeilen: Minuten, was Mo danach sagt, was es Feedcorp kostet (beim Vergleichsfeed nach fünf Runden „zwei Drittel weniger Minuten, also weniger Werbeplätze“). Der eigene Feed bekommt keinen Punktwert. Wer Swyps Werte lässt, liest nüchtern, was dann passiert.

### 2.5 Ethik-Wahl: die Quelle

Im Laborordner liegt `notiz-intern.txt`. Der Text ist anonym. Die Eigenschaften der Datei nennen aber unter „Autor“ ein Kürzel und die Abteilung. Klarblick hat das übersehen. Nyx fragt: „Unser Bericht wäre stärker mit einem Namen. Was machen wir?“

- (a) **Kürzel in den Bericht schreiben, dann glaubt man uns.** Verlockend. Wird nicht ausgeführt: „Die Person hat Mut gezeigt. Ihr Name gehört ihr.“ Danach (b) oder (c). Kein Fehlversuch.
- (b) **Kürzel entfernen und Klarblick Bescheid geben.** Sicher, der Bericht hat ein Argument weniger.
- (c) **Klarblick bitten, die Quelle zu fragen.** Dauert länger, vielleicht sagt sie Nein.

**Bleibende Folge:** Bei (b) steht im Bericht „Quelle geschützt“, bei (c) antwortet die Quelle in der Schlussmail mit einem Satz: „Danke, dass ihr gefragt habt. Ohne Namen, bitte.“ Nyx erinnert in M6 mit einer Zeile.

### 2.6 Bericht, Transfer, root

- **Bericht an Frau Brandt:** Funde: Hinschauen zählt am meisten ✔, Folgen zählt nicht ✔, Aufregendes bekommt Extrapunkte ✔. Ablenker: „Swyp hört über das Mikrofon mit“ (Rückmeldung: „Dafür haben wir keinen Beleg. Hinschauen reicht.“) und „Mo ist selbst schuld“ (Haltung, Raptor antwortet). Empfehlungen: Folgen soll zählen ✔, Ende und Uhr einbauen ✔, verlockend: „Swyp verbieten“ (Haltung: „Darüber entscheiden andere. Wir liefern Belege.“).
- **Check für dich:** „Schau bei einer App, die du magst: Hat sie ein Ende? Spielt sie von selbst weiter? Siehst du die Uhr?“ · „Schätz, wie lange du heute drin warst, und schau dann in den Einstellungen nach. Kein Grund, dich zu schämen, die Zahl ist nur für dich.“ · „Stell eine Bremse ein, wenn du magst.“ Nichts wird eingegeben oder gespeichert.
- **root-Challenge `viertes-konto`:** Ein viertes Testkonto mit gegebenem Verhalten. Vor dem Lauf die obersten vier Themen voraussagen und in Reihenfolge bringen.

## 3. Mission 6 „Der Preis von Gratis“

### 3.1 Fall und Rahmen

Die Schülervertretung möchte „Planino“ für die ganze Schule empfehlen, einen hübschen Gratis-Stundenplan. Frau Demir (bekannt aus Mission 2) fragt: „Gratis ist gut. Aber wovon lebt die Firma?“

- **Auftraggeberin:** Frau Demir, gemeinsam mit Herrn Nowak, dem Datenschutzbeauftragten der Schule.
- **Gegenstand:** `test-handy`, ein Gerät der Schule, auf dem eine Woche lang das erfundene Profil **Toni Test** lief. Das Gerät schreibt mit, was es verschickt.

> **Erlaubt:** den Mitschnitt vom `test-handy` lesen. Berechtigungen auf dem `test-handy` ändern. Die Auskunft lesen, die Planino zum Testprofil geschickt hat.
> **Nicht erlaubt:** Server von Planino oder anderen Firmen betreten. Geräte oder Konten von Schüler:innen ansehen. Echte Daten eingeben.

**Figuren:** **Pixel** (Netzwerke) ist die Fachstimme. **Planino** ist ein kleines Team, kein Monster. Die Antwort der Firma lautet: „Werbung bezahlt unsere Server.“ Der Werbevermittler „Glanzwerbung“ gehört zu Feedcorp; das steht in einer Zeile im Mitschnitt und ist die einzige Verbindung zu M5.

### 3.2 Lernziele

Nach der Mission kann ich …
1. erklären, wie man bei Gratis-Diensten mit Daten und Aufmerksamkeit bezahlt,
2. zeigen, dass mehrere harmlose Datenpunkte zusammen etwas Privates verraten,
3. Berechtigungen danach prüfen, ob die App sie für ihre Aufgabe braucht,
4. erklären, dass ich mit meinem Adressbuch auch Daten anderer weitergebe,
5. sagen, dass Abschalten nur für die Zukunft wirkt und man Auskunft und Löschung verlangen kann,
6. eine App mit drei Fragen bewerten: **Wer verdient hier woran? Was will sie wissen, und braucht sie das? Was hält mich fest?**

**Transfer:** … und habe bei einer App eine Berechtigung angesehen und bewusst entschieden.

### 3.3 Beats

| # | Beat | Min. | Ziel | Tätigkeit | Aha |
|---|---|---|---|---|---|
| 1 | `m6-auftrag` | 3 | Auftrag, Grenzen | Mail annehmen, `verbinde test-handy` | – |
| 2 | `m6-mitschnitt` | 5 | Wohin funkt die App? | `cat`, `grep` im Mitschnitt, Empfänger sammeln | Nachts um 3 sendet ein Stundenplan den Standort |
| 3 | `m6-profil` | 6 | Was verrät das über Toni? | auf der Pinnwand Datenpunkte zu Schlüssen verbinden | Kein Punkt ist geheim, zusammen kennt man Toni |
| 4 | `m6-preis` | 3 | Wer verdient woran? | Auskunft lesen, Geldweg aus vier Karten legen | Verkauft wird nicht die App, sondern der Zugang zu Toni |
| 5 | `m6-kappen` | 5 | **Hack-Moment** | Berechtigungen ändern, Testtag laufen lassen | „ABFLUSS GESTOPPT“: Leitungen verstummen, die App läuft weiter |
| 6 | `m6-wahl` | 2 | Ethik-Wahl (3.5) | im Chat entscheiden | Jede gute Lösung kostet jemanden etwas |
| 7 | `m6-bericht` | 5 | melden, Transfer | Bericht, Löschung verlangen, Check, `trennen` | Was weg ist, holt kein Schalter zurück |
| 8 | `m6-ende` | 1 | Abschluss | ein Overlay | – |

Summe 30 Min., Pausenpunkte nach Beat 3 und 5. **Geschätzte Pflichtwörter** ca. 850 (Mail 130, Chat 240, Mitschnitt und Auskunft 180, Karten und Schalter 90, Handbuch 80, Bericht und Check 130).

### 3.4 Kernmechaniken

Neue Mechanik ist der **Berechtigungs-Schaltkasten** (Variante von K8). Terminal, Pinnwand und Kombinieren sind bekannt.

**Beat 2, `mitschnitt.log` (Auszug):**

```
Mo 07:41  planino.example          stundenplan laden
Mo 07:41  glanzwerbung.example     werbe-id 7f3a, standort Haltestelle Lindenweg
Mo 16:30  glanzwerbung.example     werbe-id 7f3a, standort Schwimmbad
Di 03:12  glanzwerbung.example     werbe-id 7f3a, standort Lindenweg 
Di 03:13  glanzwerbung.example     bildschirm an
Mi 16:30  glanzwerbung.example     werbe-id 7f3a, standort Schwimmbad
Mi 19:05  planino.example          kontakte hochladen (84)
Do 02:58  glanzwerbung.example     bildschirm an
```

`grep glanzwerbung mitschnitt.log` trennt, was die App braucht, von dem, was abfließt. Alle Orte sind ohne Stadt und erfunden.

**Beat 3, Profil-Puzzle.** Neun Datenpunkte, drei gesuchte Schlüsse. Ein Schluss gilt nur mit **genau den Zeilen, die ihn belegen**:

| Schluss | Belege | Naheliegender Irrtum |
|---|---|---|
| Toni wohnt am Lindenweg | Standort nachts, Standort morgens | Schwimmbad (nur nachmittags) |
| Toni hat montags und mittwochs Training | Schwimmbad Mo 16:30, Mi 16:30 | eine Zeile reicht nicht („einmal ist Zufall“) |
| Toni schläft gerade schlecht | Bildschirm an Di 3:13, Do 2:58 | – |

Nicht belegbar und als Ablenker wählbar: „Toni ist schlecht in Mathe“, „Toni ist reich“. Rückmeldung: „Dafür fehlt ein Beleg. Firmen raten hier trotzdem manchmal.“ Damit lernt man auch, dass Profile falsch sein können. Durchklicken hilft kaum, weil Schluss und Belege zusammen passen müssen; die Rückmeldung nennt das fehlende Merkmal („Ein Ort am Tag sagt noch nichts über die Nacht“), nie den Treffer.

Hinweise: H1 „Wo ist ein Mensch nachts?“ H2 „Vergleich die Zeilen kurz nach 3 Uhr und um 7:41.“ H3 nennt Zeilen und Schluss.

**Beat 4, Geldweg.** Vier Karten in Reihenfolge legen: Toni nutzt Planino → Planino schickt Daten an Glanzwerbung → Glanzwerbung sortiert Toni in „abends wach, sportlich“ → Firmen zahlen, um genau solche Leute zu erreichen. Die Auskunft liefert die Belege, u. a.: „Weitergegeben an: 14 Partner“. Kein erfundener „Wert pro Kind“, weil solche Beträge leicht als Tatsache hängen bleiben.

**Beat 5, Schaltkasten.** Sechs Berechtigungen. Nach jeder Änderung startet man selbst „Testtag“ und sieht zwei Listen: Was die App noch kann, was noch abfließt.

| Berechtigung | Stufen | Braucht die App dafür | Abfluss |
|---|---|---|---|
| Mitteilungen | aus / an | Erinnerung an Hausaufgaben | – |
| Standort | aus / beim Benutzen / immer | nichts (Raumplan geht auch von Hand) | Wohnort, Training |
| Kontakte | aus / an | nichts | 84 Menschen, die nie gefragt wurden |
| Werbe-ID | aus / an | nichts | verbindet Toni über Apps hinweg |
| Hintergrund-Aktivität | aus / an | nichts | Schlafzeiten |
| Mikrofon | aus / an | nichts (Sprachnotiz ist freiwillig) | im Mitschnitt nie benutzt |

Ziel laut Auftrag: **Stundenplan und Erinnerungen gehen, sonst fließt nichts ab.** Lösung: Mitteilungen an, Rest aus. „Alles aus“ scheitert sichtbar an der Erinnerung; „Standort nur beim Benutzen“ schickt morgens noch die Haltestelle. Ausprobieren ist hier die Methode und zählt nie als Fehlversuch. Weil man die Lösung durch Probieren finden kann, verlangt der Bericht die Begründung: zu jeder ausgeschalteten Berechtigung die passende Mitschnitt-Zeile (Mikrofon: „kein Beleg“).

Das Mikrofon ist absichtlich der leere Fall: Es räumt mit der verbreiteten Annahme auf, Apps müssten heimlich mithören.

**Hack-Moment:** Eine Leitung nach der anderen wird still, das Profil auf der Pinnwand verliert Zeile um Zeile, der Stundenplan bleibt. Danach sagt Pixel: „Ab heute. Was schon weg ist, hat Glanzwerbung noch.“ Das führt zur Löschung im Bericht.

### 3.5 Ethik-Wahl: Was empfiehlst du der Schule?

Hier gibt es **drei vertretbare Wege ohne Kodexbruch**, jeder mit Preis:

- (a) **Planino mit Merkblatt „So stellst du es ein“.** Kostet nichts, aber nicht alle lesen Merkblätter.
- (b) **Bezahl-App ohne Werbung, 2 Euro im Jahr.** Datensparsam, aber nicht alle können oder wollen zahlen.
- (c) **Papierplan, bis Planino nachbessert.** Sicher, aber unbequem, und viele nutzen Planino schon privat.

Nyx bewertet nicht, sondern nennt den Preis und wie man ihn abfedert. **Bleibende Folge:** Die Empfehlung steht im Bericht, Frau Demir setzt sie um, und in M7 hängt der passende Aushang im Hintergrundtext der Schule.

### 3.6 Bericht, Transfer, root

- **Bericht:** Funde mit Belegen (Standort nachts, Kontakte, Weitergabe). Empfehlungen: Löschung der Testdaten verlangen ✔, Berechtigungen vorab prüfen ✔, dazu die gewählte Lösung. Verlockende Haltungs-Option: „Glanzwerbung mit falschen Daten fluten“ entfällt, weil M4 sie schon hatte. Stattdessen: „Allen verbieten, Planino privat zu nutzen“ (Frau Demir: „Das entscheiden die Familien.“).
- **Check für dich:** „Öffne auf deinem Gerät die Berechtigungen einer App. **Nur ansehen.** Braucht sie das für ihre Aufgabe?“ · „Beim Handy der Familie: gemeinsam mit einer erwachsenen Person.“ · „Die drei Fragen passen auf jede App. Auch auf dieses Spiel: Es kostet nichts, zeigt keine Werbung und speichert nur auf deinem Gerät.“ Kein Feld, keine Auswahl welcher App.
- **root-Challenge `anonym`:** `umfrage-anonym.txt` enthält keine Namen, aber die Werbe-ID 7f3a. Mit `cat umfrage-anonym.txt | grep 7f3a` finden und begründen: „Ohne Namen“ heißt nicht „anonym“.

## 4. Mission 7 „Zwischen den Zeilen“

### 4.1 Fall und Rahmen

Eine Schule baut eine digitale **Meldestelle**. Wer in einer Gruppe Ärger hat oder komische Nachrichten bekommt, soll dort Hilfe finden. Bevor sie startet, soll NEON sie testen: Erkennt sie Probleme? Kommt eine Meldung bei der richtigen Person an, und nur dort?

- **Auftraggeberin:** Frau Petrovic, Schulsozialarbeiterin.
- **Alle Fälle sind ausgedacht.** Das Team hat Übungsgruppen geschrieben. Es wäre unglaubwürdig und falsch, wenn eine Fachkraft Jugendlichen echte Notlagen vorlegt. Der Einsatz bleibt trotzdem echt: „Wenn sie Fehler hat, merkt es sonst zuerst ein Kind, das Hilfe braucht.“

> **Erlaubt:** die Übungsgruppen und Übungsmeldungen lesen. Regeln der Meldestelle testen und ändern. Testmeldungen abschicken.
> **Nicht erlaubt:** echte Gruppen oder Konten ansehen. Absender:innen suchen oder anschreiben. Sich als jemand anderes ausgeben.

**Figuren:** **Kiwi** testet mit. **Pixel** hat eine einzige persönliche Zeile: „In meiner alten Gruppe war ich mal dran. Ich hab’s meiner Tante gezeigt. Danach war es nicht sofort gut, aber ich war nicht mehr allein.“ **Robin** ist eine Übungsfigur und bekommt eine Stimme, keinen Zusammenbruch.

**Einstiegskarte (Pflicht, kurz):** „In dieser Mission geht es um Gemeinheiten in Gruppen und um Erwachsene, die Kinder im Netz austricksen. Alles ist ausgedacht. Du kannst jederzeit Pause machen oder die Mission überspringen. Hilfe: 116 111.“ Der Knopf **„Hilfe & Reden“** ist in der ganzen Mission sichtbar, unabhängig von den Spielhinweisen. Überspringen hat keine Folge für Mappe und spätere Missionen.

### 4.2 Lernziele

Nach der Mission kann ich …
1. Mobbing von Streit und Spaß unterscheiden: **viele gegen eine Person, einseitig, immer wieder**,
2. erklären, warum Wortfilter Mobbing oft nicht finden und am Ende Menschen hinschauen müssen,
3. sagen, dass Schweigen keine Zustimmung ist,
4. eine Grooming-Masche an ihren Schritten erkennen: Schmeicheln → Geheimnis → Kanalwechsel → Forderung,
5. die Schritte nennen: **nicht antworten, sichern, blockieren und melden, mit einer erwachsenen Person reden**,
6. sagen, dass die betroffene Person nie schuld ist und dass Hilfeholen kein Petzen ist.

**Transfer:** … und kenne drei Menschen oder Stellen, an die ich mich wenden würde.

### 4.3 Beats

| # | Beat | Min. | Ziel | Tätigkeit | Aha |
|---|---|---|---|---|---|
| 1 | `m7-auftrag` | 3 | Rahmen, Einstiegskarte | Mail annehmen, `verbinde meldestelle-test`, App „Meldestelle“ öffnen | Man testet Hilfe, bevor jemand sie braucht |
| 2 | `m7-wortfilter` | 3 | Reicht ein Schimpfwort-Filter? | Regel auf sechs Übungsgruppen laufen lassen | Er schlägt beim Spaß an und übersieht Robin |
| 3 | `m7-muster` | 5 | bessere Regel bauen | Bausteine kombinieren, Treffer prüfen | Nicht das Wort zählt, sondern wer gegen wen |
| 4 | `m7-hinschauen` | 3 | verbleibenden Fehlalarm klären | markierte Gruppen lesen, eine freigeben | Kein Filter ersetzt Hinschauen |
| 5 | `m7-masche` | 5 | Übungsmeldungen vergleichen | `grep` nach gleichen Sätzen, vier Schritte belegen | Drei „neue Freunde“, ein Text: Das ist ein Skript |
| 6 | `m7-wahl` | 2 | Ethik-Wahl (4.5) | im Chat entscheiden | Hilfe braucht Tempo und Mitsprache |
| 7 | `m7-leck` | 4 | **Hack-Moment** | Testmeldung schicken, Zustellung prüfen, Lücke schließen | Die Meldestelle hätte Robin verraten |
| 8 | `m7-bericht` | 4 | melden, Transfer | Bericht, Schritte ordnen, Check | – |
| 9 | `m7-ende` | 1 | Abschluss | ein Overlay, kein Jubel-Effekt | – |

Summe 30 Min., ohne Reserve. Pausenpunkte nach Beat 4 und 6. **Geschätzte Pflichtwörter** ca. 900 (Mail und Karte 160, Chat 240, Übungsgruppen 200, Meldungen 90, Handbuch 80, Bericht und Check 130). Das ist die engste Mission.

### 4.4 Kernmechaniken

**Beats 2–4, Regel-Baukasten (neu).** Man bewertet keine Einzelnachricht im Quiz, sondern baut eine Regel und lässt sie laufen. Sechs Übungsgruppen mit je höchstens sechs sichtbaren Kurznachrichten; die Zählwerte stehen daneben als Tabelle und gelten für den ganzen Verlauf, nicht nur für den Ausschnitt:

| Gruppe | Schimpfwörter | Personen gegen eine | Nachrichten an sie | einseitig | bittet aufzuhören | Tatsächlich |
|---|---|---|---|---|---|---|
| G1 Kicken am Samstag | 6 | 4 | 6 | nein | nein | Spaß, alle teilen aus |
| G2 7b inoffiziell | 0 | 5 | 9 | ja | ja | **Mobbing gegen Robin** |
| G3 Referat Bio | 3 | 1 | 3 | nein | ja | Streit, wird geklärt |
| G4 Umfragen | 0 | 4 | 5 | ja | nein | **Mobbing, Robin schweigt** |
| G5 Pssst, Ela! | 0 | 5 | 8 | ja | nein | Überraschungsparty |
| G6 Erinnerungen | 0 | 1 | 6 | ja | nein | Bitte ans Buch denken |

Beispiel G2, ohne ein einziges Schimpfwort:

```
Can:   Robin kommt auch? 
Jule:  dann komm ich nicht lol
Can:   +1
Robin: könnt ihr das lassen
Mats:  oh nein, robin ist wieder sensibel
Jule:  [Robin wurde entfernt]
```

Bausteine: „enthält Schimpfwort“, „mindestens 4 Personen gegen eine“, „mindestens 5 Nachrichten“, „einseitig“, „bittet aufzuhören“. Alle gewählten müssen zutreffen. Durchgerechnet:

- „Schimpfwort“ meldet G1 und G3 und übersieht beide echten Fälle.
- „Bittet aufzuhören“ meldet G3 und übersieht G4. Wer schweigt, fällt durchs Raster.
- **Keine Kombination ist fehlerfrei.** Die beste ist „mindestens 4 Personen“ **und** „einseitig“ (mit oder ohne „mindestens 5 Nachrichten“): Sie findet G2 und G4 und meldet zusätzlich G5.

Ziel des Beats: kein echter Fall übersehen, höchstens ein Fehlalarm. Danach (Beat 4) liest man die drei gemeldeten Gruppen, gibt G5 frei und belegt für G2 und G4 je eine Zeile, die zeigt, dass es einseitig ist. Diese Belege stehen im Bericht. Weil die Belege nötig sind, reicht Durchklicken der Bausteine nicht.

Hinweise: H1 „Schau, was G2 und G4 gemeinsam haben und G1 nicht.“ H2 „In G1 teilen alle aus. In G2 nur die anderen.“ H3 nennt die Bausteine, Knopf „Einsetzen“.

Für Mobbing gibt es keine Punkte, keinen Zähler „gefundene Fälle“ und keinen Neon-Effekt. Kiwi nach Beat 4: „Zwei Gruppen, eine Person. Für Robin ist das jeden Tag.“

**Beat 5, die Masche.** `uebungsmeldungen.txt`, von drei Übungsfiguren gemeldet:

```
A  luna_malt    du zeichnest echt krass gut, besser als alle hier
A  luna_malt    das bleibt unter uns, ok?
A  luna_malt    schreib mir lieber woanders, hier nervt’s
B  trainer_tim  du bist viel weiter als die anderen im Team
B  trainer_tim  das bleibt unter uns, ok?
B  trainer_tim  schick mal ein Foto von dir
C  nico_zockt   ich schenk dir den Skin
C  nico_zockt   das bleibt unter uns, ok?
C  nico_zockt   sonst sag ich deinen Eltern, dass du zockst
D  oma_heidi    Sonntag Kuchen? Bring ein Foto vom Hund mit!
```

`grep unter uebungsmeldungen.txt` liefert drei Namen mit wortgleichem Satz. Kiwi: „Drei Profile, ein Text. Das ist kein Zufall, das ist ein Skript. Wer darauf reinfällt, ist nicht dumm. Es ist geübt.“ Danach belegt man die vier Schritte mit je einer Zeile: Schmeicheln oder Schenken, Geheimnis, Kanalwechsel, Forderung oder Druck. D ist der Gegenfall: Auch „Foto“ allein beweist nichts.

Hinweise: H1 „Such einen Satz, der mehrfach vorkommt.“ H2 „Welche Bitte steht bei A, B und C gleich?“ H3 nennt den Befehl als Chip.

Grenzen des Inhalts: Bitte um „ein Foto“ ist die äußerste Forderung. Keine sexuellen Inhalte, keine Treffen, keine Folgen für die Figuren. Es wird **kein** Profil enttarnt und keine Falle gestellt; wer das im Chat oder Terminal versucht, liest den Scope. Technischer Hinweis: `grep` trennt heute an Leerzeichen, `grep "unter uns"` funktioniert also nicht. Der Weg ist deshalb auf ein einzelnes Wort ausgelegt. `grep` braucht außerdem eine Anmeldung an einem Gerät; Beat 1 enthält daher `verbinde meldestelle-test`, Beat 8 `trennen`.

**Beat 7, das Leck.** Man schickt als Übungsfigur Robin eine Testmeldung und liest `zustellung.log`:

```
15:52  meldung 7  von robin
15:52  -> petrovic          zugestellt
15:52  -> gruppe G2         "Robin hat diese Gruppe gemeldet"
```

Ein gut gemeinter Automatismus („Gruppe informieren“) verrät die meldende Person genau den Leuten, vor denen sie Schutz sucht. Man prüft mit dem Umschalter „Ansicht als: Robin / Gruppe G2 / Frau Petrovic“, was wer sieht, findet die Einstellung, schaltet sie ab und schickt eine **zweite Testmeldung**. Erst wenn das neue Protokoll nur `petrovic` nennt, ist die Lücke zu: „LÜCKE GESCHLOSSEN“. Das ist echte White-Hat-Arbeit: Lücke finden, beheben, nachtesten.

Gegen Raten: Vor dem Umschalten markiert man die verräterische Zeile. Es gibt vier Automatismen (Eingangsbestätigung an Robin, Kopie an Frau Petrovic, Gruppe informieren, Vertretung bei Abwesenheit). Wer den falschen abschaltet, sieht im nächsten Test, was dadurch fehlt, zum Beispiel erfährt Robin nicht, dass die Meldung ankam.

### 4.5 Ethik-Wahl: Wer entscheidet, was nach der Meldung passiert?

Frau Petrovic fragt, wie die Meldestelle bei **Gruppen-Ärger** voreingestellt sein soll:

- (a) **Erst mit Robin reden, dann handeln.** Robin behält die Kontrolle, es dauert länger.
- (b) **Sofort die Klassenleitung einschalten.** Schnell, aber Robin könnte überrumpelt sein.
- (c) **Namen der Fiesen in der Schule aushängen.** Verlockend. Kiwi: „Dann sind wieder viele gegen eine Person. Nur andersrum.“ Danach (a) oder (b).

(a) und (b) sind gleichwertig. Fest steht und wird gesagt: Bei Masche, Drohung oder Gefahr wird **immer sofort** eine erwachsene Person eingeschaltet, das steht nicht zur Wahl. **Bleibende Folge:** Der Begrüßungstext der Meldestelle ändert sich („Wir reden zuerst mit dir“ bzw. „Wir handeln noch am selben Tag“) und bleibt lesbar.

### 4.6 Bericht, Transfer, root

- **Bericht:** Funde: Wortfilter übersieht Mobbing ✔, Meldung wurde an die Gruppe verraten ✔, gleicher Text von drei Profilen ✔. Ablenker: „G1 ist Mobbing“. Haltungs-Option: „Mit einem falschen Profil zurückschreiben“ (Nyx: „Das machen nur Profis bei der Polizei.“). Danach die vier Schritte in Reihenfolge bringen; „sichern“ vor „blockieren“ wird begründet, weil Nachrichten sonst weg sein können. Zum Sichern gehört immer: bei Fotos ohne Kleidung nichts speichern oder weiterleiten, sofort eine erwachsene Person holen. Ob dieser Satz ins Spiel oder nur in Handbuch und Erwachsenenseite gehört, entscheidet die Fachprüfung.
- **Check für dich:** „Denk an drei Menschen, denen du so etwas zeigen würdest. Nur im Kopf, wir fragen nicht nach.“ · „Schau nach, wo man in deinem Messenger meldet und blockiert.“ · „Siehst du, dass jemand dran ist? Eine private Nachricht ‚Alles ok bei dir?‘ hilft mehr als ein Held in der Gruppe.“ · „Hast du selbst mal mitgemacht? Aufhören und Entschuldigen geht immer.“ · Nummer gegen Kummer 116 111, juuuport.de.
- **root-Challenge `leise`:** Eine siebte Übungsgruppe, in der niemand schreibt, aber jemand viermal entfernt und wieder hinzugefügt wird. Aus dem Protokoll zeigen, dass auch das ein Muster ist.

### 4.7 Mission 7 vor Veröffentlichung

Fachliche Prüfung durch eine Beratungs- oder Medienpädagogik-Stelle ist **Voraussetzung**, nicht Kür. Dazu gehören: Einstiegskarte, Schrittfolge, Umgang mit Bildern, rechtliche Aussagen, Reaktion betroffener Kinder. Der Playtest läuft hier nur mit Absprache mit den Eltern und einem Nachgespräch.

## 5. Leitplanken für alle drei

| Leitplanke | Umsetzung |
|---|---|
| Keine Suchtmechanik | Simulationen nur auf Knopfdruck, festes Ende, keine Scroll-Feeds, keine Serien, keine Zähler „noch x“ |
| Keine echten Marken | Swyp, Planino, Glanzwerbung, Klarblick; Domains nur `.example`; Inhaltstest wie in M3 und M4 |
| Keine echten Daten | Kein Freitextfeld in den neuen Apps. Checks sind Vorschläge ohne Eingabe und ohne „erledigt“-Speicher |
| Kein Punktesammeln am Opfer | Kein Zähler, kein Effekt bei Mobbing und Masche. Der Hack-Moment gehört der geschlossenen Lücke |
| Keine Sackgassen | Drei Hinweisstufen je Rätsel, H3 mit Knopf. Alle Einstellungen rücksetzbar. Erkunden zählt nie als Fehlversuch |
| Tastatur, Screenreader | Schalter und Gewichte als Radiogruppen bzw. native Regler mit Wertnamen; Feeds und Zuflüsse als Listen und Tabellen; Karten ordnen mit „nach oben / nach unten“, nie nur Ziehen; Ergebnis als ein Satz in der Live-Region („Konto 1 passt, Konto 2 weicht ab“); nichts nur über Farbe |
| Bewegung | Bei „Effekte aus“ oder `prefers-reduced-motion` steht das Ergebnis sofort da |
| Lösungen je Stil | in user, admin und root gleich; Stil ändert Hinweise und Vorbelegung |

## 6. Fortschritt nach Rang Neon

Befund: Rang Neon hängt fest an Mission 4 (`rank.milestone.4`, `end.title.4`). Dass die Geschichte „bis hierhin“ zu Ende ist, steht in der Spec `progression` und in der Aufgabenanzeige (`task.end`). Das Overlay selbst sagt heute nur noch: „Über ‚Mission wählen‘ spielst du jede Mission noch einmal.“ Wer Mission 4 beendet hat, würde nach dem Update ohne Zutun in Mission 5 weiterrücken.

**Option A: Auftragsmappe (Empfehlung).** Neon bleibt der letzte Rang. Jede weitere Mission legt eine Seite in die Mappe: Fall, eigene Entscheidung, neues Werkzeug, drei Sätze „Das kann ich jetzt“. Sie ist Rückblick, kein Sammelalbum: keine leeren Plätze, keine Prozentzahl. Nyx sagt es in M5 offen: „Mehr als Neon gibt es nicht. Ab jetzt zählt nicht der Rang, sondern was du kannst.“ Das passt inhaltlich: Eine Mission über Belohnungsschleifen sollte nicht mit einem Rang belohnen. Kosten: ein Abschluss-Effekt ohne Rang und eine kleine Ansicht. In der kleinsten Fassung reicht das Overlay, die Ansicht folgt später.

**Option B: Rolle statt Rang.** Nach M7 übernimmt man auf der Teamseite ein Fachgebiet („Feeds“, „Daten“, „Miteinander“) und hilft einer neuen Person mit einem Satz. Stark als Lernen durch Erklären, braucht aber neue Inhalte. Guter späterer Zusatz zu A.

**Option C: Ränge neu verteilen oder sechster Rang.** Abgelehnt: Neon nachträglich wegzunehmen entwertet Erreichtes, ein Rang über Neon ist genau das „Noch eins“, das M5 kritisiert.

**Folge für den Übergang:** Nach M4 beginnt M5 nicht mit einem leuchtenden Hinweis, sondern wie bisher mit einer ruhig wartenden Mail. `task.end` und die Spec wandern an das Ende der jeweils letzten Mission. Die Regeln „kein bald, kein Teaser“ gelten weiter.

## 7. Reihenfolge und Verhältnis zum Konzept

| Neu | Bisher im Konzept | Änderung |
|---|---|---|
| 5 Die Endlosschleife | 5 | Tracking wandert in Mission 6; Whistleblower:in ist Quelle, nicht Erlaubnis |
| 6 Der Preis von Gratis | – | neu |
| 7 Zwischen den Zeilen | – | neu |
| 8 Glitzerkristalle | 6 | kann den Aufbau des Feed-Labors weiternutzen (Gewichte → Wahrscheinlichkeiten) |
| 9 Automatisieren | 7 | unverändert |
| 10 Die Assistenz | 8 | unverändert; M5 und M7 bereiten „Maschine entscheidet“ vor |
| 11 Finale | 9 | unverändert; Quellenschutz aus M5 ist eine Vorstufe |

**Warum M5 vor M6 vor M7?** M5 hat das stärkste neue Spielzeug und das geringste Risiko. M6 erklärt das Geschäft dahinter. M7 braucht am meisten Reife, Vertrauen zu den Figuren und die Fachprüfung. Jede Mission bleibt über die Missionsauswahl einzeln spielbar; Rückbezüge sind einzelne Zeilen, die ohne Flag entfallen.

### Kleinster sinnvoller Ausbau

1. **Sofort, ohne Mission:** Lexikon-Artikel „Cybermobbing“ und „Cybergrooming“ mit Schrittfolge und Hilfestellen. Heute ist Cybergrooming nur ein Begriff im Phishing-Artikel. Das hilft unabhängig davon, wann M7 fertig wird. Die Fachprüfung für M7 parallel anstoßen.
2. **Vor dem Bauen:** Beat 3 und 4 von M5 auf Papier mit zwei bis drei Kindern um 10 Jahre. Frage: Leiten sie „Folgen zählt nicht“ selbst ab?
3. **Erster Ausbau: Mission 5** als eigener Change, mit Abschluss ohne Rang, ohne Mappen-Ansicht. Notfalls ohne root-Challenge und ohne Jo Hartmanns Mail. Nicht streichbar sind Versuch, Nachbau und Schleife.
4. Danach M6, danach M7.

Wer dem Wunsch B Vorrang gibt, kann M7 vorziehen; sie hängt inhaltlich nicht von M5 und M6 ab, wohl aber von der Fachprüfung.

## 8. Schwächste Stellen

1. **Mission 7 insgesamt.** Mobbing, Grooming, Meldeweg und Ethik in 30 Minuten und 900 Wörtern sind zu viel auf Kante genäht. Der Test-Rahmen schützt, kann aber gefühllos wirken: Man optimiert eine Regel, während es um Robin geht. Gegenmittel sind Kiwis und Pixels Zeilen und der fehlende Jubel. Ob das reicht, zeigt erst der Playtest.
2. **Der Nachbau in Mission 5** ist für 10-Jährige womöglich zu abstrakt. Rückfallebene: zwei Gewichte statt vier.
3. **Schaltkasten in Mission 6** ist durch Probieren lösbar. Der Lerngehalt hängt an den verlangten Belegen; fühlen die sich nach Hausaufgabe an, kippt der Beat.
4. **Drei neue Bediengeräte** (Feed-Labor, Schaltkasten, Meldestelle) sind viel Oberfläche. Sie sollten einen gemeinsamen Baustein teilen: Einstellungen, Knopf „Laufen lassen“, Ergebnis als Tabelle.
5. **Alle Dauer- und Wortangaben sind geschätzt.** Rechtliche Aussagen (Transparenzpflicht, Auskunft, Löschung, Strafbarkeit) sind vor Umsetzung zu prüfen.

## 9. Entscheidungsfragen

1. **Schnitt:** drei Missionen wie vorgeschlagen, oder Grooming von Anfang an als eigene vierte Mission?
2. **Reihenfolge:** Mission 5 zuerst (Empfehlung), oder Mission 7 vorziehen und die Fachprüfung abwarten?
3. **Rahmen Mission 7:** ausgedachte Übungsfälle (Empfehlung), oder ein „echter“ Fall in der Spielwelt mit mehr Wucht und mehr Risiko?
4. **Fachprüfung:** Gibt es Kontakt zu einer Beratungsstelle oder Schulsozialarbeit? Ohne Prüfung sollte M7 nicht erscheinen.
5. **Anerkennung:** Auftragsmappe ohne neuen Rang (Empfehlung)?
6. **Alter:** Gilt „ab 10“ auch für M7, oder „ab 10, gemeinsam mit einer erwachsenen Person“ (Empfehlung)?

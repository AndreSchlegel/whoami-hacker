# Design

## Context

Grundlagen sind `docs/ENTSCHEIDUNGEN.md` (B1–B7, E8) und die Berichte in `docs/reviews/2026-12-22-ausbau/`: `didaktik.md` (MUSS 25–59), `fakten.md` und `technik.md`. Verbindlich sind außerdem die Festlegungen nach der Gegenprüfung (`pruefung-festlegungen.md` im selben Ordner). Technische Annahmen stehen in den Designs von `prepare-social-missionen` und `add-mission-7-gruppenchat`.

Am Text geprüft: Der Prolog erklärt nach dem Fake-Konto „Echte Freund:innen drängeln nicht so“ und „Echte Freund:innen können warten“. Beides lädt zum Umkehrschluss ein, wer geduldig ist, sei echt. Das Handbuch nennt nur laute Zeichen. Das Lexikon beschreibt Grooming in einem Absatz zu Phishing schon richtig als langsam.

**Alle Kindertexte stehen in `fachstelle.md`.** Diese Datei ist die Quelle für die Umsetzung.

## Goals / Non-Goals

**Goals:** Warnzeichen über Verhalten statt über Personen; jede Schuldzuweisung vermeiden; ein Hilfeweg, der auch nach einem Fehlschlag weitergeht; ruhiges, gutes Ende.

**Non-Goals:** kein Nachspielen, kein Aufspüren von Täter:innen, keine Rätselkette, keine vollständige Aufklärung über sexualisierte Gewalt, kein Ersatz für Beratung.

## Decisions

### D1 Eine Karte statt einer Ermittlung

NEON ermittelt nicht. Herr Okafor möchte eine Hilfekarte, Levins Geschichte ist dafür ausgedacht. Das Spiel behauptet nirgends, eine Beratungsstelle habe mitgewirkt. So hat das Kind eine freundliche Aufgabe, und das Ergebnis hilft anderen. Eine Ermittlung würde Kinder ermuntern, selbst Täter:innen zu suchen.

Nyx schreibt nur die Mail und sagt: „Ich bin nur eine Spielfigur. Hol dir einen echten Menschen.“ Danach schweigt der Chat. Auch Herr Okafor schreibt nie allein mit dem Kind. „Das ist kein Geheimnis, zeig es gern herum“ setzt den Gegensatz zum Titel gleich am Anfang.

### D2 Beats

| # | Beat | Min. | Tätigkeit | Ende (`until`) |
|---|---|---|---|---|
| 0 | `m8-tor` | – | Auftrag liegt in der Mappe, Vorwarnung | `gate.play:m8` |
| 1 | `m8-anfang` | 2 | Mail lesen, mithelfen, Übungsraum öffnen | `m8.raum.offen` |
| 2 | `m8-langsam` | 3 | zwei Zettel vergleichen, Begriff lesen | `m8.langsam.done` |
| 3 | `m8-zeichen` | 5 | in sechs Zetteln das Zeichen finden | `m8.zeichen.done` |
| 4 | `m8-geheimnis` | 2 | drei Karten umdrehen | `m8.geheimnis.done` |
| 5 | `m8-hilfe` | 4 | Levins drei Schritte mitgehen | `m8.hilfe.done` |
| 6 | `m8-karte` | 2 | drei Sätze wählen, Ende lesen | `m8.karte.done` |
| – | `m8-ende` | – | Abschlussfenster | `mission.closed:m8` |

Summe 18 Minuten, geschätzt. Die Aufgabe im Übungsraum endet immer mit „Weiter“. `m8-anfang` schaltet Browser und Teamseite `neon-team` frei, damit Nyx auch nach einem Direkteinstieg prüfbar ist. Der Chat bleibt ruhig und wird nicht gebraucht.

Für die Schnittstelle der Vorarbeit liefert Mission 8:

| Feld in `sensitive` | Inhalt |
|---|---|
| `topic` | „Menschen, die im Netz das Vertrauen von Kindern ausnutzen, auch sexuell“ |
| `note` | „Sexuelles wird nicht gezeigt oder genau beschrieben. Wenn du magst, spiel zusammen mit einer erwachsenen Person, der du vertraust.“ |
| `essentials` | `essentials.m8`, 187 Wörter, eigener Text mit Warnzeichen, Schritten, Bilderregel und Rat bei Drohungen |
| `card` | `schutzkarte.m8`, 57 Wörter |
| `folder` | ein allgemeiner Satz zu Geheimnissen, ohne Bilder zu erwähnen |
| `handbook` | `vertrauen` |

**Startprofil:** wie Mission 7, Rang Neon, Apps Mail, Handbuch und Passwort-Manager, Flags `start.direct` und `pwmanager.setup`, nie `start.direct:m8`.

### D3 Warnzeichen ohne Vorlage

- Sechs einzelne Zettel, gemischt, mit dem Satz „aus vielen Wochen“. Keine Reihenfolge, keine Uhrzeiten, keine Antworten von Levin. So wird sichtbar, dass es dauert, ohne dass ein Ablauf zum Nachmachen entsteht.
- Fünf Zettel sind harmlos klingende Sätze. „Bilder oder Treffen“ ist nur eine Beschreibung, keine Nachricht. Er nennt Fotos, Kamera und Treffen und sagt auch Kindern, die nicht Nein sagen konnten, dass sie nicht schuld sind.
- Die Namen stehen alphabetisch. Handbuch und Lexikon beginnen mit „Geheimnisse“. So liest sich nirgends eine Abfolge.
- Jede Namenswahl führt zur selben Erklärung. Das Kind kann nichts falsch machen und wird nicht geprüft.
- Danach: „Ein Zeichen allein beweist nichts. Du brauchst auch keinen Beweis.“ Das verhindert Misstrauen gegen jedes Kompliment und Abwarten bis zur Gewissheit.
- Über Wolke77 erfährt das Kind nichts zu Alter, Geschlecht oder Herkunft. Der Text sagt, dass es Erwachsene, Jugendliche oder Bekannte sein können.

### D4 Der Begriff

„… um es sexuell auszunutzen. Das heißt Cybergrooming.“ steht genau einmal im Pflichttext. Schon die Vorwarnung sagt „auch sexuell“, damit ein betroffenes Kind nicht in Szene 2 davon überrascht wird. Ohne den Satz bliebe unklar, wovor gewarnt wird, und Kinder fänden keine Worte dafür. Mehr wird nicht erklärt. Prüffrage 2 geht an die Fachstelle.

### D5 Hilfe, die auch beim zweiten Mal klappt

Reihenfolge nach polizei-beratung.de: nicht mehr antworten, zeigen, zusammen sichern und Hilfe holen (Beratung, Polizei), erst danach das Konto melden und blockieren. Der Chat wird nicht gelöscht, denn eine Meldung oder ein gelöschter Chat kann Beweise verschwinden lassen. „Blockieren ist nie falsch, wenn du es sofort brauchst“ nimmt den Druck, erst Beweise sammeln zu müssen, und wer schon blockiert oder gelöscht hat, liest, dass das nicht schlimm ist.

Der Trainer winkt ab. Das passiert Kindern wirklich, und wer es nicht kennt, gibt danach auf. Drei nächste Wege helfen alle: Oma, Schulsozialarbeit oder ein Beratungsangebot. Die 116 111 steht mit ihren Zeiten da und krisenchat daneben, weil sie nachts und sonntags nicht besetzt ist. Weil eine anonyme Beratung nicht beim Sichern helfen kann, geht Levin danach mit seiner Tante weiter. Levin sagt, was ihm wichtig ist. „Zu Hause“ ist nie der einzige Weg. Ist eine Vertrauensperson selbst das Problem, sagt die Geheimnis-Regel: Das gilt auch, wenn du die Person magst oder sie zur Familie gehört. Im Handbuch steht, was geht, wenn es dort nicht sicher ist.

Die Schuldfrage beantwortet das Spiel ohne Bedingung. Sie schließt Antworten, Geschenke, ein Treffen und ein eigenes Bild ein. Verboten sind Formulierungen wie „hättest du“, „leichtsinnig“, „selbst schuld“ und „warum hast du nicht“.

### D6 Bilderregel

Der Schritt zum Sichern nutzt den gemeinsamen Baustein `SafetyEvidence` aus Mission 7. Rat und Ausnahme stehen immer zusammen. Der Wortlaut ist überall gleich und liegt in zwei Konstanten, lang und kurz (Mission 7, D10). Er sagt ausdrücklich, dass auch Eltern, Schule und Beratung nichts zugeschickt bekommen und dass man nichts herumzeigt. „Ein Bild von dir“ grenzt das eigene Bild vom weitergeleiteten fremden ab. Zum Löschen sagt das Spiel nichts, weil offizielle Quellen dazu nicht einheitlich sind.

### D7 Prolog-Korrektur

Wortlaut in `fachstelle.md`: `nyx.fake.explain`, `reallife.2`, Handbuch „Fake-Kontakte“ und ein Absatz im Lexikon. Das gemeinsame Zeichen beider Muster ist die Geheimhaltung, deshalb steht überall dabei: „Nett sein ist kein Warnzeichen, Geheimhaltung schon.“ Dazu erhält die 116 111 in `reallife.5`, Handbuch und Lexikon ihre Zeiten und ein Angebot rund um die Uhr. Ablauf, Wahlen und Rätsel des Prologs bleiben gleich.

Die Korrektur steht für sich und soll **vor** Mission 8 erscheinen, nach Lektorat und Didaktik-Review. Zwei Dinge sind dabei zu beachten:
- Der Satz „Mehr dazu steht im Artikel ‚Cybergrooming‘“ kommt erst mit dem Artikel dazu, sonst verweist er ins Leere.
- Paket A ändert ebenfalls Texte im Prolog. Die Korrektur folgt danach.

### D8 Keine Spur

Mission 8 braucht kein eigenes Spielstandfeld. Namen, Karten, nächste Person und Sätze liegen nur im laufenden Stand des Tabs (`marks`). Dauerhafter Stand und Export-Code bleiben wie am Tor. Spielen, Lesen und Überspringen enden gleich, das regelt die Schnittstelle der Vorarbeit. Es gibt keine Chat-Wahl und kein Ereignis je Klick.

Das ist hier besonders wichtig. Auf einem geteilten Gerät könnte jemand mitlesen, vor dem ein Kind Schutz braucht. Das Blatt in der Mappe nennt deshalb nur einen allgemeinen Satz. Schutzkarte und Lesetext stehen erst hinter „Noch einmal lesen“. Das Hilfe-Telefon steht immer im Panel, unabhängig vom Spielstand, und verrät darum nichts.

### D9 Umfang und Stile

Pflichttext im Stil admin: **846 Wörter** (user 841, root 846), dazu 67 nur nach Klick und 311 für Vorwarnung, Schutzkarte und Lesetext. Testgrenze: 850, nach dem Schutz-Review von 750 angehoben. Der Lesetext darf 190 statt 150 Wörter haben, weil Drohungen mit Bildern und die Reihenfolge der Schritte dazugekommen sind. Mehr als die anfangs angepeilten 600 sind es wegen der Schutztexte: Allein die Ausnahme für intime Bilder braucht rund 100 Wörter. Bei gut 100 gelesenen Wörtern je Minute bleiben die 15 bis 20 Minuten realistisch, gemessen wird das in der Abnahme.

Kurzfassungen im Handbuch haben höchstens 5 Sätze, Aufgaben höchstens 50 Zeichen, weil sie in allen Stilen gleich sind.

Alle Stile haben dieselben Texte, nur Mail und Vorwarnung sind in user kürzer. Eine root-Fassung mit mehr Tiefe würde Kinder zum Wechseln locken, ohne ihnen zu nützen.

### D10 Barrierefreiheit und Ruhe

Zettel und Karten sind Knöpfe mit Namen und Zustand, die Erklärung steht direkt daneben und wird einmal höflich angesagt. Umdrehen geht ohne Animation. Keine Töne, kein Glitch, kein Konfetti. Die Farben der Zettel tragen keine Bedeutung.

### D11 Freigabe

Die Mission erscheint nach dem internen Code-, Didaktik- und Schutz-Review, nach Mission 7. Die Fachstelle prüft im Anschluss, Hinweise kommen auch über GitHub (B8). Bis dahin sagt die Elternseite, dass die Prüfung noch aussteht. Der Lexikon-Artikel erscheint mit der Mission.

## Risks / Trade-offs

- [Ein betroffenes Kind ist allein vor dem Bildschirm] → Hilfeweg an fester Stelle, kurze Szenen, Ausstieg mit einer Aktion, keine Bilder, keine Schockmomente. Restrisiko benennt Prüffrage 1.
- [Kinder misstrauen allen netten Menschen] → „Nett sein ist kein Warnzeichen“, und das Ende zeigt gute Kontakte.
- [Der abwinkende Trainer schreckt ab] → sofort folgt eine Person, die gut reagiert, und in Mission 7 hilft gleich die erste. Prüffrage 6.
- [Der Prolog hat an anderer Stelle eine Wahl, die Vertrauen belohnt] → Inhalt nicht Teil dieses Changes, Paket A behandelt ihn.
- [Neuer Host im Lexikon] → `www.polizeifuerdich.de` wird nur nach Review aufgenommen, sonst entfällt der Link.
- [Zeiten der Hilfsangebote ändern sich] → Prüfdatum, Kontrolle am Tag der Veröffentlichung.

## Migration Plan

Keine Migration und keine neue Version. Reihenfolge: Prolog-Korrektur, Umsetzung, internes Review, Veröffentlichung. Die Fachstelle prüft im Anschluss (B8).

## Open Questions

Keine, die die Umsetzung aufhalten. Wahl der Fachstelle und Umfang der Prüfung entscheidet die projektverantwortliche Person.

## Abweichungen bei der Umsetzung (2026-12-22)

- **`m8-frei`:** Die Beats tragen doch ein `puzzle`, aber ohne Tipps, Stufen und Angebote. Nur dadurch erscheint der Knopf „Hilfe“ mit dem festen Satz `hint.m8.frei`.
- **Handbuch „vertrauen“ ohne Vertiefung:** `fachstelle.md` enthält keine. Das Handbuch blendet den Abschnitt dann aus.
- **Lexikon-Links:** `www.polizeifuerdich.de` ist nicht aufgenommen. Die Seite rät bei Annäherungsversuchen zu Screenshots. Ob das zu unserer Bilderregel passt, müsste erst ein Review des neuen Hosts klären. Verlinkt sind Internet-ABC und klicksafe.
- **Levins Weg:** Gezeigte Schritte bleiben stehen, damit die Ausnahme für Bilder bis zum „Weiter“ sichtbar ist.
- **Eigene Beschriftungen:** Überschriften der Schritte, „Zettel 1“ bis „Zettel 6“, „Nächster Zettel“, „Nächster Schritt“ und der Zähler der gewählten Sätze stehen nicht in `fachstelle.md`. Sie zählen nicht im Lesebudget.

## Nach den Reviews (2026-12-22)

- **Fertige Karte:** Nach der Wahl zeigt der Übungsraum die Karte mit den drei Sätzen und fest den Hilfsangeboten. Sie entsteht aus den Marken des Tabs. Gespeichert oder exportiert wird sie nicht.
- **„Zeichen“ statt „Name“:** Aufgabe, Beschriftung und Text fragen nach dem Zeichen im Zettel. Jede Wahl bleibt erlaubt, danach heißt es „Auf der Karte heißt es …“.
- **Kodex-Punkt 5** wird zitiert, statt nur die Nummer zu nennen.
- **Aufgabe im Raum:** Unter jeder Überschrift steht die Aufgabe des Beats, nach „Mithelfen“ heißt sie „Öffne den Übungsraum.“

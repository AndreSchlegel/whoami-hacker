# Zocker:innen gewinnen: Konzept aus Sicht Lernen und Medienpädagogik

**Geprüft:** Code und Texte der Lesekopie gelesen (Pfade ab `src/content/de/`, wenn nichts anderes steht). Zahlen des Mini-Spiels per Skript über alle 256 Zugfolgen gerechnet. **Einschätzung:** alles zu Wirkung, Zeit und Aufwand. Kein Kind hat getestet, im Browser gespielt habe ich nicht.

## 1. Kern in drei Sätzen

Ein Spiel besteht aus Zahlen und Regeln: Auf dem eigenen Rechner kann man beide ändern, und das macht Spaß. Spielen mehrere zusammen, darf der Server nicht glauben, was ein Rechner behauptet, sondern muss selbst nachrechnen. Ob Ändern Basteln oder Cheaten ist, hängt nicht am Trick, sondern daran, wem das Spiel gehört und ob alle Mitspielenden zugestimmt haben.

## 2. Das Mini-Spiel „Funkenflug“ (Arbeitstitel, Namensprüfung nötig)

Ein Funke hüpft über Neon-Dächer. **Zugweise, ohne Uhr:** Die Welt bewegt sich nur, wenn du ziehst.

- 16 Felder, 8 Züge. Zwei Züge: **Laufen** (1 Feld), **Springen** (Sprungweite). Funken gibt es beim Landen, je Feld einmal. Bei einer Lücke bleibst du stehen, der Zug ist weg. Kein Leben, kein Game Over.
- Steuerung: zwei Knöpfe oder Pfeiltasten, dazu „Zug zurück“. Der Screenreader hört: „Feld 5, 1 Funke. Vor dir: Feld, Lücke, Feld.“
- Variablen: `funken`, `feld`, `schwerkraft`, `sprungkraft`. Sprungweite = 2 × Sprungkraft ÷ Schwerkraft. Halbe Schwerkraft heißt doppelt so weit; physikalisch stimmt das bei gleichem Absprung.
- Strecke, Lücke = X: `0 1 0 2 X 1 3 X 2 0 3 1 X 2 1 3`. Ehrlich möglich sind **0 bis 15** Funken. Die 15 schafft genau eine Zugfolge.
- **Eine** reine Funktion `spiele(regeln, zuege)` rechnet links (dein Rechner) und rechts (Server).

**Gemeinsames Ziel statt Rangliste:** Alle im Jugendtreff sammeln Funken für eine Lampe, bei 500 leuchtet sie. So schadet Cheaten sichtbar allen.

## 3. Mission 9: „9.999 Funken“

Nicht „Der Cheater“: Das klebt einer Person ein Etikett auf, gesucht wird aber eine Lücke.

**Auftrag:** Herr Okafor (bekannt aus Mission 3 und 4, `mails.ts:62`, `:78`): „Unsere Lampe ging nach einem Tag an. Ein Gerät hat 9.999 Funken gemeldet. Mia und die anderen sind enttäuscht.“ Raptor hat das Spiel gebaut und gibt zu: „Der Browser schickt die Punkte, ich hab sie einfach geglaubt.“ Auch NEON macht Fehler.

**Erlaubnis** (Format von `src/logic/permission.ts`): Erlaubt: Raptors Kopie und Testserver verändern, falsche Punkte dorthin schicken. Nicht erlaubt: das Spiel im Treff, andere Spiele, herausfinden, wer es war.

| Schritt | TUN | Vorstellung danach |
|---|---|---|
| 1 Spielen | Eine ehrliche Runde. Die Funken landen in der Testlampe. | Mein Beitrag zählt. |
| 2 Zahl ändern | Zwei Hälften: links „Dein Rechner“, rechts „Server“. Links `funken` auf 9.999 stellen. Rechts passiert **nichts**. | Eine Variable ist ein Zettel mit Namen und Wert. Mein Bildschirm ist nicht das Spiel aller. |
| 3 Schicken | „Ergebnis senden“. Der Server glaubt es, die Lampe geht an. Dein ehrlicher Beitrag aus Schritt 1 ist nur noch ein unsichtbarer Strich. | Der Rechner **behauptet**. Und: Das fühlt sich kurz toll an, dann leer. |
| 4 Grenze | Regler „Höchstens … Funken“ gegen sechs Runden: 6, 9, 11 und 15 ehrlich; 9.999 gefälscht; 11 mit halber Schwerkraft gespielt (ehrlich gerechnet 6). | **Keine Grenze trennt sauber.** 15 lässt den Betrug mit 11 durch, 10 wirft Emres echte 15 raus. |
| 5 Fehlalarm | Neue Regel „zu schnell“ verdächtigt Sophie: Acht Züge kamen auf einmal an. Sendezeit und Ankunft vergleichen: Das WLAN hing. | Lag heißt: Die Nachricht ist unterwegs. Spät ist nicht gelogen. |
| 6 Nachrechnen | Schalter „Was wird geschickt?“ von *Ergebnis* auf *Züge*. Der Server spielt sie mit **seinen** Regeln nach. | Der Server prüft nicht die Behauptung, er braucht sie nicht mehr. |
| 7 Gegenprobe | Noch einmal 9.999 oder andere Schwerkraft. Links wirkt es, rechts nicht. Alle ehrlichen Runden kommen durch. | Eine Prüfung ist erst gut, wenn Falsches scheitert **und** Ehrliches durchkommt. |
| 8 Entscheidung | Was wird aus der Lampe? | Folge ohne richtig oder falsch (wie E5) |

**Wahl in Schritt 8:** nur den falschen Eintrag löschen · mit allen neu anfangen · die Kinder abstimmen lassen. Jeder Weg bekommt eine Zeile von Mia. Die Person bleibt unbekannt. Raptor schlägt vor: „Oder ein Programm, das jeden Rechner durchsucht?“ Nyx: „Dann wissen wir viel über alle, und die Lücke bleibt.“ Das wendet Mission 6 an.

**Erleben statt predigen:** Dieselbe Änderung kommt dreimal vor: allein (lustig), an der gemeinsamen Lampe (macht deinen Beitrag wertlos), im Baukasten (erwünscht). Erst am Ende stehen drei Fragen: *Wem gehört das Spiel? Wer spielt mit? Haben alle Ja gesagt?* Kein Satz „Cheaten ist böse“, keine Drohung mit § 202a: Cheaten ist nicht automatisch strafbar. Richtig ist: Es bricht meist die Spielregeln und kann das Konto kosten.

**Ehrliche Grenze (Pflichtsatz):** „Nachrechnen findet falsche Punkte. Es sieht nicht, **wer** gespielt hat, ein Mensch oder ein Programm.“

| | user | admin | root |
|---|---|---|---|
| Schritt 4 | drei Grenzen zur Wahl | freier Regler | Regler; Höchstwert 15 selbst begründen |
| Schritt 5 | Zeiten nebeneinander markiert | selbst vergleichen | nur Rohprotokoll |
| Schritt 6 | Schritt für Schritt vorgeführt | erste Abweichung finden | dazu freiwillig: „Hilft eine Prüfsumme?“ Nein, der gefälschte Rechner bildet sie selbst (Bezug Mission 4) |

**Bestanden** ist Schritt 4, wenn man eine Grenze geprüft **und** einen Fehler jeder Art gesehen hat. Niemand sucht die perfekte Grenze, die es nicht gibt. Probieren ist kein Fehlversuch.

**Anschluss ohne Wiederholung:**
- Mission 2: „Gratis-Cheats“ (`handbook.ts:172`) handelt vom Schadprogramm. Mission 9 behandelt die andere Frage: Was wäre, wenn der Cheat funktioniert? Der Eintrag bleibt unverändert.
- Mission 3: Ping ist bekannt (Bild „Antwortkarte“, `metaphern.ts`), Lag ist die spürbare Folge.
- Mission 5: Dort gewichtet eine Regel, hier prüft sie.
- Mission 7 nutzt schon das Muster „Regel trifft zu viel“ (`src/logic/uebungsraum.ts`). Sie ist überspringbar, darum nichts voraussetzen und nicht darauf anspielen.

**Neue Bilder in `metaphern.ts`:** Server = **Spielleitung am Brettspieltisch** (wo es hinkt: ein Programm, das viele Tische zugleich betreut). Variable = **Zettel mit Namen**; ein neuer Wert ersetzt den alten.

## 4. Schnellstart

**Leitentscheidung:** Der Schnellstart ändert die **Schwerkraft**, nicht den Punktestand. Die Botschaft vor dem Kodex heißt „Spiele sind veränderbar“, nicht „Punkte sind fälschbar“.

1. Der Funke steht vor einer Lücke aus drei Feldern. Springen reicht nicht (geprüft: mit Sprungweite 2 unmöglich).
2. Ein Satz: „Dieses Spiel gehört dir. Dreh an der Schwerkraft.“ Regler 2 → 1.
3. Der nächste Sprung trägt über die Lücke. „Du hast eine Regel geändert. Das Spiel macht, was die Zahl sagt.“
4. Zwei Knöpfe: **„Zur Geschichte“** (Prolog) und **„Weiter mit Spielen: Mission 9“**. Dazu „Zurück“.

**Darf er zeigen:** ein eigenes Spiel, Zahl, Wirkung.
**Darf er nicht:** Figuren, Chat, Name, Einladung zu NEON, Rang, Freitext, Server, Cheaten, Lob wie „Du bist jetzt Hacker:in“. Kontakt zu Fremden beginnt weiter erst im Prolog, wo man Nyx prüft (`story/prolog.ts:36-64`) und den Kodex annimmt (`:71-81`). Mission 9 startet über `src/ui/DirectIntro.tsx` mit Fiktionshinweis, Kodex und Vertrauensregel. Beides bleibt ungekürzt.

**Beschriftung:** „Hack in 60 Sekunden“ klingt nach Countdown, und vor dem Kodex fehlt dem Wort „Hack“ die Erlaubnis. Vorschlag: „Sofort ausprobieren“, darunter „Ändere ein Spiel. Dauert etwa eine Minute.“ Der Schnellstart speichert nichts und überschreibt keinen Spielstand. „Neues Spiel“ bleibt der Hauptknopf.

## 5. Baukasten „Spielwerkstatt“

Dieselbe App, aber alles gehört dir. Drei Stufen, frei zugänglich, ohne Aufgaben und Punkte:

1. **Zahlen:** Schwerkraft, Sprungkraft, Züge, Funken je Feld.
2. **Strecke:** je Feld Boden, Lücke oder Funke. Knopf „Schaffbar?“ probiert alle Zugfolgen durch und antwortet: „Ja, zum Beispiel so“ oder „Nein“. Das ist Testen.
3. **Regeln:** drei Plätze „**Wenn** … **dann** …“ aus festen Karten, etwa „Wenn Lücke, dann zurück zum Start“. Gegner ist der Saugroboter Brumm (bekannt aus `uebungskiste.ts`): Er rückt nur mit deinem Zug weiter und saugt Funken auf.

Daneben steht die Regel zum Mitlesen: `wenn feld == lücke: feld = start`. Das ist die Brücke zum echten Programmieren: Variable, Bedingung, Test. Kein ausführbarer Text, also kein `eval`.

Kein Freitext, kein Titel, kein Teilen: Sonst entsteht ein Kanal zwischen Kindern.

**Danach:** Ein Handbuch-Satz nennt Wege ohne Marke: „Such nach ‚Programmieren mit Blöcken‘ oder frag in Schule, Bücherei oder Jugendtreff.“ Links stehen nur im neuen Lexikon-Artikel „Programmieren“ und nur zu Seiten der Whitelist (`encyclopedia/links.ts`). Passende Seiten muss jemand von Hand prüfen (`docs/ENZYKLOPAEDIE-PFLEGE.md`), das habe ich nicht getan. Echte Werkzeugnamen höchstens auf der Erwachsenenseite (offen).

## 6. Pfade und Einpassung

**Zwei Türen, eine Geschichte.** Kein Pfad-Zustand, keine Verzweigung, keine Typfrage („Bist du Zocker:in?“ legt fest). Tür A: Prolog. Tür B: Schnellstart, dann Prolog oder Mission 9. „Basteln“ ist kein dritter Pfad, sondern der Baukasten am Ende von B.

- **Platz:** hinter Mission 8. Neue Beats dürfen nur ans Ende (`docs/ARBEITSWEISE.md`), und ein Test hält 5 bis 8 fest (`src/content/parts.content.test.ts:51`). Der Direktstart macht sie trotzdem sofort erreichbar.
- **Nach Mission 8 Ruhe:** Der Übergang führt automatisch zum nächsten Beat (`src/logic/sensitive.ts:44`). Mission 9 beginnt deshalb mit einer wartenden Mail, ohne Tipp-Fenster und ohne Witz.
- **Rang:** keiner. Neon bleibt der letzte (B6). Abschluss mit `missionEnd`, Blatt in der Auftragsmappe: die eigene Prüfregel.
- **Voraussetzungen:** keine. Pflichtweg ohne Terminal, alle Begriffe werden neu eingeführt. Startprofil wie Mission 6.
- **Handbuch:** „Dein Rechner und der Server“ sowie „Eigenes Spiel, gemeinsames Spiel“.
- **Lexikon:** „Online-Spiele“ (Server, Client, Lag, Plausibilitätsprüfung) und „Programmieren“ (Variable, Bedingung, Schleife). „Client“ steht nur dort; im Spiel heißt es „dein Rechner“.
- **Spielstand:** Version bleibt 12. Regler und Züge als `m9-…` in `registers.ts`; neue App-Kennung in `src/engine/persistence.ts`.

**Ändert sich am Bestehenden:** Startseite (ein Knopf); `select.hint` (`ui/common.ts:49`) um „Mission 9 geht auch ohne Vorwissen“ ergänzen; „acht Missionen“ auf der Erwachsenenseite (`adults.ts:33`); KONZEPT-Tabelle: „Glitzerkristalle“ rückt auf 10 (Nachtrag zu B7). Prolog, Kodex, Übungskiste und Missionen 1 bis 8 bleiben unverändert.

## 7. Risiken und Weggelassenes

- **Nachahmen:** Keine echten Werkzeuge, Dateien, Speicher- oder Netztricks. Gezeigt wird das Prinzip an einer sichtbaren Zahl.
- **Falsche Lehre „Der Server ist immer sicher“:** Der Pflichtsatz zur Grenze steuert dagegen.
- **Beschämung:** Viele haben schon gecheatet. Keine Frage danach. Die Servermeldung heißt „Diese Runde ließ sich nicht nachrechnen“, nie „Cheater!“.
- **Lesebudget:** Zwei Hälften und acht Schritte sind viel. Zielwert 750 Wörter, damit Luft bis 900 bleibt.
- **1024×768, sehr große Schrift:** Hälften untereinander.
- **Direktstart ersetzt den Spielstand.** Die Bestätigung gibt es schon (`src/ui/MissionSelect.tsx`); sie muss auch am Schnellstart gelten.
- **Weggelassen:** Echtzeit, Rangliste, Lootboxen, Tätersuche, Teilen eigener Spiele, Lag als Reaktionsprüfung.

## 8. Priorität

1. **Zuerst:** Funktion `spiele` mit Tests, zugängliches Spielfeld, Mission 9 Schritte 1 bis 4 und 6 bis 8.
2. **Dann:** Schnellstart (nutzt dasselbe Spielfeld), Handbuch.
3. **Dann:** Baukasten Stufe 1 und 2, Lexikon.
4. **Entfällt notfalls, in dieser Reihenfolge:** root-Prüfsumme, Baukasten Stufe 3 samt Brumm, Schritt 5 als eigener Schritt (dann ein Beispiel im Handbuch).

**Nie streichen:** Fehlalarm gegen Ehrliche in Schritt 4, Gegenprobe, Satz zur Grenze. Ohne sie lernt man nur „Verbieten hilft“.

**Mit Kindern prüfen:** Können sie danach erklären, warum 9.999 links steht und rechts nicht? Und warum die 15 echt war?

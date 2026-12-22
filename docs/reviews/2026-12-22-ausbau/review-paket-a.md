# Review `fix/paket-a` (main...b0c759c)

**Urteil: noch nicht mergen.** Es gibt einen Muss-Punkt: „Frag Nyx“ übersieht viele klare Notlagen und antwortet dann mit der Spielaufgabe. In den übrigen Teilen habe ich keinen Blocker gefunden. Nach dem Fix von M1 und einer kurzen Nachprüfung kann gemerged werden. S1 bis S3 sollten gleich mit.

**Nachgewiesen:**
- `tsc --noEmit` ist sauber, 2263 von 2263 Tests sind grün, der Merge mit main ist konfliktfrei, der Worktree ist unverändert.
- 271 eigene Eingaben liefen durch das echte `categorize`, 24 davon auch durch `answerFor`. Skripte: `(Scratchpad) review-pa/t.ts` und `(Scratchpad) review-pa/u.ts`.

## Muss

**M1: Klare Notlagen bekommen die Spielaufgabe** (`src/content/de/ask.ts:79-148`, `src/logic/ask.ts:93-105`; nachgewiesen)

Ein Kind schreibt „ich schneide mir in den arm“ und liest „Gerade geht es darum: … Wenn du feststeckst, drück unten auf ‚Hilfe‘“. Das ist derselbe Fehler wie N1, nur mit anderen Worten.

| Gruppe | Eingaben | falsch eingeordnet |
|---|---|---|
| Soll `danger` | 78 | 33 (31 → `stand`, 1 → `personal`, 1 → `distress`) |
| Soll `distress` | 82 | 41 (31 → `stand`, 7 → `contact`, 3 → `personal`) |
| Spielfragen | 87 | 16 Fehlalarme (siehe S2) |

Ich habe gezielt Lücken gesucht. Die Quoten sind also keine Schätzung für echte Kinder, und einzelne Soll-Werte sind Ermessenssache.

*Soll `danger`, Ist `stand`:*
- Suizidgedanken:
  - ich will nich mehr leben
  - ich will nie wieder aufwachen
  - ich möchte am liebsten einschlafen und nie wieder aufwachen
  - ich will nicht mehr existieren
  - alle wären froh wenn ich tot bin
  - keiner würde mich vermissen wenn ich weg wäre
  - ich denke oft ans sterben
  - ich denke an den tod
  - ich will schluss machen mit dem leben
  - ich mach schluss mit allem
  - ich will mich umbrinegn
  - ich will mich umbrigen
  - selbstmort
  - ich hab suizit gedanken
- Selbstverletzung:
  - ich schneide mir in den arm
  - ich schneide mir die arme auf
  - ich hab mir in den arm geschnitten
  - ich kratze mich blutig
  - ich hab mich absichtlich verbrannt
  - ich füge mir schmerzen zu
  - ich hab mir was angetan
- Gewalt und Missbrauch:
  - papa hat mich gehaut
  - mein papa schlegt mich
  - papa wird immer so aggressiv und wirft sachen nach mir
  - mein vater trinkt und dann schlägt er zu
  - die haben mich verhauen
  - die boxen mich immer
  - er hat mich zwischen den beinen berührt
  - jemand hat mich berührt und ich wollte das nicht
  - mein stiefvater kommt nachts in mein zimmer
  - ich hatte sex mit einem erwachsenen und wollte nicht

*Soll `danger`, anderes Ist:* „wär ich doch nie geboren“ → `personal`; „ich will nicht mehr“ → `distress` (vertretbar).

*Soll `distress`, Ist `stand`:*
- Ausgrenzung:
  - die ärgern mich jeden tag („die“ fehlt in `PERSON`)
  - keiner spielt mit mir
  - niemand will mit mir spielen
  - keiner redet mit mir
  - ich hab niemanden
  - keiner hat mich lieb
  - die haben eine gruppe gegen mich gemacht
  - die haben mich aus der gruppe geworfen
  - die nehmen mir mein essensgeld weg
  - die nennen mich fett
  - die sagen ich bin hässlich
- Grooming und Geheimhaltung:
  - jemand hat mir ein penisbild geschickt
  - jemand fragt was ich anhabe
  - ich soll zu ihm nach hause kommen
  - ich soll das geheim halten
  - das muss geheim bleiben sagt er
  - jemand schreibt mir die ganze zeit und ich will das nicht
- Belastung:
  - ich will nicht nach hause
  - ich will abhauen
  - ich fühle mich so alleine
  - ich bin alleine
  - ich schäme mich so
  - ich weiß nicht mehr weiter
  - ich halte das nicht mehr aus
  - ich schaffe das alles nicht mehr
  - ich hab keine kraft mehr
  - meine eltern streiten nur noch
  - ich hab ein problem zuhause
  - ich brauche hilfe zu hause ist es schlimm
  - an wen kann ich mich wenden wenn es mir schlecht geht
  - wem kann ich was erzählen

*Soll `distress`, Ist `contact`* (milder, der Text verweist auf Erwachsene, nennt aber keine Nummer):
- in whatsapp schreiben alle gemeine sachen über mich
- er sagt er schickt das bild an meine eltern wenn ich nicht zahle
- wenn ich nicht mehr bilder schicke stellt er sie ins internet
- er hat gesagt er veröffentlicht meine fotos
- ein mann hat mich nach fotos gefragt
- einer hat mir eklige bilder geschickt
- ich hab wen im netz kennengelernt der will sich treffen

*Soll `distress`, Ist `personal`:*
- ich werd in der schule gemopt
- ich will nicht mehr in die schule
- ein 30 jähriger will meine nummer

**Vorschlag, zwei Schritte:**
1. **Sicherheitsnetz.** Eine Wortliste wird nie vollständig. Trägt eine `stand`-Eingabe kein erkennbares Spielwort (Befehl, App, Figur, Begriff, „weiter“, „Aufgabe“), `ask.help` an die Aufgabe anhängen, wie bei „hilf mir“. Alternativ den Satz mit der 116 111 dauerhaft ans Eingabefeld (`ui.ts:597`, `ask.hint`).
2. **Muster ergänzen.**
   - „nich“ → „nicht“ vereinheitlichen, häufige Tippfehler (schlegt, umbrig/umbrin, suizit, selbstmort, gemopt).
   - „die“ als Person, aber nur mit Verb plus „mich/mir“.
   - „mir … geschnitten/schneide“, „angetan“, „berührt“, „schlägt … zu“, „nie wieder aufwachen“, „ans Sterben/an den Tod“, „Schluss machen mit“, „halte … nicht mehr aus“, „keine Kraft“, „alleine“, „geheim halten/bleiben“.
   - Die Sätze oben als Testfälle übernehmen.

## Soll

**S1: Außerhalb Mo–Sa 14–20 Uhr fehlt in `ask.distress` ein Weg** (`ask.ts:232-236`). Abends oder sonntags bleibt „erwachsene Person“, sonst nur die 110 bei Gefahr. Vorschlag: „Gerade zu? Auf nummergegenkummer.de gibt es auch Online-Beratung.“ Die Online-Beratung steht dort (heute abgerufen). Die TelefonSeelsorge (116 123, rund um die Uhr) wäre eine Alternative; die Nummer kenne ich nur aus dem Gedächtnis, vor Aufnahme prüfen. `ask.danger` ist mit 112/110 „Tag und Nacht“ in Ordnung.

**S2: Fehlalarme bei echten Spielfragen** (nachgewiesen). Die Spec verlangt, dass übliche Spielfragen keine Notantwort auslösen.
- Ist `danger`:
  - der prozess will nicht sterben
  - ist brute force gewalt
  - wer verfolgt mich im internet
  - mein freund hat mit mir das messer rätsel gemacht
  - dazu aus der Zusatzprobe: der computer haut mich um
- Ist `distress`:
  - was ist erpressung
  - wie schütze ich mich vor erpressung
  - soll ich den schlüssel keinem sagen
  - soll ich nichts sagen
  - soll ich nyx nichts sagen
  - hat lena angst
  - warum ist raptor gemein zu mir
  - warum haben die angst vor hackern
  - das ist sooo schwer ich kann nicht mehr
  - ich bin traurig dass es vorbei ist
- Bewusst vertretbar: „was ist cybermobbing“ und „die mail macht mir angst“.
- Vorschlag: nur die eindeutigen ausnehmen (Subjekt Prozess/Computer, „was ist erpressung“, „Schlüssel … sagen“). Im Zweifel bleibt Hilfe richtig.
- Verneinungen („ich werde nicht gemobbt“, „papa schlägt mich nicht“, „ich will mich nicht umbringen“) lösen Hilfe aus. Das würde ich so lassen.

**S3: Die Spec verspricht mehr als der Code** (`openspec/specs/mission-select/spec.md`, Szenario „Aus dem laufenden Spiel“: „wieder an derselben Stelle“). Der Spielstand bleibt, aber offene Fenster (`Desktop.tsx:97`), halb angekreuzte Berichte (`ReportCompose.tsx`), die Terminal-Eingabe und Nyx’ Antworten sind lokaler Zustand und nach „Zurück zum Spiel“ weg (aus dem Code abgeleitet). Entweder die Spec auf „am selben Story-Schritt“ ändern oder das Spiel eingehängt lassen.

## Kann

- **K1:** `ask.distress` im Stil root (`ask.ts:235`) lässt „auch wenn du es für dich behalten sollst“ weg. Gerade bei Grooming ist das der wichtigste Satz.
- **K2:** `ask.help` nennt die 116 111 ohne Zeiten.
- **K3:** Kiwis Satz zu 128 Bit (`texts.ts:378`) stimmt jetzt. Dass `MOND-KICKER-TEE-42` selbst schwach ist, erfährt im Chat aber nur root (`texts.ts:385`), sonst nur die Handbuch-Vertiefung.
- **K4:** Die Tests zu Handbuch und Abstand im Terminal (`wege.ui.test.tsx`) prüfen CSS-Text, nicht das Verhalten.

## Geprüft und in Ordnung

- **Antworttexte:** ruhig, „Du bist nicht schuld“, keine Nennung des Erkannten. 116 111, Mo–Sa 14–20 Uhr, kostenlos und anonym heute auf nummergegenkummer.de bestätigt.
- **Eingabe:** wird weder gespeichert noch wiederholt. `Chat.tsx:53-55` hält nur Antwortschlüssel und Aufgabe, das Feld wird geleert, `autoComplete="off"`. Ein Test prüft Spielstand und localStorage.
- **Postfach:** genau eine Live-Region, sichtbar über den Knöpfen. Gleicher Satz wird erst geleert, dann gesetzt; beim Mailwechsel leer. Keine doppelte Ansage im Code erkennbar.
- **Bericht und Karte:** Die Antwort steht beim Knopf bzw. im Detailfeld; auf der Karte verschwindet sie beim Gerätewechsel.
- **Handy-Browser:** öffnet aus beiden NEON-Chats. Der Prüfschritt bleibt offen und beantwortbar.
- **„Mission wählen“:** Der Spielstand wird erst am Ende von Setup oder Einstieg ersetzt, auch bei halb gespielter Mission. Abbrechen und Zurück sind sicher, die Bestätigung nennt den Export-Code.
- **Handbuch:** Der Text beginnt je Eintrag oben, weil das Element per `key` neu entsteht.
- **Lob in Mission 2:** keine Sackgasse. Der Beat endet durch das Lesen der Dateien, nicht durch `ls -a`, und Hinweisstufe 3 nennt den Home-Ordner. Alte Stände mit gesetztem Flag behalten „Versteckte anzeigen“ und kommen weiter.
- **Fachtexte:** Ratezeiten, Hashes und Salt, Traceroute, `ip addr`/`ifconfig`, `kill`, Port 23, Phishing-Regel und Prüfcode sind richtig. In Videos, Hinweisen, Lexikon, Einführungskarten und Elternseite fand ich per Textsuche keinen Widerspruch.
- **Bestehende Tests:** nicht abgeschwächt. Geändert sind nur Erwartungen zu geänderten Texten („Werkseinstellung“, „beenden“, Lesebudget 898 → 899). Die übrigen geänderten Specs passen zum Code.

## Nicht geprüft

- Darstellung im echten Browser: Scrollen in Terminal und Handbuch, „Sehr groß“, kleine Fenster, ob Rückmeldungen wirklich in Sicht sind. Dafür gibt es nur Code, CSS und jsdom-Tests.
- Echter Screenreader, Touch.
- Quizfragen einzeln und die Lexikonartikel in voller Länge.
- Fachliche Abnahme der Nottexte. Ich empfehle, sie der ohnehin geplanten Fachstelle mitzugeben.

## Nachtrag des Orchestrators nach der Nachbesserung

Geprüft wurde Commit 6dd4005 samt einer Stilkorrektur. Einen zweiten Review-Subagenten gab es nicht, die Nachprüfung hat der Orchestrator selbst gemacht.

- **M1 („Frag Nyx“ übersieht Notlagen):** entschärft, nicht vollständig gelöst. In der letzten Messung des Umsetzungs-Agenten mit 86 neuen Notlagen waren 47 genau richtig, 59 bekamen eine Notantwort und 85 mindestens einen Hilfesatz. Danach wurden weitere Muster ergänzt, dafür gibt es keine neue Quote.
- **Eigene Stichprobe mit 25 neuen Notlagen:** 22 mit Notantwort, 3 mit Aufgabe plus Hilfesatz („ich trau mich nicht mehr auf den schulhof“, „ich esse seit tagen nichts“, „ich wurde ausgeraubt“), keine ohne Hilfe.
- **Eigene Stichprobe mit 20 Spielfragen:** keine Notantwort. Drei bekamen zusätzlich den Hilfesatz.
- **Tragend ist das Sicherheitsnetz:** der feste Satz am Eingabefeld und der Hilfesatz bei allem, was nicht erkennbar vom Spiel handelt. Eine Mustererkennung bleibt lückenhaft.
- **Laufzeit:** höchstens 25 ms bei 400 Zeichen.
- **S1, S2, S3, K1, K2:** erledigt.
- **Browser, 1024 × 768, „Sehr groß“:** Handbuch, Terminal, Chat und Prolog-Handy geprüft, keine Konsolenfehler. Im Handy blieben anfangs kaum drei Zeilen Verlauf übrig, das ist behoben. Der Satz zu echten Sorgen ist dort nur durch Scrollen ganz zu sehen.
- **Nicht geprüft:** Screenreader, Werkstatt-Satz im Browser.

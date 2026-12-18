# Didaktik-Blick vor Schritt 1: Themen-Einführungen und Erklär-Videos (2026-12-18)

Change `add-themen-einfuehrungen-und-erklaervideos`, Task 0.3. Geprüft: D4 (Karten), D5 (Spoiler-Schutz), D15 (Bilderliste), D16 (Videos). Nur gelesen.

## Muss vor Schritt 1
1. **D15 unvollständig:** `src/content/de/adults.ts:27` sagt „DNS ist das Adressbuch“. Umformulieren auf Telefonbuch, in Task 1.12 aufnehmen, Test 1.11 durchsucht auch `adults.ts`. Die Router-Stellen sind bestätigt: `handbook.ts:150`, `texts.ts:667`, `encyclopedia/ip-dns.ts:66`.
2. **„Tippfehler machen nichts kaputt“** (D4, D7, Task 2.2) ist fachlich zu allgemein, im echten Terminal kann ein vertippter Befehl löschen. Stattdessen: „Ein unbekannter Befehl macht nichts kaputt: Der Computer sagt nur, dass er ihn nicht kennt.“
3. **Zwei Bilder für Prüfsumme/Hash** in D15. Nur „Fingerabdruck“ bleibt, die Einbahnstraße wird zur Eigenschaft: „Aus einem Fingerabdruck kann man keinen Menschen nachbauen, aus einem Hash nicht die Daten.“ `handbook.ts:210` (deep) anpassen.
4. **Grooming-Schutz:** „nur die Eingeweihten“ (Task 6.2) und „Geheimschrift unter Freund:innen“ (D16) bedienen das Muster „geheime Gruppe“. Stattdessen: „Eine Postkarte in Geheimschrift: Die Adresse ist lesbar, den Text kann nur die Empfänger:in lesen.“ Der Schlüssel ist dann etwas, das „nur Absender:in und Empfänger:in kennen“. Optional: „Verschlüsselung schützt vor Fremden, die mitlesen.“

## Sollte
- **Terminal-Karte (admin, etwa 58 Wörter):**
  1. „Du tippst einen Befehl und drückst Enter. Der Computer antwortet mit Text, und ein unbekannter Befehl macht nichts kaputt.“
  2. „help zeigt alle deine Befehle. help whoami erklärt einen davon genauer.“
  3. „Tab ergänzt angefangene Namen. Die Pfeiltaste nach oben holt deinen letzten Befehl zurück.“
  4. „lexikon mit einem Begriff schlägt nach, zum Beispiel lexikon terminal. Kürzer geht es mit man.“
- **Dateien-Karte:**
  - Schritt 1: „Ordner sind wie Schubladen: Darin liegen Dateien und oft weitere Schubladen.“ Kein Baum in der Karte, den zeigt das Video.
  - Schritt 4: „Viele Befehle kennen Optionen: ein Leerzeichen, ein Minus und ein Buchstabe nach dem Befehl. Welche es gibt, verrät help mit dem Befehlsnamen.“
- **Netzwerk-Karte:** Fachwort neben das Bild.
  - „Jedes Gerät im Netz hat eine IP-Adresse, wie eine Hausnummer.“
  - „Daten reisen in kleinen Paketen. Der Router ist wie ein Postamt: Er nimmt sie an und schickt sie weiter.“
  - Erlaubnis-Satz: „Wir schauen nur Geräte an, die im Auftrag stehen. Fremde Geräte ohne Erlaubnis zu untersuchen ist verboten.“
- **`nyx.terminal` (admin):** „Eine Sache noch: Du hast jetzt das [[terminal|Terminal]]. Dort sagst du dem Computer mit Befehlen, was er tun soll. Öffne es und tipp: whoami“
- **Spoiler-Test (Task 1.2):**
  - Suche nach `/versteck/i`, „unsichtbar“ und „nicht angezeigt“.
  - Verschiebungen modulo 26 in beide Richtungen sperren (7, 11, 19, 15).
  - „Tresor“ in der Verschlüsselungs-Karte und im Video sperren (`CLUE_TRESOR`).
  - Keine Adresse 192.0.2.53 und keine in ihrer Nähe. Beispiele nur aus 198.51.100.x und 203.0.113.x.
  - Im Dateien-Video weder „Fotos“, „Dokumente“ noch „privat“ verwenden (`agpc.ts`).
- **Bilderliste D15:**
  - **Brief → Postkarte:** In `encyclopedia/ip-dns.ts:54` „Brief“ durch „Postkarte“ ersetzen.
  - **Telefonbuch:** Bild „Telefonbuch (wie die Kontakte im Handy)“. Formel: „schlägt zum Namen die Nummer nach, hier die Adresse des Geräts“, nie „Telefonnummer“.
  - **Fehlende Einträge:** Verschlüsselung (Geheimschrift auf der Postkarte) und Terminal/Befehl ergänzen.
- **Videos D16:**
  - **Terminal:**
    - Metapher „Bestellen an der Eisdiele“ statt „Schalter“, damit sie nicht mit dem Postamt kollidiert.
    - Zuordnung: `help` ist die Eiskarte, eine Option ist ein Extrawunsch.
    - Hinkt-Szene: „Der Computer führt nur aus, was genau dasteht, und rät nicht.“
  - **Dateien, Hinkt-Szene:** „Eine Schublade wird irgendwann voll, ein Ordner kaum. Er ist nur eine Liste von Namen, die Daten liegen woanders auf dem Speicher.“
  - **„DNS und Ports“ ist überladen:**
    - Ports-Hinkt: „Ein Haus hat wenige Türen, ein Gerät über 65.000 Ports. Offen heißt nur: Dahinter wartet ein Programm auf Anfragen.“
    - Der Erlaubnis-Satz kommt in die Spiel-Szene: „Wie bei echten Türen: offen heißt nicht eingeladen.“
    - Die DNS-Hinkt-Szene weglassen oder das Video teilen.

## Kann
- **Ports:** nur „nummerierte Türen eines Hauses“, nicht „Wohnungstür“.
- **ping:** im Post-Bild als Antwortkarte, „Echo“ nur als Fachwort.
- **Beispielpfad:** `/home/kim/Musik` statt `nova`, weil Nova ein möglicher Hackername ist.
- **ping in der Netzwerk-Karte:** neutral vorstellen.
- **Ausnahmeliste:** „Gateway“ aufnehmen (`handbook.ts:152`).
- **Tresor:** doppeldeutig (Rätsel in M4 und Passwort-Manager), im Playtest beobachten.
- **Handbuch Terminal, „Im echten Leben“:** „Willst du es ausprobieren? Frag eine erwachsene Person.“

Gendern ist korrekt, Angstmache gibt es keine. Die Karten liegen mit diesen Vorschlägen bei 55–62 Wörtern.

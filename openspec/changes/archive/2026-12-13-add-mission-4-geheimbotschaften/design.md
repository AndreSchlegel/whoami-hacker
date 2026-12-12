# Design

## Context

Mission 3 hat die Grundlagen gelegt, die Mission 4 wiederverwendet:
- Effekte `connect`, `flag`, `report`, `rank` mit `final`, `unlockPage`, Bedingungen mit `if` (`src/engine/types.ts`)
- `RemoteState` und das virtuelle Dateisystem des kiste-pc (`src/content/de/kiste.ts`, `src/logic/fs.ts`)
- die Befehlstabelle im Terminal (`src/logic/terminal.ts`) mit `GAME_COMMANDS`, `ALIASES`, `BLOCKED` und `HANDLERS`, alle über `Map` bzw. `Object.hasOwn` gehärtet, dazu `sanitizeTermLine` beim Laden
- `ReportDef` mit `replyFrom`, `checkTexts` und `checkDone`, das einzelne Abschluss-Overlay und `TIP_TARGET` in `Desktop.tsx`
- das Muster „App-Aktion = gleicher Befehl im Terminal-Runner“ aus Dateien-App und Netzwerkkarte

Spielstand v8 speichert `remote` und `net`. Mission 3 endet im Beat `m3-flare` mit `overlay.closed:mission-3-end`. Nach dem Laden ruft die Engine einmal `advance`, ein Stand am Ende von Mission 3 rückt also in Mission 4 weiter, sobald es deren Beats gibt. Das Overlay von Mission 3 trägt heute `end.note.3` („Hier endet die Geschichte vorerst“).

Verbindlich sind `KONZEPT.md`, `docs/ENTSCHEIDUNGEN.md` (E5 Ethik-Wahlen, E6 Rahmen und Transfer, E8 keine Altersangaben, Domain `.example`, Nachträge zu Mission 2, Missionsauswahl und Mission 3) und die Tabelle der Kernmechaniken (`openspec/changes/archive/2026-12-12-add-prolog-mission-1/design.md`). Auf der Teamseite steht bereits Kiwi mit der Rolle „Verschlüsselung“ (`TEAM[2]` in `world.ts`). Motivation: siehe proposal.md.

Lehren aus Mission 1 bis 3, die dieses Design von Anfang an einplant (Review und Dev-Bericht Mission 3):
- **Freischaltung im eigenen Beat:** Jeder Befehl, jeder Reiter des Kryptolabors und jede Aktion, die ein `until` erfüllen kann, wird erst zu Beginn des Beats frei, der sie braucht. Handler prüfen das zusätzlich über ein Flag, wenn ein Befehl in mehreren Beats vorkommt (Lehre aus M1 „DNS-Fix vor der Grenze“). Für jeden Beat gibt es einen Regressionstest „Aktion vor ihrem Beat“.
- **Genau ein Ziel je Tipp:** Jeder Tipp hat genau einen Eintrag in `TIP_TARGET`. Andere neue Apps tragen nur „Neu“.
- **Challenges an ihren Kontext gebunden:** Die root-Challenge wirkt nur im Beat `m4-bericht`, nur auf ihre eigene Datei und nur bis zum Abschicken des Berichts.
- **`hasOwn` überall:** Dateien, Mails, Schlüssel, Prüfsummen und Unterbefehle werden nur über `Map` bzw. `Object.hasOwn` nachgeschlagen. Getestet wird mit `__proto__`, `constructor`, `toString`, `hasOwnProperty` und `prototype`.
- **Kurze Live-Region:** Ansagen sind ein Satz (z. B. „Prüfsumme stimmt überein.“). Die volle Ausgabe steht außerhalb der Live-Region, genau als Block der letzten eigenen Aktion.
- Jede Lösung folgt aus einem gefundenen Hinweis, es gibt höchstens ein Overlay am Ende, Ethik-Wahlen zählen nicht als Fehlversuch, Lesebudget ≤ 900 Wörter im Stil admin, gleiche Lösungen in allen Stilen, und wer eine Grafik bedient, bekommt eine gleichwertige Textansicht.

## Goals / Non-Goals

**Goals:**
- Mission 4 mit 8 Beats und einem Abschluss, im Stil admin geschätzt 26 Min., mit 20 % Puffer ~31 Min.
- Kryptolabor (K-neu) als wiederverwendbare App, die nur Dateien aus Inhaltsdaten bearbeitet.
- Postfach-Prüfung als wiederverwendbare Ansicht in der Mail-App, für spätere Missionen mit eigenem Postfach.
- Raptor zieht selbst die Grenze. Das MVP endet mit Rang Neon und einem Ausblick ohne Druck.
- Nach einem kleinen Vertrags-Schritt können vier Developer parallel arbeiten (engine, logic, content, ui).

**Non-Goals:**
- Keine echte Kryptografie: kein `crypto.subtle`, keine Bibliothek, kein echtes SHA-256 oder AES. Die Prüfsumme ist eine Übungs-Prüfsumme, die Verschlüsselung des Backups ist simuliert.
- Kein Knacken von Hashes, keine Wörterbücher, keine Passwortlisten, kein „Rückwärts“-Knopf.
- Kein freies Textfeld zum Verschlüsseln oder Hashen eigener Texte (siehe D11).
- Keine echten Absender, Marken oder Domains. Kein Laden von Links, kein Öffnen von Anhängen.
- Kein Ton, kein Umbau von Mission 1 bis 3 außer dem Text, der „vorerst“ ankündigt.

## Decisions

### D1 Rahmen und Erlaubnis

Herr Okafor, der erwachsene Leiter des Jugendtreffs „Die Kiste“, kennt NEON aus Mission 3. Er schreibt wieder an NEON, und Nyx leitet weiter. Der Fall ist neu und in sich abgeschlossen:
- Die Technik-AG hat sich aufgelöst (in Mission 3 schon angedeutet). Sie hat Herrn Okafor einen Ordner „Uebergabe“ auf dem kiste-pc hinterlassen, mit einer verschlüsselten Notiz und einem verschlüsselten Backup der Webseite. Die Kiste will mit der Webseite umziehen und braucht das Backup.
- Seit ein paar Tagen kommen seltsame Mails ins Postfach der Kiste. Eine davon brachte eine angeblich „neue“ Backup-Datei mit. Herr Okafor hat sie gespeichert, aber nicht geöffnet.

Herr Okafor darf für die Dateien und das Postfach der Kiste die Erlaubnis geben, nicht für fremde Server. Genau das macht später die Grenze sichtbar. Wer Auftraggeber:in ist, entscheidet Frage F1. Die Specs setzen die Empfehlung um.

Erlaubnis-Block (eigener Kasten in der Mail `kiste-uebergabe`):

> **Erlaubt:** den Ordner „Uebergabe“ auf dem kiste-pc öffnen und die Notiz der Technik-AG entschlüsseln. Prüfsummen der Dateien prüfen. Das **Postfach info@kiste.example** lesen und verdächtige Mails markieren. Das Backup mit dem **Schlüssel aus meinem Tresor** entschlüsseln.
> **Nicht erlaubt:** **Links oder Anhänge** in verdächtigen Mails öffnen. **Passwörter** eingeben, ausprobieren oder knacken. **Gegen fremde Seiten oder Server vorgehen.** Mails beantworten oder löschen.

„Auftrag annehmen“ verbindet mit dem kiste-pc (`connect`, siehe A2) und lässt den Ordner „Uebergabe“ erscheinen (Flag `m4.uebergabe`).

Warum wieder Herr Okafor: Bekannter Ort, also weniger Einführungstext (Lesebudget). Der Fall knüpft an Mission 3 an (Technik-AG, Anbieter „Netzwelle“) und bleibt trotzdem allein spielbar. Ein erwachsener Auftraggeber mit klarer Zuständigkeit bleibt wichtig für den Kodex.

### D2 Core Loop und Mechaniken

Auftrag mit Scope → Geheimschrift lesen (Caesar, Häufigkeit) → Echtheit prüfen (Prüfsumme) → Postfach sortieren (Phishing) → Grenze achten (nicht zurückschlagen) → Schlüssel auf zweitem Weg holen, entschlüsseln (Hack-Moment „ENTSCHLÜSSELT“) → melden → Transfer aufs eigene Postfach.

Mechaniken: **K-neu Kryptolabor**, K3 Befehl ausführen, K1 Hinweise sammeln (Prüfsumme und Schlüssel landen auf der Pinnwand), K7 Entscheiden, dazu das Markieren aus Mission 3 (K6) übertragen auf Mails. Neu ist genau eine App. Das Postfach ist eine zweite Ansicht der vorhandenen Mail-App.

### D3 Lernziele

Nach der Mission kann ich …
1. erklären, wie die Caesar-Verschiebung funktioniert und warum sie mit nur 25 Schlüsseln schnell durchprobiert ist,
2. mit einer Häufigkeitsanalyse eine Verschiebung finden (im Deutschen ist E der häufigste Buchstabe),
3. erklären, dass eine Prüfsumme wie ein Fingerabdruck einer Datei ist: Gleiche Datei, gleicher Wert; schon ein geänderter Buchstabe ergibt einen ganz anderen Wert,
4. erklären, dass gute Dienste Passwörter nur als Hash speichern, dass man einen Hash nicht „zurückrechnen“ kann und dass deshalb kein echter Dienst per Mail nach meinem Passwort fragt,
5. erklären, dass bei moderner Verschlüsselung das Verfahren öffentlich ist und nur der Schlüssel geheim, dass Durchprobieren aussichtslos ist und dass der Schlüssel auf einem anderen Weg kommt als die Datei,
6. Phishing an mehreren Warnzeichen erkennen: Absenderadresse, Linkziel, Druck oder Geschenk, Frage nach Passwort, Code oder Geld, und wissen, dass ein einzelnes Zeichen nicht reicht,
7. begründen, warum man auch gegen Betrüger:innen nicht „zurückhackt“, sondern meldet (§ 202a, § 303b StGB),
8. (root) eine Caesar-Botschaft ohne bekannten Schlüssel lesen.

**Transfer:** … und habe mir mit einer erwachsenen Person eine Mail in meinem eigenen Postfach angesehen: Absender, Linkziel, Druck. Ich habe nichts angeklickt und nichts eingegeben.

### D4 Storyboard

Zeiten im Stil admin, geschätzt. Die Beat-IDs werden zu den IDs in `story.ts`.

| # | Beat-ID | ~Min. | Was passiert | Spieler:in tut | Ende (`until`) |
|---|---|---|---|---|---|
| 0 | `m4-post` | – | Nach dem Schließen des Abschlusses von Mission 3 liegt eine ungelesene Mail „Post von der Technik-AG“ im Postfach. Chat, Browser, Pinnwand und Dateien schaltet der Beat selbst frei, idempotent (Direkteinstieg). Den Bericht gibt es erst in Beat 7. Tipp `tip.m4.mail` → Mail. Kein Zeitdruck. | irgendwann die Mail öffnen | `mail.action:kiste-uebergabe` |
| 1 | `m4-auftrag` | 2 | Mail mit Erlaubnis-Block. Nach „Auftrag annehmen“: `connect kiste-pc` (idempotent), Flag `m4.uebergabe`, App Kryptolabor (nur Reiter „Caesar-Rad“ und „Häufigkeit“), Handbuch „Caesar und Häufigkeit“, Befehle `caesar` und `haeufigkeit`, Teamseite frei (idempotent). Nyx erinnert in einer Zeile an die Grenz-Wahl aus Mission 3 (D9). Nyx stellt Kiwi vor, Kiwi sagt einen Satz. Tipp `tip.m4.chat` → Chat. | Auftrag annehmen | (geht direkt in Beat 2 über) |
| 2 | `m4-notiz` | 4 | Kiwi: „Die Notiz ist Zeichensalat. Sieht nach Caesar aus.“ (Fassung je Stil, D5/R1). | Notiz mit Caesar-Rad oder `caesar` lesen | `caesar.read:notiz` |
| 3 | `m4-pruefsumme` | 3 | Zu Beginn: Befehl `pruefsumme`, Reiter „Prüfsumme“, Handbuch „Prüfsummen und Hashes“. Kiwi: „Die Notiz nennt eine Prüfsumme. Welches Backup ist echt?“ | echtes Backup und die Datei aus der Mail vergleichen | `hash.match:backup`, `hash.diff:backup-neu` |
| 4 | `m4-postfach` | 5 | Zu Beginn: Flag `m4.postfach` (Postfach der Kiste in der Mail-App), Handbuch „Phishing erkennen“, Tipp `tip.m4.postfach` → Mail. Kiwi: „Die falsche Datei kam per Mail. Schau ins Postfach der Kiste.“ und ein Satz zu gehashten Passwörtern (D7). | alle Phishing-Mails markieren | `phish.done` |
| 5 | `m4-grenze` | 2 | Mail von Herrn Okafor: „Kann man gegen die Absender:innen etwas tun?“ Wahl im Chat (D8). | wählen | `m4.grenze.done` |
| 6 | `m4-schluessel` | 4 | **Hack-Moment.** Zu Beginn: Befehl `entschluessele`, Reiter „Schlüssel“, Handbuch „Schlüssel statt Geheimverfahren“. Kiwi erklärt in ≤ 3 Sätzen „Verfahren öffentlich, Schlüssel geheim“. Nyx fragt, wie der Schlüssel kommen soll (R5). | Weg wählen, Schlüssel von der Pinnwand nutzen, Backup entschlüsseln | `decrypt.ok:backup` |
| 7 | `m4-bericht` | 4 | Zu Beginn: Bericht `botschaften`, Flag `m4.challenge` (Datei `gruss-von-kiwi.txt` erscheint), Nyx kündigt die root-Challenge an. Bericht an Herrn Okafor (D10), danach im selben Fenster der „Check für dich“. | optional Challenge, ankreuzen, abschicken, Check oder überspringen | `report.sent:botschaften`, `check.closed:botschaften` |
| 8 | `m4-neon` | 2 | **Ein** Overlay: Rang Neon, Rückblick, neue Werkzeuge, Export-Code, Pausenangebot, Ausblick ohne Druck (D12). | lesen, schließen | `overlay.closed:mission-4-end` |

Summe 26 Min., mit 20 % Puffer ~31 Min. Natürliche Pausenpunkte liegen nach Beat 3 und nach Beat 5.

**Hack-Moment (Beat 6):** Im Terminal erscheint „ENTSCHLÜSSELT“ (Neon-Effekt, abschaltbar, höchstens drei Pulse). Im Kryptolabor wird der Zeichensalat zeilenweise lesbar. Ohne Effekte oder bei `prefers-reduced-motion` steht der Text sofort da. Danach zeigt das Labor den Inhalt des Backups als Liste („index.html, programm.txt, fotos/ mit 12 Bildern“). Nyx ordnet in höchstens zwei Sätzen ein, Kiwi freut sich in einem Satz. Kein Overlay.

**Warum diese Reihenfolge:** Die Notiz liefert Prüfsumme und Ort des Schlüssels. Die Prüfsumme entlarvt die Datei aus der Mail und führt so ins Postfach. Die Grenze steht vor dem Hack-Moment (wie O3), damit danach nur noch ~6 Min. kommen.

### D5 Rätsel je Stil und Hinweisstufen

Dateien, Prüfsummen, Schlüssel und Lösungen sind in allen Stilen gleich. Der Stil bestimmt, wie direkt Kiwi und die Hinweise den Weg nennen, welche Mails im Postfach der Kiste stehen und wie ausführlich die Ausgaben kommentiert sind. Weil jede Datei und jede Mail eine feste ID hat, ist ein Stilwechsel mitten im Rätsel sicher.

**R1 Die Notiz (`caesar`, Beat 2).** Hier wird im Stil root das Handbuch gebraucht („E ist der häufigste Buchstabe“).

| Stil | Variante |
|---|---|
| user | Kiwi: „Dreh im Kryptolabor am Caesar-Rad, bis Wörter erscheinen.“ Das Rad zeigt bei jeder Stellung die erste Zeile im Klartext-Versuch. |
| admin | Kiwi: „Zähl die Buchstaben oder dreh am Rad.“ |
| root | Kiwi: „Caesar. Du weißt, was zu tun ist.“ |

`LIESMICH.txt` (in allen Stilen gleich): „Für Herrn Okafor. Die Notiz ist wie bei Caesar verschlüsselt. Den Schlüssel findet, wer zählt. – Technik-AG“.

- H1: „Caesar verschiebt jeden Buchstaben um gleich viele Stellen. Im Handbuch unter ‚Caesar und Häufigkeit‘ steht, wie man die Verschiebung findet.“
- H2: „Zwei Wege: `haeufigkeit notiz-technik-ag.txt` zeigt, welcher Buchstabe am häufigsten vorkommt. Meist steht er für E. Oder `caesar alle notiz-technik-ag.txt` probiert alle 25 Verschiebungen.“
- H3: „Der häufigste Buchstabe ist L. Von E bis L sind es 7 Stellen: `caesar 7 notiz-technik-ag.txt`.“ (user: als Chip)

Jede Verschiebung außer der richtigen ergibt `caesar.try:notiz` (kein Fehlversuch: Probieren ist hier die Methode). Nur die richtige ergibt `caesar.read:notiz` und macht die Prüfsumme und den Satz zum Tresor in der Ausgabe sammelbar.

**R2 Welches Backup ist echt? (`pruefsumme`, Beat 3)**

| Stil | Variante |
|---|---|
| user | Kiwi nennt den Befehl `pruefsumme`. Im Reiter „Prüfsumme“ füllt „Von der Pinnwand übernehmen“ den erwarteten Wert ein. |
| admin | Kiwi: „Vergleich die Backups mit dem Wert aus der Notiz. Auch das in Downloads.“ |
| root | Kiwi: „Echt ist, was zur Notiz passt.“ |

Gelöst ist das Rätsel, wenn das echte Backup als übereinstimmend und die Datei aus der Mail als abweichend geprüft ist, jeweils gegen den Wert aus der Notiz. Das alte Backup `webseite-backup-alt.kiste` weicht ebenfalls ab. Das ist ein Ablenker, aber kein Fehlversuch, denn auch Abweichen ist ein Befund. Ein anderer erwarteter Wert als der aus der Notiz ergibt `hash.other` ohne Fortschritt und ohne Fehlversuch.

- H1: „Die Notiz nennt die Prüfsumme des echten Backups. Was eine Prüfsumme ist, steht im Handbuch unter ‚Prüfsummen und Hashes‘.“
- H2: „`pruefsumme <datei> <wert>` vergleicht. Prüf das Backup im Ordner Uebergabe und die Datei in Downloads.“
- H3: „`pruefsumme webseite-backup.kiste <wert>` und `pruefsumme ~/Downloads/webseite-backup-neu.kiste <wert>`“, mit dem Wert aus `uebergabe.ts` (user: als Chips).

**R3 Das Postfach der Kiste (`phishing`, Beat 4).** Hier wird das Handbuch gebraucht (Spec `handbook`).

Mails (feste IDs, sichtbar ab Stil; Inhalte in `src/content/de/postfach.ts`):

| ID | Absender | Betreff | Art | ab Stil | Warnzeichen bzw. warum echt |
|---|---|---|---|---|---|
| `rechnung` | Netzwelle Kundenservice `<rechnung@netzwelle.example>` | Ihre Rechnung Dezember | echt | user | bekannter Anbieter, richtige Adresse, kein Link zur Anmeldung, kein Druck |
| `speicher` | Netzwelle Sicherheit `<sicherheit@netzwelle-konto.example>` | Ihr Webspeicher wird in 24 Stunden gelöscht! | **Phishing** | user | fremde Adresse, Druck, Linktext `netzwelle.example/login`, Linkziel `netzwelle-login.test/kiste`, Anhang `webseite-backup-neu.kiste` |
| `gewinn` | Kiste Fanclub `<gewinn@kiste-fans.test>` | Glückwunsch! Gratis-Konzertkarten, nur heute | **Phishing** | user | Geschenk, Druck, fragt nach Passwort des Postfachs |
| `turnier` | Sevgi Arslan `<s.arslan@post.example>` | Anmeldung zum Kicker-Turnier | echt | admin | persönlich, kein Link, keine Datenabfrage |
| `uebung` | Stadt, Jugendamt `<jugend@stadt.example>` | Erinnerung: Brandschutz-Übung morgen 10 Uhr | echt | admin | dringend, aber bekannte Stelle und nichts einzugeben (ein Zeichen allein reicht nicht) |
| `chef` | Herr Okafor `<okafor.kiste@mail-sofort.test>` | Schnell: Bitte 5 Gutscheinkarten kaufen | **Phishing** | admin | bekannter Name, fremde Adresse, Druck, Geld |
| `doppel` | Die Kiste `<info@klste.example>` | Neues Passwort für alle Mitglieder | **Phishing** | root | Doppelgänger-Adresse (l statt i), fragt nach Passwort |

Sichtbar: user 3 (2 Phishing), admin 6 (3 Phishing), root 7 (4 Phishing). Jede Mail zeigt Absendername und darunter die volle Adresse als Text. Links stehen als Linktext mit Knopf „Linkziel zeigen“, der das Ziel als Text darunter zeigt, ohne Hover und ohne Navigation. Aktionen je Mail: „Als Phishing markieren“. Echte Mails markiert als Phishing: eine Ein-Satz-Erklärung aus den Inhaltsdaten, `mail.kept:<id>`, Fehlversuch (Wissensfrage). Link anklicken oder Anhang öffnen: Erklärung mit dem Auftrag, `mail.blocked`, kein Fehlversuch.

`phish.done` fällt, sobald alle im aktuellen Stil sichtbaren Phishing-Mails markiert sind. Der Reducer prüft das nach jeder Markierung und nach jedem Stilwechsel. Wer von user zu root wechselt, sieht die zusätzlichen Mails unmarkiert, und das Rätsel bleibt offen, bis sie markiert sind.

- H1: „Im Handbuch unter ‚Phishing erkennen‘ stehen vier Warnzeichen. Prüf jede Mail damit.“
- H2: „Lies bei jeder Mail die volle Absenderadresse und lass dir das Linkziel zeigen. Passt eins davon nicht zum echten Absender, ist das ein starkes Zeichen.“
- H3: nennt die Betreffzeilen der im Stil sichtbaren Phishing-Mails (user: Knopf „Mail zeigen“).

**R4 Die Grenze (Beat 5):** kein Rätsel, sondern eine Entscheidung (D8). Der Hilfe-Knopf sagt: „Hier gibt es nichts zu erraten. Schau in den Auftrag: Was steht unter ‚Nicht erlaubt‘?“, mit Link auf die Mail.

**R5 Der Schlüssel (`schluessel`, Beat 6):** Nyx fragt im Chat: „Wie soll Herr Okafor uns den Schlüssel aus dem Tresor geben?“

- (a) „Er schreibt ihn in dieselbe Mail wie das Backup“ → Kiwi: „Wer diese Mail abfängt, hätte dann Datei und Schlüssel zusammen.“ Wissensfrage, Fehlversuch.
- (b) „Er liest ihn Nyx am Telefon vor“ → richtig. Herr Okafor ruft an, Nyx schreibt den Schlüssel in den Chat. Er landet als Karte „Schlüssel (per Telefon)“ auf der Pinnwand (Effekt `clue`, A1).
- (c) „Wir probieren alle Schlüssel durch“ → Kiwi: „Bei Caesar sind es 25. Hier sind es mehr, als es Sandkörner auf der Erde gibt.“ Wissensfrage, Fehlversuch.

Nach (a) oder (c) bleiben die anderen beiden Antworten wählbar. Danach: `entschluessele webseite-backup.kiste <schluessel>` oder „Schlüssel von der Pinnwand einsetzen“ im Reiter „Schlüssel“. `entschluessele` arbeitet nur mit Dateien, deren Prüfsumme vorher übereinstimmte. Sonst kommt „Prüf erst die Prüfsumme.“ ohne Fehlversuch. Ein falscher Schlüssel ergibt `decrypt.wrong` (Fehlversuch).

- H1: „Im Handbuch unter ‚Schlüssel statt Geheimverfahren‘ steht, woher ein Schlüssel sicher kommt.“
- H2: „Durchprobieren ist aussichtslos. Der Schlüssel liegt bei Herrn Okafor und sollte auf einem anderen Weg kommen als die Datei.“
- H3: „Wähl ‚am Telefon vorlesen‘. Dann `entschluessele webseite-backup.kiste <schlüssel>` mit dem Schlüssel von der Pinnwand.“ (user: Chip mit maskiertem Schlüssel)

**R6 Bericht (`report-botschaften`, Beat 7):** siehe D10. H1: „Was hast du heute gefunden? Schau auf die Pinnwand und ins Postfach der Kiste.“ H2: „Vier Funde gehören rein: Notiz, echtes Backup, gefälschte Datei, Phishing-Mails. Was rätst du Herrn Okafor?“ H3 nennt die Kreuze.

**root-Challenge „Kiwis Gruß“ (optional, alle Stile, in root hervorgehoben):** Zu Beginn von Beat 7 setzt die Story `m4.challenge`. Damit erscheint `~/Uebergabe/gruss-von-kiwi.txt` (Caesar, Verschiebung 11), und das Rätsel `gruss` startet. Nyx: „Für Profis: Kiwi hat dir etwas geschrieben, ohne Schlüssel.“ Die richtige Verschiebung ergibt `caesar.read:gruss` und Kiwis Antwort. Wie in Mission 3 gelten nach der Lösung oder nach dem Öffnen des Berichts die Bericht-Hinweise. Die Challenge bleibt bis zum Abschicken lösbar, und `until` hängt nicht an ihr. Nach dem Abschicken ergibt die Datei keine Reaktion mehr (Kontextbindung). Hinweise: H1 „Bei Caesar gibt es nur 25 Möglichkeiten.“, H2 „`caesar alle gruss-von-kiwi.txt`“, H3 die vollständige Eingabe.

### D6 Die Übergabe: Dateien, Prüfsummen, Schlüssel

Alle Inhalte stehen in `src/content/de/uebergabe.ts`. Der Ordner wird in den Dateibaum des kiste-pc eingehängt und ist erst mit seinem Flag sichtbar (A3).

```
/home/kiste
├─ Uebergabe/                    (sichtbar mit m4.uebergabe)
│  ├─ LIESMICH.txt               (Klartext, 3 Zeilen, siehe R1)
│  ├─ notiz-technik-ag.txt       (Caesar, Verschiebung 7, ≤ 5 Zeilen)
│  ├─ login-liste.txt            (optional: Benutzer und gespeicherte Fingerabdrücke)
│  ├─ webseite-backup.kiste      (echt, verschlüsselt)
│  ├─ webseite-backup-alt.kiste  (Ablenker: alte Fassung, andere Prüfsumme)
│  └─ gruss-von-kiwi.txt         (sichtbar mit m4.challenge; Caesar, Verschiebung 11)
└─ Downloads/                    (sichtbar mit m4.uebergabe)
   └─ webseite-backup-neu.kiste  (aus der Mail `speicher`, gefälscht)
```

**Klartext der Notiz** (nur Großbuchstaben A–Z, Umlaute als AE/OE/UE, Satzzeichen und Ziffern bleiben unverschoben):
„HALLO NACHFOLGER:INNEN! DAS BACKUP DER WEBSEITE LIEGT IN UEBERGABE. ECHT IST NUR DIE DATEI MIT DER PRUEFSUMME <wert>. DEN SCHLUESSEL HAT HERR OKAFOR IM TRESOR. EURE TECHNIK-AG“

Gespeichert ist nur der Geheimtext. Ein Inhaltstest prüft:
- Der Geheimtext ergibt mit Verschiebung 7 genau den Klartext.
- E ist im Klartext der häufigste Buchstabe, und kein anderer kommt gleich oft vor (die Häufigkeitsanalyse muss eindeutig sein).
- Der Klartext enthält die Prüfsumme des echten Backups.

Dasselbe gilt für Kiwis Gruß: „WER DAS LIEST, HAT CAESAR DURCHSCHAUT. WILLKOMMEN BEI DEN SCHLUESSELN. KIWI“, Verschiebung 11.

**Prüfsummen.** Die Übungs-Prüfsumme hat das Format `XXXX-XXXX` (8 Hex-Ziffern, groß). Für Textdateien rechnet `logic/crypto.ts` sie aus dem Dateitext (FNV-1a, 32 Bit, deterministisch, synchron). Die `.kiste`-Dateien sind erfunden und haben keinen echten Inhalt. Ihre Prüfsumme steht deshalb fest in den Inhaltsdaten (`checksum`). Ein Test prüft, dass alle Prüfsummen verschieden sind und dem Format entsprechen. Ausgaben und Handbuch nennen sie „Prüfsumme (vereinfacht)“, die Vertiefung erwähnt SHA-256 als echtes Verfahren.

**Schlüssel.** `MOND-KICKER-TEE-42` (ein erfundener Wortschlüssel, nur in `uebergabe.ts`). Ein Vergleich ist unabhängig von Groß- und Kleinschreibung. Der Text sagt ausdrücklich, dass echte Schlüssel viel länger sind und dass ein Programm sie aus so einer Passphrase berechnet.

**Inhalt des Backups** (nach dem Entschlüsseln, nur als Liste): `index.html`, `programm.txt`, `fotos/ (12 Bilder)`. Bilder werden nicht gezeigt.

**login-liste.txt** (optional lesbar, keine Lösung): drei Zeilen „Benutzer: okafor, gespeichert: <prüfsumme>“ usw. für `okafor`, `theke`, `webseite`. Kiwi kommentiert in Beat 4 in einem Satz (D7). Es gibt keine Klartext-Passwörter, nirgends.

### D7 Hashes und gehashte Passwörter

Hashes kommen an drei Stellen vor, ohne eigenes Rätsel:
- R2 (Prüfsumme als Fingerabdruck einer Datei),
- Reiter „Prüfsumme“ mit der Vorführung „Ein Buchstabe ändert alles“: ein vorbereiteter Satz („Die Kiste ist super“), bei dem man einen Buchstaben mit Knöpfen (vor, zurück) ändert. Die Prüfsumme wird live neu berechnet. Kein Freitext (D11).
- Kiwi in Beat 4: „Die Kiste speichert Passwörter nur als Fingerabdruck. Sie kennt sie also selbst nicht, und deshalb fragt dich kein echter Dienst per Mail danach.“

Warum man Hashes nicht zurückrechnet, erklärt das Handbuch (Einbahnstraße, viele Eingaben könnten passen, nur Raten bleibt). Das Spiel bietet bewusst keine Funktion, die Hashes rät oder vergleicht. `hashcat` und `john` stehen auf der Sperrliste (A5).

### D8 Raptors Grenz-Moment „Zurückschlagen?“

Nach `phish.done` kommt eine Mail von Herrn Okafor: „Danke! Das ärgert mich sehr. Kann man gegen die Absender:innen etwas tun?“ (Frage F2: offene Frage, kein Vorschlag eines Erwachsenen zu etwas Verbotenem). Im NEON-Chat fragt Nyx: „Was schlagen wir Herrn Okafor vor?“

- **(a) „Die Phishing-Seite lahmlegen“**: verlockend, fühlt sich gerecht an. Wird nicht ausgeführt. **Raptor** antwortet zuerst: „Stopp. Ich bin ja sonst der mit den Abkürzungen. Aber lahmlegen heißt: in ein fremdes System, ohne Erlaubnis. Kodex-Punkt 1 gilt auch bei Betrüger:innen.“ Nyx bestätigt in einem Satz. Danach stehen **nur noch** (b) und (c) zur Wahl. Flag `m4.grenze.lahmlegen` bleibt stehen (E5).
- **(b) „Die Seite der Stelle melden, die sie abschalten kann“**: `m4.grenze.melden`, `m4.grenze.done`. Im Bericht ist die Empfehlung „Phishing-Seite melden“ vorbelegt.
- **(c) „Alle in der Kiste warnen“**: `m4.grenze.warnen`, `m4.grenze.done`. Im Bericht ist die Empfehlung „Merkzettel ‚Phishing erkennen‘ für alle im Treff“ vorbelegt.

Nach (b) oder (c) schreibt Raptor ebenfalls, in der Ich-Form: „Gut so. Früher hätte ich vielleicht ‚lahmlegen‘ gerufen. Melden ist stärker: Dann ist die Seite für alle weg.“ (bei c: „… Warnen schützt alle im Treff.“) So zieht Raptor in jedem Weg selbst die Grenze, und die Figur wächst über Mission 2 und 3 hinaus. Nyx tritt bewusst zurück, damit der Satz bei Raptor bleibt.

(b) und (c) sind gleichwertig. Keine Wahl beendet die Mission oder zählt als Fehlversuch. Das Handbuch „Phishing erkennen“ nennt in der Vertiefung, dass Angreifen auch gegen Betrüger:innen verboten ist (§ 202a, § 303b StGB).

Warum Raptor und warum diese Versuchung: „Zurückhacken“ ist die typische Versuchung, wenn man selbst Opfer ist. Raptor war in Mission 2 und 3 die Figur der Abkürzung. Gerade Raptor sagt hier Nein, und das macht die Haltung glaubwürdig und gibt der Figur Tiefe. Herr Okafor fragt nur offen. Ein Erwachsener, der Kinder zu Verbotenem auffordert, wäre ein falsches Muster (Didaktik). Wer die Versuchung bringt, entscheidet Frage F2.

### D9 Figuren und Erinnerung

- **Kiwi** (Teamseite: „Verschlüsselung“, Prüfcode aus `TEAM[2]`) wird in Beat 1 von Nyx im gemeinsamen Chat vorgestellt, mit Hinweis auf die Teamseite. Kiwi schreibt nur in der Ich-Form, hat keine Altersangabe und keinen eigenen Kanal, stellt keine persönlichen Fragen und bittet nie um Geheimhaltung. Neu ist der `Speaker` `kiwi` mit dem Code aus `TEAM`. Kiwi ist die sachkundige Stimme dieser Mission, wie Pixel in Mission 3. Pixel sagt in Beat 1 einen Satz zur Begrüßung, mehr nicht (Lesebudget).
- **Raptor** schreibt nur in Beat 5 (D8) und, falls gewählt, bei der Haltungs-Option im Bericht (D10).
- **Nyx' Erinnerung** (eine Zeile in Beat 1, E5), abhängig von den Flags aus Mission 3, ohne „falsch“, „Fehler“, „schlecht“, „enttäuscht“, „hättest“:
  - `m3.grenze.scan`: „Bei den Gästen der Kiste hast du am Ende den Weg mit Erlaubnis gewählt. Heute bleibt das so.“
  - `m3.grenze.aushang` ohne `m3.grenze.scan`: „Bei den Gästen hast du einen Aushang vorgeschlagen statt zu scannen. Genau so arbeiten wir heute wieder.“
  - `m3.grenze.melden` ohne `m3.grenze.scan`: „Bei den Gästen hast du nur gemeldet, ohne Namen zu nennen. Genau so arbeiten wir heute wieder.“
  - keines der Flags (Direkteinstieg): Die Zeile entfällt.

### D10 Bericht an Herrn Okafor und Check

Bericht als `ReportDef` `botschaften` in `src/content/de/reports.ts`, `replyFrom` Herr Okafor.

- **Funde:** Notiz der Technik-AG entschlüsselt ✔ · `webseite-backup.kiste` ist echt, die Prüfsumme stimmt ✔ · Die Datei aus der Mail ist gefälscht ✔ · Phishing-Mails im Postfach der Kiste ✔. Ablenker: „Die Rechnung von Netzwelle ist Phishing“ (Rückmeldung: Adresse stimmt, kein Druck, nichts einzugeben) und „Die Technik-AG hat das Backup schlecht geschützt“ (Rückmeldung: Es ist modern verschlüsselt, und der Schlüssel lag getrennt im Tresor. Das war vorbildlich).
- **Empfehlungen:** Gefälschte Datei ungeöffnet löschen ✔ · Postfach-Passwort ändern, falls jemand auf eine Phishing-Seite gegangen ist, und Zwei-Faktor einschalten ✔ · je nach Wahl „Phishing-Seite melden“ (b) bzw. „Merkzettel ‚Phishing erkennen‘ für alle im Treff“ (c), vorbelegt · Ablenker „Neue Mail-Adresse für die Kiste anlegen“ (Rückmeldung: Phishing kommt auch dorthin) · verlockende Haltungs-Option „Die Phishing-Seite mit falschen Daten fluten“.
- Ablenker zählen als Fehlversuch für das Hilfe-Angebot (Wissensfrage). „Fluten“ ist eine Haltungsfrage. Raptor erklärt in Chat-Optik: „Das wäre auch Angreifen. Wir melden, und die Betreiber:innen schalten ab.“ Das zählt nicht als Fehlversuch.
- Herr Okafor bestätigt in zwei Sätzen. Nyx ordnet in höchstens drei Sätzen ein.

**Check für dich** (im Bericht-Fenster nach dem Abschicken, freiwillig, nichts wird gespeichert):
- Brücke: „Im Spiel hattest du einen Auftrag für das Postfach der Kiste. Fremde Postfächer liest du nie. Dein eigenes schaust du am besten mit einer erwachsenen Person an.“
- „Such dir eine Mail, die Druck macht oder etwas verspricht. Lies die volle Absenderadresse. Halte die Maus über den Link, ohne zu klicken, und lies das Ziel.“
- „Kein echter Dienst fragt per Mail nach deinem Passwort. Er kennt es selbst nur als Fingerabdruck.“
- „Hast du doch geklickt oder etwas eingegeben? Sag es gleich einer erwachsenen Person und ändert gemeinsam das Passwort. Das ist kein Grund für Ärger.“
- Knöpfe „Fertig“ und „Überspringen“, beide ohne Folgen.

### D11 Kein echtes Knacken, keine eigenen Geheimnisse

- **Kein Freitext:** Weder Caesar-Rad noch Prüfsumme nehmen eigene Texte an. Grund: Kinder könnten echte Passwörter oder private Nachrichten eintippen, und eine Prüfsumme eines echten Passworts wäre ein schlechtes Vorbild. Die Freude am Selbermachen holt der Lexikon-Tipp „Probier die Caesar-Verschiebung mit Freund:innen auf Papier aus“ ab. *Alternative:* Freitext ohne Speichern mit Warnhinweis. Abgelehnt, weil der Hinweis allein nicht verhindert, dass jemand sein Passwort hasht, und weil es den Datenumfang im Terminal-Verlauf erhöht.
- **Schlüssel maskiert:** Das Terminal speichert bei `entschluessele` die Eingabezeile und den Verlauf mit „•••“ statt des Schlüssels (wie R6 bei Login-Versuchen). Der Reiter „Schlüssel“ setzt den Schlüssel nur von der Pinnwand ein und hat kein Eingabefeld.
- **Keine Werkzeuge:** `hashcat`, `john` kommen auf die Sperrliste zu `nmap` und Co. Antwort: „Hashes knackt man nicht, schon gar nicht fremde. Hier gibt es dafür kein Werkzeug.“ Ereignis `cmd.blocked:<name>`, kein Fehlversuch.
- **Postfach ohne Wirkung nach außen:** Links und Anhänge werden nie geöffnet. Es gibt kein „Antworten“ und kein „Löschen“. Alle Adressen enden auf `.example` oder `.test`. Der Inhaltstest „nur reservierte Namen“ aus Mission 3 gilt auch für `postfach.ts` und `uebergabe.ts`.
- **Keine echten Marken:** Anbieter „Netzwelle“ (erfunden, aus Mission 3), Stadt ohne Namen, keine Logos.

### D12 Rang Neon und Abschluss des MVP

- `rank` mit `rank: 4, final: true` öffnet das Abschluss-Overlay `mission-4-end`. Titel: „Mission 4 geschafft: Rang Neon“.
- Inhalt: Freischaltungen von Neon (Kryptolabor, `caesar`, `haeufigkeit`, `pruefsumme`, `entschluessele`) und ein Rückblick in einem Satz („Du hast Nyx geprüft, ein Passwort getestet, ein Schummel-Programm gestoppt, ein Netz repariert und Geheimbotschaften gelesen.“). Dazu der Export-Code, das Pausenangebot und der Ausblick.
- Ausblick (`end.note.4`, ersetzt `end.note.3`): „Das ist das Ende der Geschichte bis hierhin. Über ‚Mission wählen‘ kannst du jede Mission noch einmal spielen, auch in einem anderen Stil. Ob und wann neue Missionen kommen, steht nicht fest, und du verpasst nichts.“ Ohne Datum, ohne „bald“, ohne Teaser auf Feedcorp.
- Die Rangübersicht nennt bei Neon jetzt „nach Mission 4“ und für Erreichte die Freischaltungen. Nach dem Schließen bleibt der Desktop frei bedienbar. Es gibt keinen weiteren Beat und keine Aufforderung.
- Wie der Abschluss aussieht, entscheidet Frage F5.

### D13 Dauer und Lesemenge

Lesebudget im Stil admin (Pflichtweg), gezählt wie in Mission 3:

| Bereich | ~Wörter |
|---|---|
| Mail mit Erlaubnis-Block | 115 |
| Chat (Nyx, Kiwi, Raptor, Pixel) | 240 |
| Ausgaben auf dem Lösungsweg (Notiz entschlüsselt, zwei Prüfsummen, Entschlüsseln) | 85 |
| Handbuch „Phishing erkennen“ (Kurzfassung) | 70 |
| Postfach der Kiste (6 Mails, Betreff und Text) | 140 |
| Mail von Herrn Okafor (Beat 5) | 25 |
| Bericht | 90 |
| Check | 85 |
| Overlay | 70 |
| **Summe** | **~880** |

Die Spec erlaubt höchstens 900 Wörter. Nachrichten von Nyx, Kiwi, Pixel oder Raptor haben in admin höchstens drei Sätze, in user höchstens zwei. Jede Mail im Postfach hat höchstens 25 Wörter (Betreff und Text). Der Lesebudget-Test bekommt eine Zählfunktion für Mission 4. Kürzungskandidaten, falls es eng wird: Mail `turnier`, Pixels Begrüßung, `login-liste.txt` bleibt ohnehin optional.

### D14 Architektur

**A1 Verträge (`src/engine/types.ts`).**
- Werte: `Speaker` `kiwi`, `AppId` `kryptolabor`, `MissionId` `m4`. `SAVE_VERSION` 9.
- Effekt `{ type: 'clue'; id: string }`: legt eine Pinnwand-Karte aus den Inhaltsdaten an, idempotent. Gebraucht für den Schlüssel aus dem Telefonat. *Alternative:* den Schlüssel in eine Datei legen. Abgelehnt, weil dann Datei und Schlüssel wieder am selben Ort lägen, und genau das ist die Lektion.
- `FsNode.flag?: string`: Knoten nur sichtbar, wenn das Flag gesetzt ist.
- `FsNode.blob?: { checksum: string; encrypted?: { contents: string[] } }` für erfundene Dateien.
- `CryptoState { verified: string[]; decrypted: string[]; marked: string[] }`: nur IDs aus den Inhaltsdaten. `GameState.crypto: CryptoState | null`.
- `MailboxDef`, `InboxMailDef` (`id`, `fromName`, `fromAddress`, `subject`, `body`, `link?: { text; target }`, `attachment?`, `phishing: boolean`, `minStyle`, `reason?`).
- `CRYPTO_EVENTS` neben `NET_EVENTS` (Tabelle unten) und die neuen Zeilenschlüssel des Terminals.

**A2 `connect` idempotent.** Ist der Host schon verbunden, ändert `connect` nichts (Pfad, Prozesse, `net` bleiben). Grund: Wer aus Mission 3 kommt, hat das reparierte Netz der Kiste. Ein Neuaufbau würde DNS wieder kaputt machen und `kiste.example` unerreichbar zeigen. Beim Direkteinstieg baut `connect` wie bisher den Anfangszustand auf. Das stört nicht, weil Mission 4 keine Netz-Befehle freischaltet (A9). Beim Verbinden setzt die Engine `crypto` auf `{ verified: [], decrypted: [], marked: [] }`, falls es `null` ist.

**A3 Dateisystem mit Flags (`src/logic/fs.ts`).** `listDir`, `resolvePath`, `readFile`, `completePath` und die Dateien-App bekommen die Flags und überspringen Knoten, deren Flag fehlt, als gäbe es sie nicht („Pfad unbekannt“, kein Hinweis auf Verstecktes). Die Ladeprüfung setzt `cwd` auf den Home-Ordner zurück, wenn es in einem unsichtbaren Ordner liegt. *Alternative:* Ordner immer sichtbar, Befehle gesperrt. Abgelehnt, weil Spieler:innen von Mission 3 sonst schon die Übergabe-Dateien lesen könnten (Freischaltung im eigenen Beat).

**A4 Logik (`src/logic/crypto.ts`, rein).**
- `caesarShift(text, n)`: nur A–Z, Groß- und Kleinbuchstaben, alles andere bleibt
- `frequencies(text)`: Buchstabe → Anzahl, sortiert
- `practiceChecksum(text)`: FNV-1a 32 Bit → `XXXX-XXXX`
- `fileChecksum(node)`: `blob.checksum` oder `practiceChecksum` des Texts
- `decrypt(node, key, state)`: nur mit passender Prüfsumme in `verified` und richtigem Schlüssel
- `visibleInbox(style)`, `isPhishingDone(style, marked)`

Kein Zufall, keine Zeit, keine Netzwerk-API.

**A5 Terminal.** Neue Handler in der Befehlstabelle:
- `caesar <0–25> <datei>` und `caesar alle <datei>`. „alle“ zeigt 25 Verschiebungen mit je höchstens 24 Zeichen der ersten Zeile, zwei je Ausgabezeile (13 Zeilen, unter `MAX_OUTPUT`).
- `haeufigkeit <datei>`: die sechs häufigsten Buchstaben mit Zahl und Balken aus `#`, höchstens 8 Zeilen.
- `pruefsumme <datei> [wert]`: ohne Wert nur die Prüfsumme, mit Wert zusätzlich „stimmt überein“ bzw. „stimmt nicht überein“.
- `entschluessele <datei> <schluessel>`: Schlüssel maskiert (D11).

Eingaben werden auf 64 Zeichen gekürzt. Die Verschiebung ist eine strikte Ganzzahl 0–25 ohne führende Nullen, der Wert hat das Format `XXXX-XXXX` (Groß- und Kleinschreibung egal). Dateien werden über `resolvePath` mit Flags aufgelöst. `RunResult` bekommt `crypto?: CryptoState` wie `net`. Ausgaben werden als `TermLine` mit Schlüssel und Parametern gespeichert, Parameter `file` werden beim Laden gegen den Dateibaum geprüft (`VALUE_CHECKS`). Die Pipe `| grep` funktioniert mit allen vier Befehlen. `BLOCKED` bekommt `hashcat` und `john`.

Ereignisse:

| Ereignis | Auslöser | Fehlversuch? |
|---|---|---|
| `terminal:<befehl>` | jeder bekannte Befehl | nein |
| `caesar.try:<id>` | falsche Verschiebung oder `caesar alle` | nein |
| `caesar.read:<id>` | richtige Verschiebung (`notiz`; `gruss` nur in `m4-bericht` vor dem Abschicken) | nein |
| `freq.shown:<id>` | `haeufigkeit` | nein |
| `hash.shown:<id>` | `pruefsumme` ohne Wert | nein |
| `hash.match:<id>` | Wert aus der Notiz stimmt | nein |
| `hash.diff:<id>` | Wert aus der Notiz stimmt nicht | nein |
| `hash.other` | anderer Wert | nein |
| `decrypt.ok:<id>` | richtiger Schlüssel, geprüfte Datei | nein |
| `decrypt.wrong` | falscher Schlüssel | ja |
| `decrypt.unverified:<id>` | Datei ohne passende Prüfsumme | nein |
| `crypto.invalid` | ungültige Zahl, Wert oder Datei | nein |
| `cmd.blocked:<name>` | `hashcat`, `john` und die Werkzeuge aus Mission 3 | nein |
| `mail.marked:<id>` | Phishing-Mail markiert | nein |
| `mail.kept:<id>` | echte Mail als Phishing markiert | ja |
| `mail.blocked` | Link oder Anhang angeklickt | nein |
| `phish.done` | alle sichtbaren Phishing-Mails markiert | nein |
| `path.unknown` | unbekannte Datei (wie bisher) | ja |

Freischaltung: Beat 1 `caesar`, `haeufigkeit` · Beat 3 `pruefsumme` · Beat 6 `entschluessele`. Gleich in allen Stilen. Vorher kommt „Brauchst du gerade noch nicht“ ohne Fehlversuch (`GAME_COMMANDS` wird ergänzt). Zusätzlich prüft `pruefsumme` mit Wert das Flag `m4.hash.open` (gesetzt in Beat 3) und `entschluessele` das Flag `m4.key.open` (Beat 6), damit Spielstände mit vorher freigeschalteten Befehlen keine Beats überspringen.

**A6 Kryptolabor (`src/ui/apps/Kryptolabor.tsx`).** Ein Fenster mit Reitern (Tablist mit Roving-Tabindex und Pfeiltasten, Muster aus `Handbook.tsx`). Es gibt nur die freigeschalteten Reiter, keine gesperrten Platzhalter:
- **Caesar-Rad:** Datei wählen (Auswahlliste aus sichtbaren `.txt`-Dateien mit Geheimtext), Verschiebung als `spinbutton` (Pfeiltasten, Pos1 = 0, Ende = 25). Das Rad ist SVG mit `aria-hidden`. Daneben steht als Text „A wird zu H“ und darunter der Versuch. „Anwenden“ schickt `caesar <n> <datei>` durch den Runner. „Alle durchprobieren“ schickt `caesar alle <datei>`.
- **Häufigkeit:** Datei wählen. Balken (`aria-hidden`) und eine Tabelle Buchstabe/Anzahl, gleichwertig. Schickt `haeufigkeit <datei>`.
- **Prüfsumme:** Datei wählen, erwarteter Wert (Feld mit Muster `XXXX-XXXX`, höchstens 9 Zeichen) oder „Von der Pinnwand übernehmen“. „Prüfen“ schickt `pruefsumme <datei> <wert>`. Dazu die Vorführung „Ein Buchstabe ändert alles“ (D7).
- **Schlüssel:** eine Gegenüberstellung als Text: Caesar 25 Schlüssel, „in einer Sekunde durchprobiert“; moderner Schlüssel mit 128 Bit, „über 340 Sextillionen Möglichkeiten, länger als das Universum alt ist“. Dazu „Schlüssel von der Pinnwand einsetzen“ (erst mit der Karte) für die geprüfte Datei. Schickt `entschluessele <datei> •••`.
- Unter jeder Aktion: „Gleicher Befehl im Terminal: …“ (Schlüssel maskiert). Volle Ausgabe im Bereich „Ausgabe“, genau der Block der eigenen Aktion. Live-Region (`polite`) nur ein Satz.
- Größe: Bei 1024 × 768 mit „Sehr groß“ und Rahmen passt jeder Reiter ohne waagerechtes Scrollen.

**A7 Postfach der Kiste (`src/ui/apps/Mail.tsx`).** Mit `m4.postfach` bekommt die Mail-App oben einen Umschalter (Reiter „Mein Postfach“, „Postfach der Kiste“, wie A6). Die Kiste-Liste zeigt Betreff, Absendername und Status als Text („als Phishing markiert“). Die Detailansicht zeigt:
- „Von: Name <adresse>“
- den Text
- Links als Knopf „Linkziel zeigen“, der das Ziel als Text mit `aria-live` einblendet (Hover ist nur Zusatz)
- Anhänge als Text mit gesperrtem „Öffnen“
- „Als Phishing markieren“ (`aria-pressed`). Die Aktion löst `mailMark { id }` aus.

Fokus: Nach dem Markieren bleibt er auf dem Knopf, der nun „Als Phishing markiert“ heißt. Escape in der Detailansicht gibt ihn an den Listeneintrag zurück. Live-Region: „Als Phishing markiert.“ bzw. die Ein-Satz-Erklärung. Es gibt keinen Zähler „x von y“ außer im Stil user (Hilfe, kein Druck).

**A8 Reducer.**
- `terminalRun` übernimmt `crypto` aus `RunResult` (nur bekannte IDs, Grenzen aus `limits.ts`).
- `mailMark { id }`: nur sichtbare Mails des Postfachs. Phishing → `marked` + `mail.marked:<id>`, danach `phish.done`, falls vollständig. Echt → `mail.kept:<id>`, Fehlversuch, keine Änderung.
- `settings` mit Stilwechsel prüft `phish.done` erneut.
- Effekt `clue`: Karte anlegen, idempotent.
- Fehlversuche nur bei `decrypt.wrong`, `mail.kept:*`, `path.unknown` und den Wissensfragen in R5 (`choice:m4-schluessel-mail`, `choice:m4-schluessel-alle`). `choice:m4-grenze-*` zählen nicht.

**A9 Missionsauswahl.** Eintrag `m4` in `MISSIONS`:
- `firstBeat: 'm4-post'`
- Startprofil: Rang 3 (Flare), Desktop, Apps Mail, Handbuch, Terminal. Befehle `help`, `whoami`, `clear`, `pwd`, `ls`, `cd`, `cat`, `ps`, `kill`, `grep`. Handbuch `kodex`, `fake-kontakte`, `passwoerter`, `osint`, `dateien-pfade`, `versteckte-dateien`, `prozesse`, `gratis-cheats`, `ip-router`, `ports`, `scannen`. Flags `start.direct`, `start.direct:m4`.
- `solutionMarkers`: Prüfsumme des echten Backups, Schlüssel, `webseite-backup-neu.kiste`, `caesar 7`, abgeleitet aus `uebergabe.ts`.

Netz-Befehle und Netzwerkkarte fehlen bewusst im Startprofil. Mission 4 braucht sie nicht, und ihre Ausgaben enthielten Lösungen aus Mission 3 (Anbieter-DNS, Kamera). Wie in Mission 3 fliegt ein Handbuch-Eintrag mit Lösungsmarker einer Vormission aus dem Profil. Das prüft der generische Test, die Liste oben ist der Ausgangspunkt.

**A10 Lexikon.**
- Neu: „Hashes und Prüfsummen“ (Block `krypto`). Fingerabdruck, Prüfsumme beim Download, gehashte Passwörter, Einbahnstraße, warum Raten bei langen Passphrasen nicht hilft. Keine Anleitung zum Knacken, keine Werkzeugnamen.
- Erweitert, ohne Wiederholung: „Verschlüsselung“ (Vertiefung) um das Prinzip „Verfahren öffentlich, Schlüssel geheim“ (Kerckhoffs) und „Schlüssel auf einem anderen Weg schicken“. „Phishing und Social Engineering“ (Vertiefung) um Doppelgänger-Adressen („l“ statt „i“) und „Linkziel ansehen, ohne zu klicken“. „Hacker:innen-Ethik und Recht“ um einen Satz zu „Zurückhacken ist auch verboten (§ 303b)“.
- Beispieladressen nur `.example` bzw. `.test`, keine, die in Mission 4 eine Lösung ist. Die Spoiler-Liste bekommt die Marker aus `uebergabe.ts`.
- Link-Kandidaten, am 2026-12-12 per Abruf geprüft (HTTP-Status; Inhalt und Zielgruppe prüft die Umsetzung nach `docs/ENZYKLOPAEDIE-PFLEGE.md`):
  - `https://de.wikipedia.org/wiki/Hashfunktion`: 200
  - `https://de.wikipedia.org/wiki/Pr%C3%BCfsumme`: 200
  - `https://de.wikipedia.org/wiki/Kryptographische_Hashfunktion`: 200
  - `https://de.wikipedia.org/wiki/Kerckhoffs%E2%80%99_Prinzip`: 200
  - `https://de.wikipedia.org/wiki/H%C3%A4ufigkeitsanalyse`: 200
  - `https://www.internet-abc.de/kinder/lexikon/e/e-mail/`: 200
  - `https://klexikon.zum.de/wiki/E-Mail`: 200
- Nicht erreichbar (404): Klexikon „Verschlüsselung“, „Passwort“, „Kryptographie“; Internet-ABC „verschluesselung“; klicksafe „phishing“. Der BSI-Abruf „Spam, Phishing & Co.“ lief in eine Zeitüberschreitung.
- **Offen:** Eine Kinderquelle (Klexikon oder Internet-ABC) speziell zu Hashes wurde nicht gefunden. Der Artikel startet mit den Wikipedia-Links und Internet-ABC „E-Mail“ als Kinderquelle zum Kontext. Erfüllt das die Regel „Kinderquellen zuerst“ nicht, sucht die Umsetzung eine weitere auf den Whitelist-Hosts.
- Nur Hosts aus `ALLOWED_HOSTS`, keine neuen Hosts.

**A11 Parallele Arbeit.** Gruppe 1 der Tasks legt die Verträge fest (Typen, Effekt `clue`, Ereignisnamen, Zeilenschlüssel, Schema für Dateien und Postfach) und ist klein. Danach sind engine, logic, content und ui unabhängig. Die letzte Gruppe prüft nur die Integration.

## Risks / Trade-offs

- [Caesar wirkt wie Spielerei, nicht wie Sicherheit] → Kiwi und Handbuch stellen sofort den Bezug her („25 Schlüssel, deshalb heute nutzlos“), danach kommt der Sprung zum modernen Schlüssel im selben Labor.
- [Prüfsumme und Hash sind abstrakt] → Bild „Fingerabdruck“, die Vorführung „Ein Buchstabe ändert alles“ und die direkte Folge im Spiel (gefälschte Datei entlarvt).
- [Kinder tippen echte Passwörter ins Labor] → kein Freitext, Schlüssel nur von der Pinnwand, im Terminal maskiert, Werkzeuge zum Knacken gesperrt.
- [Phishing-Beispiele machen Angst oder wirken wie Anleitung] → sachlicher Ton, keine echten Marken, keine echten Domains, Check mit „kein Grund für Ärger“. Phishing-Seiten werden nie gezeigt, nur ihr Ziel als Text.
- [„Zurückhacken“ wirkt gerecht, und Kinder verstehen das Nein nicht] → Raptor als glaubwürdige Stimme, kurze Begründung mit Kodex-Punkt 1, Alternativen, die etwas bewirken (melden, warnen), § 303b im Handbuch.
- [Lesebudget wird knapp (Postfach)] → Mails ≤ 25 Wörter, Lesebudget-Test, Kürzungskandidaten in D13.
- [Mission wird länger als geplant] → Pausenpunkte. Kürzungskandidaten: Reiter „Häufigkeit“ nur root-hervorgehoben, Mail `turnier`, `login-liste.txt`.
- [Kryptolabor schwer zugänglich] → Text statt Grafik überall, `spinbutton`, Tabelle neben Balken, kurze Live-Region, Tastaturtest und Screenreader-Stichprobe in der QA.
- [`connect` idempotent ändert altes Verhalten] → Bisher verbindet keine Mission zweimal mit demselben Host. Unit-Test für den Wechsel ag-pc → kiste-pc (bleibt wie bisher) und kiste-pc → kiste-pc (keine Änderung).
- [Ende des MVP erzeugt Sog nach „mehr“] → Ausblick ohne Datum, ohne Teaser, mit Einladung zum Wiederholen in anderem Stil.

## Migration Plan

1. Spielstand v9 mit Migration v8→v9 (`crypto: null`) und Fixture `saveV8.ts`: Stände am Ende von Mission 3 im Beat `m3-flare` mit offenem Abschluss-Overlay, je einer mit `m3.grenze.scan`+`m3.grenze.aushang`, `m3.grenze.aushang` und `m3.grenze.melden`, alle mit `remote` kiste-pc und repariertem DNS (`net.dns` = Anbieter).
2. Mission-4-Beats anhängen. Ein Rollback ist das Entfernen der Beats. v9-Stände bleiben ladbar, weil Beats über ihre ID gespeichert werden und `crypto: null` gültig ist.
3. `end.note.3` entfernen, `end.note.4` und den Meilenstein „nach Mission 4“ für Neon einführen.

## Open Questions

Die Fragen stehen mit Empfehlung und Optionen in `docs/reviews/2026-12-12-plan-mission-4-fragen.md`. Specs und Tasks setzen jeweils die Empfehlung um. Folgen einer abweichenden Antwort:

- **F1 Auftraggeber:in und Fall:** ändert Namen, Mail, Chat, Bericht und die Inhalte in `uebergabe.ts` und `postfach.ts`, nicht die Struktur. Bei einem neuen Ort kommt ein neuer Host statt des kiste-pc dazu (A2 entfällt dann).
- **F2 Wer bringt die Versuchung:** ändert die Texte in D8 und ggf. die Absender:in einer Nachricht. Raptor zieht in jeder Option die Grenze.
- **F3 Umfang der modernen Verschlüsselung:** Bei „nur erklären“ entfallen `entschluessele`, R5 und Beat 6. Der Hack-Moment wandert dann zu `hash.match:backup` („ECHT“), und Beat 6 wird zu einer Erklärung im Reiter „Schlüssel“ ohne Rätsel. Betroffen sind die Requirements „Schlüssel auf zweitem Weg“ und „Backup entschlüsseln“ (Mission), „Entschlüsseln nur mit Schlüssel“ (Terminal) sowie die Tasks 3.5, 4.9 und 5.4.
- **F4 Name der App:** ändert nur `AppId`-Beschriftung, Texte und Handbuch-Verweise. Die ID `kryptolabor` darf bleiben.
- **F5 Abschluss des MVP:** Bei der Urkunde kommt ein Knopf „Urkunde drucken“ ins Overlay (lokal, `window.print`, ohne Daten nach außen), mit eigenem Task in Gruppe 5. Beim Abspann kommt ein zweites Fenster nach dem Overlay. Das widerspricht „höchstens ein Overlay“ und braucht dann eine Ausnahme in der Spec.

# Spec Delta

## ADDED Requirements

### Requirement: Freischaltung der Krypto-Befehle
Die Befehle `caesar` und `haeufigkeit` SHALL mit der Annahme des Auftrags von Mission 4 freigeschaltet werden, `pruefsumme` zu Beginn des Prüfsummen-Beats und `entschluessele` zu Beginn des Schlüssel-Beats, gleich in allen Stilen. Vorher MUST das Terminal „Brauchst du gerade noch nicht“ antworten, ohne Fehlversuch.

#### Scenario: Prüfsumme zu früh
- **WHEN** die Spieler:in in Mission 4 vor dem Prüfsummen-Beat `pruefsumme webseite-backup.kiste` eingibt
- **THEN** antwortet das Terminal „Brauchst du gerade noch nicht“, und es zählt kein Fehlversuch

### Requirement: Caesar-Verschiebung
`caesar <verschiebung> <datei>` SHALL die Buchstaben einer Datei um die angegebene Zahl von Stellen zurückschieben und das Ergebnis zeigen. Die Verschiebung MUST eine ganze Zahl von 0 bis 25 ohne führende Nullen sein. `caesar alle <datei>` MUST alle 25 Verschiebungen in höchstens 13 Zeilen zeigen. Eine falsche Verschiebung MUST NOT als Fehlversuch zählen.

#### Scenario: Ungültige Verschiebung
- **WHEN** die Spieler:in `caesar 27 notiz-technik-ag.txt` oder `caesar 07 notiz-technik-ag.txt` eingibt
- **THEN** erklärt das Terminal, dass die Verschiebung zwischen 0 und 25 liegt, ohne Fehlversuch

#### Scenario: Alle durchprobieren
- **WHEN** die Spieler:in `caesar alle notiz-technik-ag.txt` eingibt
- **THEN** zeigt das Terminal 25 Varianten des Anfangs, zwei je Zeile, und eine davon ist lesbar

### Requirement: Häufigkeit zählen
`haeufigkeit <datei>` SHALL die sechs häufigsten Buchstaben einer Datei mit Anzahl und einem Balken aus Textzeichen zeigen, in höchstens acht Zeilen.

#### Scenario: Notiz zählen
- **WHEN** die Spieler:in `haeufigkeit notiz-technik-ag.txt` eingibt
- **THEN** steht der häufigste Buchstabe in der ersten Zeile mit seiner Anzahl

### Requirement: Prüfsumme bilden und vergleichen
`pruefsumme <datei>` SHALL die Übungs-Prüfsumme einer Datei im Format `XXXX-XXXX` zeigen. Mit einem zweiten Argument MUST sie zusätzlich „stimmt überein“ oder „stimmt nicht überein“ melden. Ein Wert in anderem Format MUST mit einem Beispiel erklärt werden, ohne Fehlversuch.

#### Scenario: Gleiche Datei, gleicher Wert
- **WHEN** die Spieler:in `pruefsumme webseite-backup.kiste` zweimal eingibt
- **THEN** zeigt das Terminal beide Male denselben Wert

#### Scenario: Falsches Format
- **WHEN** die Spieler:in `pruefsumme webseite-backup.kiste 12345` eingibt
- **THEN** erklärt das Terminal das Format mit einem Beispiel, ohne Fehlversuch

### Requirement: Entschlüsseln nur mit Schlüssel
`entschluessele <datei> <schluessel>` SHALL nur eine Datei entschlüsseln, deren Prüfsumme vorher übereinstimmte, und nur mit dem richtigen Schlüssel. Ein falscher Schlüssel MUST als Fehlversuch zählen. Eine ungeprüfte Datei MUST mit „Prüf erst die Prüfsumme.“ beantwortet werden, ohne Fehlversuch.

#### Scenario: Falscher Schlüssel
- **WHEN** die Spieler:in `entschluessele webseite-backup.kiste ABC` eingibt
- **THEN** sagt das Terminal, dass der Schlüssel nicht passt und der Inhalt Zeichensalat bleibt, und es zählt ein Fehlversuch

### Requirement: Schlüssel werden nicht gespeichert
Bei `entschluessele` SHALL das Terminal den eingegebenen Schlüssel in der gespeicherten Eingabezeile, im Befehlsverlauf und im Spielstand durch „•••“ ersetzen.

#### Scenario: Verlauf nach dem Entschlüsseln
- **WHEN** die Spieler:in nach `entschluessele webseite-backup.kiste <schlüssel>` mit Pfeil hoch durch den Verlauf geht oder die Seite neu lädt
- **THEN** steht dort `entschluessele webseite-backup.kiste •••`

### Requirement: Ordner erscheinen mit der Story
Ordner und Dateien, die die Story erst später freigibt, SHALL für `ls`, `cd`, `cat`, die Vervollständigung und die Krypto-Befehle bis dahin nicht existieren. Ein Zugriff MUST wie ein unbekannter Pfad beantwortet werden, ohne Hinweis auf Verborgenes.

#### Scenario: Übergabe vor Mission 4
- **WHEN** die Spieler:in in Mission 3 auf dem kiste-pc `ls` eingibt
- **THEN** erscheinen weder „Uebergabe“ noch „Downloads“

### Requirement: Knack-Werkzeuge gibt es nicht
Die Namen `hashcat` und `john` SHALL wie die gesperrten Werkzeuge aus Mission 3 bekannt, aber gesperrt sein. Das Terminal MUST erklären, dass man Hashes nicht knackt und es dafür im Spiel kein Werkzeug gibt. Es MUST NOT „Meintest du …?“ vorschlagen und MUST NOT einen Fehlversuch zählen.

#### Scenario: hashcat
- **WHEN** die Spieler:in `hashcat login-liste.txt` eingibt
- **THEN** antwortet das Terminal mit der Erklärung, und es zählt kein Fehlversuch

### Requirement: Robuste Krypto-Eingaben
Alle Krypto-Befehle SHALL Argumente auf 64 Zeichen kürzen und Dateien, Schlüssel und Prüfsummen nur über eigene Schlüssel der Nachschlagewerke lesen. Eingaben wie `__proto__`, `constructor`, `toString`, `hasOwnProperty` oder `prototype` MUST als unbekannte Datei bzw. ungültiger Wert beantwortet werden, ohne Absturz.

#### Scenario: Prototyp-Namen
- **WHEN** die Spieler:in `caesar 7 __proto__`, `pruefsumme constructor` oder `entschluessele webseite-backup.kiste toString` eingibt
- **THEN** antwortet das Terminal mit „unbekannte Datei“ bzw. „Schlüssel passt nicht“, und der Spielstand bleibt gültig

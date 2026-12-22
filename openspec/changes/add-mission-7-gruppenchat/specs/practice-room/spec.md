# Delta: practice-room

## ADDED Requirements

### Requirement: Nachgestellte Verläufe klar gekennzeichnet
Die App „Übungsraum“ SHALL nur erfundene, abgeschlossene Verläufe zeigen. Die Kennzeichnung als nachgestellt MUST dauerhaft sichtbar sein und als Erstes vorgelesen werden. Verläufe MUST NOT im NEON-Chat erscheinen oder als ungelesen zählen.

#### Scenario: Gruppe geöffnet
- **WHEN** die Spieler:in eine Gruppe im Übungsraum öffnet
- **THEN** steht darüber die Kennzeichnung, und das Symbol des Chats ändert sich nicht

### Requirement: Kein Schreiben und kein Gegenüber
Der Übungsraum MUST NOT ein Textfeld, eine Tipp-Animation, Lesebestätigungen, neue Nachrichten oder antwortende Figuren haben. Er MUST NOT Netzwerkanfragen stellen.

#### Scenario: Nur ansehen und auswählen
- **WHEN** die Spieler:in den Übungsraum durchsucht
- **THEN** findet sie Texte, Knöpfe, Kontrollkästchen und Schalter, aber kein Eingabefeld

### Requirement: Eigenes Tempo ohne Bewertung
Jeder Schritt SHALL erst nach „Weiter“ enden. Es MUST NOT Zeitdruck, Zufall, Punkte, Zähler oder Fehlversuche geben. Alles lässt sich ändern und wiederholen.

#### Scenario: Letzte Erklärung lesen
- **WHEN** die Bedingung eines Schritts erfüllt ist
- **THEN** bleibt die Erklärung stehen, bis die Spieler:in „Weiter“ wählt

### Requirement: Nächster Schritt erkennbar
Unter der Überschrift jedes Schritts SHALL die aktuelle Aufgabe stehen. Fehlt nach der ersten Wahl noch etwas für „Weiter“, MUST der Übungsraum sichtbar und als Ansage nennen, was offen ist. Anklickbare Textzeilen MUST als solche erkennbar sein.

#### Scenario: Eine Gruppe ist noch offen
- **WHEN** die Spieler:in bei „Kicken am Samstag“ „Streit“ wählt
- **THEN** steht dort „Noch offen: „Kicken am Samstag“. Probier dort eine andere Antwort.“

### Requirement: Keine Spur im dauerhaften Spielstand
Welche Einordnungen, Möglichkeiten, Zeilen, Merkmale, Schalter oder Sätze ein Kind im Übungsraum wählt, MUST NOT in den dauerhaften Spielstand, den Export-Code oder den localStorage gelangen. Der Stand eines Schritts SHALL das Schließen des Fensters und das Neuladen im selben Tab überstehen und mit dem Tab enden.

#### Scenario: Export mitten im Schritt
- **WHEN** die Spieler:in Möglichkeiten für Sam angesehen hat und einen Export-Code erzeugt
- **THEN** gleicht der Code dem Stand am Tor der Mission

#### Scenario: Neuladen im selben Tab
- **WHEN** die Spieler:in mitten im Schritt neu lädt und weiterspielt
- **THEN** ist der Schritt unverändert

### Requirement: Rat zum Sichern nur mit Bilderregel
Der Übungsraum SHALL den Rat, Texte zu sichern, nur über einen gemeinsamen Baustein zeigen, der immer auch die Ausnahme für Bilder enthält, auf denen jemand nackt oder fast nackt ist.

#### Scenario: Baustein in jeder Mission
- **WHEN** eine Mission im Übungsraum zum Sichern von Texten rät
- **THEN** ist die Ausnahme ohne weiteren Klick im selben Kasten lesbar

### Requirement: Tastatur und Screenreader
Alle Schritte SHALL vollständig per Tastatur bedienbar sein. Jede Zeile eines Verlaufs MUST ihre Person nennen, Zustände MUST als Text oder Rolle erkennbar sein. Ergebnisse MUST sichtbar neben der Aktion stehen, auch das erste ins Bild geholt werden und je Aktion einmal höflich angesagt werden, auch wenn zweimal hintereinander dasselbe herauskommt.

#### Scenario: Regel nur mit Tastatur
- **WHEN** die Spieler:in Merkmale mit der Leertaste wählt und „Regel testen“ mit Enter auslöst
- **THEN** steht das Ergebnis sichtbar daneben und wird einmal angesagt, und der Fokus bleibt am Knopf

# Spec Delta

## ADDED Requirements

### Requirement: Auftrag mit Erlaubnis im eigenen Labor
Mission 5 SHALL mit einer Mail beginnen, in der die Schülerzeitungs-AG um Hilfe bittet, und einen Erlaubnis-Block enthalten. Frau Demir MUST das Lesen des Protokolls erlauben, Nyx den Nachbau im NEON-Testlabor. Die Mail MUST sagen, dass die AG die ausgedachte Person Mo gespielt hat. Die Mission MUST NOT ein Eindringen bei Feedcorp, geleakte Daten oder eine geheime Quelle zeigen.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und den Auftrag annimmt
- **THEN** erscheinen Feed-Labor und der Handbuch-Eintrag „Wie ein Feed sortiert“, und der Erlaubnis-Block schließt Swyp, Server von Feedcorp und echte Konten aus

### Requirement: Signal ohne Like erkennen
Die Spieler:in SHALL im Protokoll das Thema finden, das Mo am längsten festhält, ohne dass Mo etwas geliket hat. Danach MUST die Mission in einem Satz sagen, dass Hängenbleiben als Signal reicht.

#### Scenario: Richtiges Thema
- **WHEN** die Spieler:in „Zoff“ wählt
- **THEN** bestätigt Nyx, dass die App kein Like braucht, und der Nachbau beginnt

#### Scenario: Thema mit Likes
- **WHEN** die Spieler:in „Skaten“ wählt
- **THEN** sagt die Rückmeldung, dass Mo dort auch geliket hat, und sie kann neu wählen

### Requirement: Sortierregel nachbauen
Die Spieler:in SHALL Gewichte so einstellen, dass der Nachbau die ersten Plätze von Swyps Feed trifft: im Stil user zwei Gewichte und vier Plätze, im Stil admin drei Gewichte und vier Plätze, im Stil root vier Gewichte und fünf Plätze. In jedem Stil MUST genau eine Einstellung passen, und sie MUST NOT der Startzustand sein.

#### Scenario: Rechnerischer Beweis
- **WHEN** der automatische Test alle Einstellungen je Stil mit den Inhaltsdaten durchrechnet
- **THEN** passt in jedem Stil genau eine, nämlich Hinschauen 3, Like 1, Folgen 0, Aufreger 2, ohne Gleichstand unter den Beiträgen

#### Scenario: Teilweise richtig
- **WHEN** die ersten zwei Plätze stimmen, die übrigen nicht
- **THEN** nennt die Rückmeldung genau diese Plätze als richtig

### Requirement: Vorhersage vor dem Berechnen
Vor den ersten zwei Berechnungen im Nachbau und vor der ersten Prüfung im Umbau SHALL die Mission fragen, welcher Beitrag gleich ganz oben steht, mit drei Beiträgen und „Weiß ich nicht“. Die Antwort MUST NOT als richtig oder falsch bewertet, als Fehlversuch gezählt oder gespeichert werden.

#### Scenario: Tipp abgegeben
- **WHEN** die Spieler:in einen Beitrag tippt und neu berechnet
- **THEN** stehen Tipp und tatsächlicher erster Platz nebeneinander, ohne Wertung

#### Scenario: Weiß ich nicht
- **WHEN** die Spieler:in „Weiß ich nicht“ wählt
- **THEN** rechnet das Labor sofort, und nichts ist anders als mit einem Tipp

### Requirement: Freiwillige Terminal-Aufgabe im Stil root
Im Stil root SHALL Nyx während der Runden eine freiwillige Aufgabe anbieten: in `mo-freitag.log` herausfinden, wann Mo zuletzt selbst etwas angetippt hat. Die Mission MUST ohne sie weitergehen, und eine falsche Antwort MUST NOT als Fehlversuch zählen. In den Stilen user und admin MUST NOT sie erscheinen.

#### Scenario: Mit grep gelöst
- **WHEN** die Spieler:in `grep getippt mo-freitag.log` eingibt und „17:03 Uhr“ antwortet
- **THEN** sagt Nyx, dass die übrigen 20 Videos von selbst starteten

#### Scenario: Nicht gemacht
- **WHEN** die Spieler:in die Aufgabe übergeht und die drei Runden beendet
- **THEN** beginnt der Umbau, und niemand erwähnt die Aufgabe

### Requirement: Der Feed wird enger
Die Mission SHALL die Rückkopplung in genau drei Runden zeigen, jede nur auf Knopfdruck. Die Zahl der Themen MUST dabei von vier über drei auf zwei sinken. Dazu MUST die Mission sagen, dass Swyp mit Werbung verdient und mehr Minuten mehr Werbung bedeuten.

#### Scenario: Drei Runden
- **WHEN** die Spieler:in dreimal „Nächste Runde“ wählt
- **THEN** stehen vier, drei und zwei Themen da, und danach sagt der Text, dass mehr Runden nichts Neues zeigen

### Requirement: Einen besseren Feed bauen
Die Spieler:in SHALL den Feed nach Mos Wunschzettel umbauen: gefolgte Konten unter den ersten drei, mindestens vier Themen und höchstens ein sehr reißerischer Beitrag unter den ersten fünf, ein Ende nach zehn Karten, kein automatisches Abspielen. Im Stil root MUST zusätzlich Hinschauen mindestens das Gewicht 1 haben. In jedem Stil MUST es mehrere gültige Lösungen geben.

#### Scenario: Mehrere Lösungen
- **WHEN** der automatische Test alle Kombinationen durchrechnet
- **THEN** sind in den Stilen user und admin je 15 und im Stil root 9 gültig, und Swyps Regel ist nie darunter

#### Scenario: Offener Wunsch
- **WHEN** die Spieler:in den Umbau prüft und ein Wunsch noch offen ist
- **THEN** steht bei jedem Wunsch als Text „Erfüllt“ oder „Noch offen“

### Requirement: Entscheidung zur Serie mit sichtbarer Folge
Raptor SHALL vorschlagen, in den neuen Feed der AG eine Serie einzubauen, und die Spieler:in wählt zwischen Einbauen, Weglassen und Abstimmen lassen. Jede Wahl MUST ohne Fehlversuch, Punkte oder Tadel weiterführen. Der Abschluss und die Zeitungsseite MUST je Wahl eine eigene Folge eine Woche später zeigen, die Vor- und Nachteil nennt.

#### Scenario: Serie eingebaut
- **WHEN** die Spieler:in „Eine Serie einbauen“ gewählt hat und die Mission abschließt
- **THEN** berichtet Lena, dass viele jeden Tag kommen, sie selbst aber nur wegen der Serie, und dass die AG sie wieder ausbaut

#### Scenario: Keine Serie
- **WHEN** die Spieler:in sich gegen die Serie entschieden hat
- **THEN** berichtet Lena, dass weniger Leute kommen, aber bis zum Ende lesen

### Requirement: Erklärkasten statt Bericht
Die Mission SHALL ohne Berichtsformular und ohne Check enden. Stattdessen ordnet die Spieler:in fünf Karten zur Kette vom Hängenbleiben bis zur Werbung und lässt eine sechste weg, die Mo die Schuld gibt. Im Stil user MUST die erste und die letzte Karte schon liegen.

#### Scenario: Richtig gelegt
- **WHEN** die Kette stimmt und die Schuld-Karte weggelassen ist
- **THEN** sagt die Rückmeldung, dass die Wirkung nicht an Mo liegt, und die fertige Zeitungsseite erscheint

#### Scenario: Falsche Karte in der Kette
- **WHEN** die Spieler:in „Mo ist einfach zu schwach“ in die Kette legt und prüft
- **THEN** sagt die Rückmeldung, welcher Platz noch nicht passt, ohne Tadel

### Requirement: Kritik ohne Beschämung
Kein Text der Mission MUST Kindern oder Figuren die Schuld an langer Nutzung geben, „süchtig“ als Beschreibung verwenden oder nach der eigenen Nutzung fragen. Mindestens eine Figur SHALL Swyp gern nutzen und einen echten Vorteil nennen. Echte App- oder Firmennamen MUST NOT in der Story, im Feed-Labor oder im Handbuch stehen.

#### Scenario: Wortprüfung
- **WHEN** der automatische Test alle Texte der Mission in allen Stilen durchsucht
- **THEN** findet er weder „süchtig“, „Dopamin“ oder „Zeitverschwendung“ noch einen Namen aus der Liste echter Apps

#### Scenario: Raptor nutzt Swyp
- **WHEN** die drei Runden gelaufen sind
- **THEN** erzählt Raptor, dass Swyp Spaß macht und was Raptor dort gelernt hat

### Requirement: Abschluss mit zwei Fragen
Das Abschluss-Overlay SHALL Lenas Rückmeldung, zwei Fragen für jede App (Womit verdient sie Geld? Was macht mir das Aufhören schwer?), Export-Code und Pausenangebot zeigen. Die Fragen MUST NOT beantwortet, geprüft oder gespeichert werden.

#### Scenario: Mission beendet
- **WHEN** die Spieler:in den Erklärkasten fertig hat
- **THEN** erscheint ein einziges Overlay ohne Rangaufstieg, und danach liegt die Zeitungsseite in der Auftragsmappe

### Requirement: Umfang von Mission 5
Der Pflichtweg im Stil admin SHALL höchstens 900 Wörter haben. Chat-Nachrichten MUST im Stil user höchstens zwei und sonst höchstens drei Sätze haben.

#### Scenario: Lesebudget
- **WHEN** der automatische Test die Wörter auf dem Pflichtweg zählt
- **THEN** sind es höchstens 900

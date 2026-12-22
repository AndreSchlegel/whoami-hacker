# Delta: missions/nur-unter-uns

## ADDED Requirements

### Requirement: Abgeschlossener Fall mit gutem Ausgang
Mission 8 SHALL nach der Vorwarnung mit der Bitte beginnen, eine Hilfekarte zu schreiben. Dass der Fall erfunden ist und es Levin besser geht, MUST im ersten Inhalt der Mission stehen. Der Text MUST NOT behaupten, eine Beratungsstelle habe mitgewirkt. Nyx MUST sagen, eine Spielfigur zu sein und keinen echten Menschen zu ersetzen.

#### Scenario: Erste Mail
- **WHEN** die Spieler:in die Mail von Mission 8 öffnet
- **THEN** liest sie, dass Levins Geschichte erfunden ist, dass Levin sich Hilfe geholt hat und dass man die Mail herumzeigen darf

### Requirement: Kein Kontakt mit einer Täterfigur
Die Mission MUST NOT einen Chat, eine Antwort, eine neue Nachricht oder eine Falle für eine Täterfigur enthalten. Einzelne Sätze SHALL ungeordnet und ohne die Antworten des Betroffenen gezeigt werden. Sexuelle Inhalte, Drohungen und Bilder MUST NOT vorkommen, auch nicht als Platzhalter.

#### Scenario: Zettel ansehen
- **WHEN** der Schritt mit den Zetteln beginnt
- **THEN** liegen sechs einzelne, gemischte Zettel da, ohne Uhrzeit und ohne Antwortfeld

### Requirement: Langsam und freundlich
Die Mission SHALL das laute Fake-Konto aus dem Prolog mit einem lange freundlichen Kontakt vergleichen und die Geheimhaltung als gemeinsames Zeichen nennen. Sie MUST sagen, dass Nettsein kein Warnzeichen ist, dass ein echter Name keine Sicherheit gibt und dass es Erwachsene, Jugendliche oder Bekannte sein können.

#### Scenario: Vergleich ohne Prolog
- **WHEN** jemand Mission 8 direkt gestartet hat und die Zettel vergleicht
- **THEN** erklärt der Text Nyx_offiziell als Fake-Konto, sodass der Prolog nicht bekannt sein muss

### Requirement: Warnzeichen ohne Prüfung
Die Spieler:in SHALL in sechs Zetteln das Zeichen suchen. Jede Wahl MUST zur Erklärung führen und MUST NOT als falsch gelten. Fotos, Kamera und Treffen MUST im Pflichtweg genannt sein, zusammen mit dem Satz, dass man auch dann nicht schuld ist, wenn man nicht Nein sagen konnte. Die Zeichen MUST NOT in einer Reihenfolge stehen, die einen Ablauf ergibt. Danach MUST stehen, dass ein komisches Gefühl reicht, um Hilfe zu holen.

#### Scenario: Anderes Zeichen gewählt
- **WHEN** die Spieler:in beim Zettel „Schreib mir lieber woanders.“ das Zeichen „Geheimnis“ wählt
- **THEN** sagt das Spiel, dass man es auch so sehen kann, und zeigt dieselbe Erklärung

### Requirement: Geheimnisse unterscheiden
Die Mission SHALL eine schöne Überraschung von Geheimnissen unterscheiden, die Bauchweh machen oder von anderen trennen, und sagen, dass man diese immer einer erwachsenen Person sagen darf, der man vertraut. Das MUST auch gelten, wenn das Kind die Person mag oder sie zur Familie gehört. Jeder Rat zum Erzählen MUST nennen, wem. Sie MUST klarstellen, dass Vertrauenspersonen nicht jede Nachricht lesen müssen.

#### Scenario: Geheimnis einer Freundin oder eines Freundes
- **WHEN** die Spieler:in die Karte „Mir geht es schlecht. Erzähl es keinem.“ umdreht
- **THEN** steht dort, dass man es einer erwachsenen Vertrauensperson erzählt und nicht der Klasse, und dass das kein Verrat ist

### Requirement: Hilfeweg mit zweitem Anlauf
Levins Weg SHALL aus Aufhören zu antworten, Zeigen und gemeinsamem Sichern und Hilfeholen bestehen. Levin MUST mitentscheiden. Die erste angesprochene Person SHALL abwinken, jede danach wählbare Person MUST gut reagieren. Der Satz „Sag es der nächsten Person, bis dir jemand hilft.“ MUST im Pflichttext stehen, und Eltern MUST NOT als einziger Weg erscheinen.

#### Scenario: Trainer winkt ab
- **WHEN** der Trainer nicht zuhört
- **THEN** steht dort, dass das nicht an Levin liegt, und die Spieler:in wählt zwischen Oma, Schulsozialarbeit und Beratung, dabei steht die 116 111 mit Zeiten und krisenchat als Angebot rund um die Uhr

#### Scenario: Beratung gewählt
- **WHEN** die Spieler:in die Beratung wählt
- **THEN** findet Levin dort Rat und geht den dritten Schritt mit seiner Tante

### Requirement: Erst sichern und beraten, dann melden
In Levins drittem Schritt MUST Beratung und Polizei vor dem Melden des Kontos stehen, und der Chat MUST NOT gelöscht werden. Sofort zu blockieren MUST erlaubt bleiben, und wer schon blockiert oder gelöscht hat, MUST entlastet werden.

#### Scenario: Dritter Schritt
- **WHEN** die Spieler:in den dritten Schritt öffnet
- **THEN** sichern Levin und seine Vertrauensperson zuerst den Text und gehen zur Polizei, danach melden und blockieren sie das Konto

### Requirement: Niemals schuld
Die Mission SHALL ohne Bedingung sagen, dass das Kind nie schuld ist, auch nicht nach einer Antwort, einem angenommenen Geschenk, einem Treffen oder einem verschickten Bild von sich selbst. Die Texte MUST NOT Vorwürfe oder Ratschläge im Rückblick enthalten.

#### Scenario: Levins Frage
- **WHEN** Levin fragt, ob er schuld ist
- **THEN** lautet die Antwort Nein, und als schuldig gilt nur die Person, die ausnutzt

### Requirement: Intime Bilder nicht sichern
Jeder Rat zum Sichern in Mission 8 SHALL im selben Kasten bzw. Eintrag die Ausnahme für Bilder enthalten, auf denen jemand nackt oder fast nackt ist: kein Screenshot, nichts speichern, nicht herumzeigen, niemandem schicken, auch nicht als Beweis an Eltern, Schule oder Beratung, sofort eine erwachsene Vertrauensperson holen und zusammen die Polizei fragen.

#### Scenario: Schritt Sichern
- **WHEN** Levin und seine Vertrauensperson Text sichern
- **THEN** steht die Ausnahme ohne weiteren Klick im selben Kasten, im Wortlaut von Mission 7
- **AND** wer ein eigenes Bild geschickt hat, liest, nicht schuld zu sein, und wer ein fremdes weitergeschickt hat, liest, damit aufzuhören und sich Hilfe zu holen

### Requirement: Hoffnungsvolles Ende
Die Mission SHALL damit enden, dass die Spieler:in drei von sechs Sätzen für die Hilfekarte wählt und liest, wie es Levin geht: Es geht ihm besser, manchmal denkt er noch daran und redet dann mit jemandem. Jede Auswahl MUST zum selben Ende führen. Es gibt keinen Rang, keine Punkte, keine Zusammenfassung zum Abhaken und keinen Jubel-Effekt. Die fertige Karte SHALL die gewählten Sätze und fest die Hilfsangebote zeigen und MUST NOT gespeichert werden.

#### Scenario: Karte fertig
- **WHEN** die Spieler:in drei Sätze gewählt hat
- **THEN** sieht sie die fertige Karte mit ihren Sätzen, 116 111 mit Zeiten, krisenchat und 110
- **AND** Herr Okafor hängt die Karte auf, Levin spielt wieder mit Menschen, die er sich aussucht, und „Hilfe für dich“ bleibt erreichbar

### Requirement: Ehrliche Vorwarnung und eigener Lesetext
Die Vorwarnung von Mission 8 SHALL sagen, dass es auch um sexuelles Ausnutzen geht und dass nichts davon gezeigt wird. „Nur das Wichtigste lesen“ MUST einen eigenen Text mit Warnzeichen, drei Schritten, Bilderregel, Rat bei Drohungen mit Bildern, Schuldfreiheit und Hilfe mit Zeiten zeigen, höchstens 190 Wörter.

#### Scenario: Vor dem Start
- **WHEN** die Vorwarnung erscheint
- **THEN** steht das eigentliche Thema dort, bevor Inhalt der Mission sichtbar ist

#### Scenario: Nur lesen
- **WHEN** die Spieler:in „Nur das Wichtigste lesen“ wählt
- **THEN** erfährt sie Warnzeichen und Schritte, die auf der kurzen Schutzkarte nicht stehen

### Requirement: Kurz und in allen Stilen gleich
Die Mission SHALL höchstens 20 Minuten und im Stil admin höchstens 850 Wörter Pflichttext umfassen, ohne Vorwarnung, Schutzkarte und Hilfebereich. Alle Schutztexte MUST in user, admin und root wortgleich sein, nur Mail und Vorwarnung dürfen in user kürzer sein.

#### Scenario: Stil root
- **WHEN** jemand Mission 8 im Stil root spielt
- **THEN** gibt es dieselben Szenen und Texte und keine Zusatzaufgabe

### Requirement: Inhalt für Erwachsene
Die Seite „Für Eltern und Lehrkräfte“ SHALL zusammen mit Mission 8 Inhalt und nicht Enthaltenes, Begleitempfehlung für 10 bis 12 Jahre, Verhalten bei Erzählungen des Kindes, Umgang mit Beweisen samt Ausnahme für intime Bilder, Grenzen des Spiels und Hilfsangebote mit Prüfdatum nennen.

#### Scenario: Eltern finden ein Bild
- **WHEN** eine erwachsene Person zum Umgang mit Beweisen nachliest
- **THEN** findet sie den Rat, intime Bilder nicht zu kopieren oder weiterzuleiten und die Polizei zu fragen

### Requirement: Stand der Fachprüfung offen nennen
Mission 8 MAY erscheinen, bevor eine Fachstelle geprüft hat (Entscheidung B8). Solange diese Prüfung aussteht, MUST die Seite „Für Eltern und Lehrkräfte“ das sagen und zu Hinweisen über GitHub einladen. Vor der Veröffentlichung MUST das interne Code-, Didaktik- und Schutz-Review abgeschlossen sein.

#### Scenario: Prüfung steht aus
- **WHEN** eine erwachsene Person die Seite öffnet, bevor eine Fachstelle geprüft hat
- **THEN** liest sie, dass die Prüfung noch aussteht und Hinweise über GitHub willkommen sind

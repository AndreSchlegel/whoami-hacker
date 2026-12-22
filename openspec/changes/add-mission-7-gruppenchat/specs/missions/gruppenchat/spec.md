# Delta: missions/gruppenchat

## ADDED Requirements

### Requirement: Auftrag mit nachgestelltem Fall
Mission 7 SHALL nach der Vorwarnung mit einer weitergeleiteten Mail von Frau Petrovic (Schulsozialarbeit) beginnen. Der Erlaubnis-Block MUST das Lesen echter Chats ausschließen. Alle Gruppen MUST als erfunden und nachgestellt gekennzeichnet sein.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in die Mail öffnet und „Auftrag annehmen“ wählt
- **THEN** ist die App „Übungsraum“ freigeschaltet, und dort steht „Nachgestellt. Alle Personen sind erfunden.“

### Requirement: Perspektive der Zuschauenden
Die Spieler:in SHALL außerhalb des Falls stehen und die zuschauende Figur Sam beraten. Das Spiel MUST NOT sie in die Rolle der betroffenen oder der mobbenden Person setzen, eine Gemeinheit schreiben oder auswählen lassen oder nach eigenen Erfahrungen fragen.

#### Scenario: Sam beraten
- **WHEN** der Schritt mit Sam beginnt
- **THEN** wählt die Spieler:in Möglichkeiten für Sam und schreibt keine Nachricht im eigenen Namen

### Requirement: Spaß, Streit und Mobbing unterscheiden
Die Spieler:in SHALL drei Gruppen als Spaß, Streit oder Mobbing einordnen. Mobbing MUST überall als wiederholtes Verhalten gegen dieselbe Person beschrieben werden, die allein schwer herauskommt, ob durch eine Gruppe oder eine einzelne Person. Kein Text darf Kinder ausschließen, die mitlachen oder sich wehren. Jede Antwort MUST eine Erklärung bekommen und MUST NOT als falsch bezeichnet, gezählt oder mit einem Fehlersymbol gezeigt werden.

#### Scenario: Andere Einordnung
- **WHEN** die Spieler:in bei „Klasse 7b“ „Streit“ wählt
- **THEN** erklärt der Übungsraum, dass Robin seit Wochen allein dasteht und es Mobbing bleibt, auch wenn Robin sich wehrt, und die anderen Antworten bleiben wählbar
- **AND** es steht sichtbar da, welche Gruppe noch offen ist, und es wird angesagt

### Requirement: Muster statt Wortfilter
Die Mission SHALL zeigen, dass ein Schimpfwort-Filter das Mobbing übersieht. Die Spieler:in baut eine Regel aus Merkmalen. Jede Regel, die Robins Gruppe findet, MUST auch die harmlose Überraschungsparty melden, damit klar wird, dass Menschen entscheiden müssen.

#### Scenario: Passende Regel
- **WHEN** die Spieler:in nur „nur in eine Richtung“ wählt und die Regel testet
- **THEN** werden „Klasse 7b“ und „Psst, Ela!“ gemeldet, und die Spieler:in liest nach, was bei Ela los ist

#### Scenario: Regel meldet zu viel
- **WHEN** die Spieler:in nur „immer wieder“ wählt und die Regel testet
- **THEN** nennt die Rückmeldung „Klasse 7b“ und „Kicken am Samstag“ und fragt nach dem Unterschied

### Requirement: Sichere Hilfe als Pflichtweg
Der Schritt mit Sam SHALL enden, wenn die Hilfe für Robin und das Ansprechen einer erwachsenen Person angesehen sind. Verlockende Wege wie Abwarten oder Bloßstellen MUST ohne Vorwurf erklärt werden. Der Satz „Sag es der nächsten Person, bis dir jemand hilft.“ MUST im Pflichttext stehen.

#### Scenario: Abwarten gewählt
- **WHEN** die Spieler:in „Abwarten“ wählt
- **THEN** nennt die Erklärung die Angst verständlich, sagt ohne Vorwurf, dass Robin Sams Mitgefühl nicht sehen kann, und nennt die wichtigen Wege, die noch offen sind

#### Scenario: Die erste Person hilft
- **WHEN** die Spieler:in „Einer erwachsenen Person zeigen“ wählt
- **THEN** bedankt sich die Lehrkraft und geht mit Sam zu Frau Petrovic
- **AND** es steht dort, dass es nicht am Kind liegt, wenn jemand nicht zuhört, und dass man es der nächsten Person sagt

### Requirement: Beweise sichern nur mit Ausnahme für intime Bilder
Jede Stelle von Mission 7, die zu Screenshots oder zum Sichern rät, SHALL im selben Kasten bzw. Eintrag sagen, dass Bilder, auf denen jemand nackt oder fast nackt ist, nicht abfotografiert, gespeichert, herumgezeigt oder verschickt werden, auch nicht als Beweis an Eltern, Schule oder Beratung, dass sofort eine erwachsene Vertrauensperson dazukommt und beide die Polizei fragen. Das Spiel MUST NOT solche Bilder zeigen oder andeuten.

#### Scenario: Sam sichert den Verlauf
- **WHEN** der Übungsraum zu Screenshots vom Text rät
- **THEN** steht die Ausnahme im selben Kasten, in allen drei Stilen mit gleichem Wortlaut

### Requirement: Bilderregel entlastet und grenzt ab
Zur langen Fassung der Bilderregel SHALL gehören, dass Kinder nicht schuld sind, die so ein Bild bekommen oder eins von sich geschickt haben. Wer ein Bild von jemand anderem weitergeschickt hat, MUST zum Aufhören und Hilfeholen angehalten und nicht freigesprochen werden. Sie MUST sagen, dass Weitergeben auch in guter Absicht verboten sein kann. Der Wortlaut MUST an allen Stellen gleich sein.

#### Scenario: Wortlaut verglichen
- **WHEN** der Inhaltstest die Bilderregel in Mission, Handbuch und Lexikon vergleicht
- **THEN** ist die lange Fassung überall gleich

#### Scenario: Peinliches Foto ohne Nacktheit
- **WHEN** ein Kind nach dem Umgang mit einem peinlichen Foto sucht
- **THEN** steht im selben Kasten: nicht weiterschicken, einer erwachsenen Person zeigen und zusammen sichern

### Requirement: Lücke im Meldeweg schließen
Die Spieler:in SHALL im Protokoll einer Testmeldung erkennen, dass die Gruppe erfährt, wer gemeldet hat, die Einstellung abschalten und mit einer zweiten Testmeldung nachprüfen. Am Formular MUST dauerhaft stehen, dass nichts wirklich gemeldet wird.

#### Scenario: Lücke geschlossen
- **WHEN** nur „Gruppe informieren“ aus ist und die zweite Testmeldung läuft
- **THEN** nennt das Protokoll nur Frau Petrovic, ihre Vertretung und Sam, die Lücke gilt als geschlossen, und ein Hinweis sagt, was hilft, wenn andere trotzdem etwas ahnen

#### Scenario: Falscher Schalter
- **WHEN** die Spieler:in „Eingang bestätigen“ abschaltet und testet
- **THEN** erklärt der Übungsraum, dass Sam nicht weiß, ob die Meldung angekommen ist

### Requirement: Verlässliches Ende ohne Ankreuzbericht
Die Mission SHALL mit einem selbst zusammengestellten Begrüßungstext und einer Mail von Frau Petrovic enden, in der sie handelt. Robin MUST mitentscheiden und MUST NOT zur Versöhnung gedrängt werden. Die Lage MUST besser, aber nicht als gelöst dargestellt werden. Der Abschluss MUST Betroffene, Beteiligte und Zuschauende gleichwertig ansprechen. Es gibt keinen Rang, keine Punkte und keinen Jubel-Effekt.

#### Scenario: Unhaltbares Versprechen
- **WHEN** die Spieler:in „Niemand erfährt je davon.“ in den Text nehmen will
- **THEN** erklärt das Spiel, warum man das nicht versprechen kann, und bittet um einen anderen Satz

#### Scenario: Abschluss
- **WHEN** die Mission endet
- **THEN** stehen die drei Ansprachen untereinander, jeweils mit „Wenn …“, ohne Frage, welche zutrifft
- **AND** wer mitgemacht hat, liest, dass es nicht okay war, und wie Aufhören mit Hilfe geht

### Requirement: Verletzendes nur angedeutet
Der Verlauf mit Mobbing MUST höchstens sechs verletzende Stellen enthalten, ohne Bezug auf Körper, Herkunft, Religion, Behinderung, Geschlecht oder Sexualität und ohne Grund, warum es Robin trifft. Selbstverletzung, Suizid und Gewaltdrohungen MUST NOT in der Story vorkommen.

#### Scenario: Inhalt geprüft
- **WHEN** der Inhaltstest die Texte von Mission 7 durchsucht
- **THEN** findet er keine dieser Angaben und höchstens sechs als verletzend gekennzeichnete Zeilen

### Requirement: Umfang und gleiche Schutztexte
Der Pflichttext SHALL im Stil admin höchstens 950 Wörter umfassen, ohne Vorwarnung, Schutzkarte und Hilfebereich. Schutzaussagen und Hilfewege MUST in user, admin und root wortgleich sein. Es MUST NOT eine schwierigere Fassung oder Challenge in root geben.

#### Scenario: Stilwechsel
- **WHEN** die Spieler:in den Stil wechselt
- **THEN** bleiben Ausnahme für Bilder, Hilfewege und Abschluss unverändert

### Requirement: Lesetext mit dem Wichtigsten
„Nur das Wichtigste lesen“ SHALL in Mission 7 einen eigenen Text zeigen, der Mobbing erklärt, Betroffene, Beteiligte und Zuschauende anspricht, die Bilderregel und Hilfe mit Zeiten nennt. Er MUST sich von der Schutzkarte unterscheiden.

#### Scenario: Lesen statt Spielen
- **WHEN** die Spieler:in „Nur das Wichtigste lesen“ wählt
- **THEN** liest sie höchstens 150 Wörter mit Erkennen, Helfen und Hilfsangeboten, auch rund um die Uhr

### Requirement: Mitglieder prüfbar beim Direkteinstieg
Mission 7 SHALL Chat, Browser und NEON-Teamseite selbst freischalten, damit Nyx und Pixel auch nach einem Direkteinstieg prüfbar sind.

#### Scenario: Direkt in Mission 7
- **WHEN** die Spieler:in Mission 7 direkt startet und „Spielen“ wählt
- **THEN** kann sie die Teamseite öffnen und Nyx und Pixel dort finden

### Requirement: Inhalt für Erwachsene
Die Seite „Für Eltern und Lehrkräfte“ SHALL zusammen mit Mission 7 Inhalt, Begleitempfehlung für 10 bis 12 Jahre, Verhalten bei Erzählungen des Kindes, Umgang mit Beweisen samt Ausnahme für intime Bilder, Grenzen des Spiels, Hilfe mit Prüfdatum samt Fachberatungsstelle und Hilfe-Telefon Sexueller Missbrauch und Hinweise für Lehrkräfte nennen.

#### Scenario: Eltern lesen nach
- **WHEN** eine erwachsene Person die Seite öffnet
- **THEN** findet sie den Rat, ruhig zuzuhören und nicht als Erstes das Handy wegzunehmen

### Requirement: Stand der Fachprüfung offen nennen
Mission 7 MAY erscheinen, bevor eine Fachstelle geprüft hat (Entscheidung B8). Solange diese Prüfung aussteht, MUST die Seite „Für Eltern und Lehrkräfte“ das sagen und zu Hinweisen über GitHub einladen. Vor der Veröffentlichung MUST das interne Code-, Didaktik- und Schutz-Review abgeschlossen sein.

#### Scenario: Prüfung steht aus
- **WHEN** eine erwachsene Person die Seite öffnet, bevor eine Fachstelle geprüft hat
- **THEN** liest sie, dass die Prüfung noch aussteht und Hinweise über GitHub willkommen sind

# Spec Delta

## ADDED Requirements

### Requirement: Vorwarnung vor heiklen Missionen
Eine als heikel gekennzeichnete Mission SHALL erst nach einem Vorwarnbildschirm beginnen, auch beim Direkteinstieg. Er MUST das eigentliche Thema in einem Satz nennen und sagen, dass alles erfunden ist, dass man jederzeit aufhören oder überspringen kann und wo Hilfe steht. Vorher MUST NOT Inhalt der Mission sichtbar sein.

#### Scenario: Auftrag geöffnet
- **WHEN** die Spieler:in einen heiklen Auftrag öffnet
- **THEN** erscheint die Vorwarnung mit Thema, Fiktionshinweis, Ausstieg und Hilfeweg, bevor Mail, Chat oder App der Mission erscheinen

#### Scenario: Zwei heikle Missionen nacheinander
- **WHEN** die Spieler:in eine heikle Mission beendet und danach eine weitere bereitliegt
- **THEN** öffnet sich deren Vorwarnung nicht von selbst

### Requirement: Drei gleichrangige Wege
Die Vorwarnung SHALL „Spielen“, „Nur das Wichtigste lesen“ und „Überspringen“ in gleicher Größe und Gestaltung anbieten. Überspringen MUST ohne Rückfrage, Begründung oder Bedauern gehen und einmal eine Schutzkarte mit höchstens 60 Wörtern zeigen. „Nur das Wichtigste lesen“ MUST einen eigenen, ausführlicheren Text mit höchstens 150 Wörtern zeigen.

#### Scenario: Überspringen
- **WHEN** die Spieler:in „Überspringen“ wählt
- **THEN** erscheint die Schutzkarte, und „Weiter“ führt hinter die Mission, ohne Rückfrage

#### Scenario: Lesen ist mehr als Überspringen
- **WHEN** der automatische Test Lesetext und Schutzkarte einer Mission vergleicht
- **THEN** sind es zwei verschiedene Texte

#### Scenario: Kein bevorzugter Knopf
- **WHEN** der automatische Test die drei Knöpfe vergleicht
- **THEN** haben sie dieselbe Klasse, und keiner hat beim Öffnen den Fokus

### Requirement: Eingefrorener Spielstand
Solange eine heikle Mission läuft, SHALL der dauerhafte Spielstand unverändert auf dem Stand am Tor der Mission bleiben. Lokaler Speicher und Export-Code MUST nur diesen Stand enthalten. Der laufende Stand MUST nur im Speicher des Tabs liegen. Geänderte Einstellungen wie die Schriftgröße SHALL sofort dauerhaft gelten.

#### Scenario: Export während der Mission
- **WHEN** die Spieler:in mitten in einer heiklen Mission einen Export-Code erzeugt
- **THEN** ist er gleich dem Code, den sie vor „Spielen“ erzeugt hätte

#### Scenario: Manipulierter Stand
- **WHEN** ein gespeicherter Stand oder Export-Code die Freigabe einer heiklen Mission enthält oder mitten in ihr steht
- **THEN** wartet der Auftrag mit Vorwarnung am Tor, oder der Stand wird abgelehnt, und kein Inhalt der Mission erscheint

#### Scenario: Schrift größer stellen
- **WHEN** die Spieler:in in der Mission die Schrift auf „Sehr groß“ stellt und danach den Tab schließt
- **THEN** ist die Schrift beim nächsten Öffnen „Sehr groß“, und der Auftrag liegt wieder bereit

### Requirement: Neuladen und Schließen
Nach dem Neuladen desselben Tabs SHALL die Mission an derselben Stelle weitergehen. Nach dem Schließen des Tabs SHALL sie wieder am Tor beginnen. Ist der Speicher des Tabs nicht verfügbar, MUST die Mission trotzdem spielbar sein. Der Pausentext MUST jeweils sagen, was gilt.

#### Scenario: Neuladen mitten in der Szene
- **WHEN** die Spieler:in nach einer Antwort die Seite neu lädt und „Weiterspielen“ wählt
- **THEN** erscheint das Rückkehrfenster, und danach steht der Chat wie vor dem Neuladen

#### Scenario: Tab geschlossen
- **WHEN** die Spieler:in den Tab schließt und das Spiel in einem neuen Tab öffnet
- **THEN** liegt der Auftrag wieder bereit, und nichts zeigt, dass er schon begonnen war

#### Scenario: Kein Tab-Speicher
- **WHEN** der sessionStorage gesperrt ist und die Spieler:in pausiert
- **THEN** sagt der Pausentext, dass der Auftrag nach dem Neuladen von vorn beginnt

### Requirement: Zwei Tabs überschreiben sich nicht
Steht der lokal gespeicherte Stand noch am Tor der laufenden Mission, SHALL er als aktueller Torstand gelten: Die Mission läuft weiter, und der Endstand entsteht aus ihm. Steht er nicht mehr an diesem Tor oder fehlt er, SHALL der gespeicherte Stand gelten, die laufende Mission verworfen werden und ein kurzer Hinweis ohne Thema erscheinen. Das Spiel MUST NOT einen weiteren Fortschritt aus einem anderen Tab überschreiben, auch nicht aus einem Tab, der selbst noch am Tor wartet.

#### Scenario: Zweiter Tab ist weiter
- **WHEN** in Tab 1 eine heikle Mission läuft, in Tab 2 dieselbe Mission übersprungen und weitergespielt wird und Tab 1 die Mission beendet
- **THEN** bleibt der Stand aus Tab 2 erhalten

#### Scenario: Kleinigkeit im zweiten Tab
- **WHEN** in Tab 1 eine heikle Mission läuft, in Tab 2 am selben Tor nur eine App geöffnet oder die Schrift geändert wird und Tab 1 weiterspielt
- **THEN** läuft die Mission in Tab 1 weiter, und der Endstand enthält die Änderung aus Tab 2

#### Scenario: Tab am Tor ist veraltet
- **WHEN** Tab 1 eine heikle Mission abgeschlossen hat und Tab 2, der noch am Tor steht, etwas speichern will
- **THEN** bleibt der Abschluss aus Tab 1 erhalten, und Tab 2 zeigt ihn mit dem Hinweis

#### Scenario: Zweiter Tab liest nur
- **WHEN** in Tab 1 eine heikle Mission läuft und das Spiel in Tab 2 geöffnet wird
- **THEN** zeigt Tab 2 den bereitliegenden Auftrag und keinen Inhalt der laufenden Mission

### Requirement: Alle Wege enden gleich
Spielen, Lesen und Überspringen SHALL zu demselben Spielstand führen: Stand am Tor, Mission abgeschlossen, dieselben Handbuch-Einträge, dasselbe Blatt in der Auftragsmappe. Der Endstand MUST allein aus dem Stand am Tor berechnet werden. Keine Anzeige und keine Figur MUST verraten, welcher Weg gewählt wurde.

#### Scenario: Vergleich der Export-Codes
- **WHEN** der automatische Test die Test-Mission vom selben Tor aus spielt, liest, sofort überspringt und an jedem Beat über das Rückkehrfenster überspringt, jeweils mit gleicher Uhrzeit
- **THEN** sind alle dekodierten Export-Codes gleich und unterscheiden sich vom Tor nur in Abschluss, Handbuch und Beat

#### Scenario: Neuladen im Abschluss
- **WHEN** die Spieler:in die Mission beendet hat und das Abschlussfenster noch offen ist, während sie neu lädt
- **THEN** ist die Mission abgeschlossen, und der Inhalt steht in der Mappe unter „Noch einmal lesen“

### Requirement: Heikle Mission als letzte im Spiel
Folgt auf eine heikle Mission keine weitere, SHALL die Geschichte nach jedem der drei Wege sauber enden. Kommt später eine Mission dazu, MUST derselbe Spielstand sie anbieten.

#### Scenario: Letzte Mission übersprungen
- **WHEN** die Spieler:in die letzte Mission überspringt und neu lädt
- **THEN** sagt die Aufgabenanzeige, dass die Geschichte bis hierhin geschafft ist, und keine Szene startet erneut

#### Scenario: Mission kommt dazu
- **WHEN** dieser Stand in einer neueren Fassung mit einer weiteren Mission geladen wird
- **THEN** beginnt die neue Mission oder liegt ihr Auftrag bereit

### Requirement: Notausstieg
In einer heiklen Mission SHALL ein Knopf „Pause / Raus hier“ dauerhaft sichtbar und zusätzlich Alt+Q wirksam sein. Eine einzige Aktion MUST ohne Rückfrage zum normalen Startbildschirm führen, der weder Mission noch Thema nennt und kein Überspringen anbietet. Das Tastenkürzel MUST auch in Eingabefeldern, bei offenem Overlay, in der Vorwarnung und bei offenem Hilfe-Panel wirken, unabhängig vom Zeichen, das die Taste erzeugt.

#### Scenario: Ausstieg mit einer Aktion
- **WHEN** die Spieler:in in einer heiklen Mission „Pause / Raus hier“ wählt oder Alt+Q drückt
- **THEN** ist sofort nur der Startbildschirm zu sehen, der Seitentitel ist der übliche, und im DOM steht kein Text der Mission

#### Scenario: Mac-Tastatur
- **WHEN** im Terminal ein Tastendruck mit `altKey`, `code` „KeyQ“ und `key` „œ“ ankommt
- **THEN** wirkt der Ausstieg, und im Eingabefeld steht kein „œ“

#### Scenario: Deutsche Windows-Tastatur
- **WHEN** die Spieler:in in einer heiklen Mission mit AltGr+Q ein „@“ tippt
- **THEN** steht das Zeichen im Eingabefeld, und die Mission läuft weiter

#### Scenario: Missionsauswahl während der Mission
- **WHEN** die Spieler:in bei laufender heikler Mission die Missionsauswahl öffnet
- **THEN** stehen dort „Pause / Raus hier“ und „Hilfe für dich“

#### Scenario: Zurückkommen
- **WHEN** die Spieler:in danach „Weiterspielen“ wählt
- **THEN** fragt ein Fenster ohne Thema, ob sie weiterspielen, den Auftrag überspringen oder zum Start zurück möchte

### Requirement: Freigabe vor Veröffentlichung
Eine heikle Mission SHALL erst erscheinen, wenn das interne Code-, Didaktik- und Schutz-Review ohne offene Muss-Befunde dokumentiert ist. Solange keine Fachstelle sie geprüft hat, MUST die Seite für Eltern und Lehrkräfte das offen sagen und den Weg für Rückmeldungen nennen. Missionen SHALL in der Reihenfolge 5, 6, 7, 8 erscheinen. Bis dahin MUST kein Text im Spiel auf fehlende Missionen hindeuten.

#### Scenario: Noch nicht extern geprüft
- **WHEN** eine erwachsene Person die Seite für Eltern und Lehrkräfte öffnet, bevor eine Fachstelle Mission 7 und 8 geprüft hat
- **THEN** steht dort, dass die Prüfung noch aussteht und Hinweise über GitHub willkommen sind

#### Scenario: Fehlende Mission
- **WHEN** das Spiel ohne Mission 7 oder 8 gebaut wird
- **THEN** erscheinen sie weder in der Missionsauswahl noch in der Auftragsmappe, auch nicht gesperrt oder angekündigt

#### Scenario: Reihenfolge
- **WHEN** der automatische Test die Missionsliste prüft
- **THEN** steht keine Mission ab 9 in der Liste, solange 7 oder 8 fehlt

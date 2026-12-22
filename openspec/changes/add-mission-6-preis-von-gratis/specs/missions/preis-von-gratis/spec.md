# missions/preis-von-gratis

## Purpose

Legt Mission 6 „Der Preis von gratis“ fest. Mit Erlaubnis prüft die Spieler:in eine erfundene Gratis-App an einer erfundenen Testperson: wer Daten bekommt, was daraus vermutet wird, wer dafür bezahlt, was sich abstellen lässt und was man empfehlen kann.

## ADDED Requirements

### Requirement: Auftrag mit Erlaubnis
Die Mission SHALL mit einer Mail beginnen, in der Nyx die Anfrage von Frau Demir weiterleitet. Der Erlaubnis-Block MUST erlauben: das test-handy ansehen, seinen Mitschnitt lesen, die Schalter für Planino darauf ändern. Er MUST ausschließen: Server von Planino oder anderen Firmen betreten, Handys oder Konten von Schüler:innen ansehen, echte Daten eingeben.

#### Scenario: Auftrag annehmen
- **WHEN** die Spieler:in in der Mail „Auftrag annehmen“ wählt
- **THEN** liegt im Passwort-Manager ein aktiver Zugang für das test-handy, und der Erlaubnis-Block bleibt in der Mail lesbar

#### Scenario: Anmelden
- **WHEN** die Spieler:in sich mit diesem Zugang am test-handy anmeldet
- **THEN** sind Mitschnitt und Adressliste in Terminal und Dateien lesbar

### Requirement: Nur eine erfundene Testperson
Alle ausgewerteten Daten SHALL zur erfundenen Testperson Toni Test gehören. Die Mission MUST sagen, dass es Toni nicht gibt und wie der Mitschnitt entstanden ist. Sie MUST NOT Daten, Apps oder Gewohnheiten der Spieler:in abfragen, messen oder als Beispiel nehmen.

#### Scenario: Herkunft des Mitschnitts
- **WHEN** die Spieler:in die Auftrags-Mail liest
- **THEN** erfährt sie, dass Herr Nowak das Handy nach einem ausgedachten Plan herumgetragen hat und Toni Test erfunden ist

### Requirement: Keine echten Marken und Adressen
Firmen, Apps und Orte der Mission SHALL erfunden sein. Namen im Netz MUST auf `.example` enden, Adressen MUST aus dokumentierten Beispielbereichen stammen.

#### Scenario: Adressen im Mitschnitt
- **WHEN** die Spieler:in den Mitschnitt und die Adressliste liest
- **THEN** stehen dort nur Adressen aus 203.0.113.0/24 und Namen auf `.example`

### Requirement: Empfänger des Orts finden
Die Spieler:in SHALL mit Mitschnitt und Adressliste herausfinden, wer den Ort bekommt, und Pixels Frage im Chat beantworten. Der vollständige Mitschnitt MUST länger sein als eine Terminal-Ausgabe, damit Filtern hilft. Pixel MUST sagen, dass der Mitschnitt vereinfacht ist, und danach, dass Kontakte andere Menschen betreffen.

#### Scenario: Richtige Antwort
- **WHEN** die Spieler:in auf Pixels Frage „Glanzwerbung“ wählt
- **THEN** geht die Mission weiter, und Pixel sagt, dass die 84 hochgeladenen Kontakte hier erfunden sind und sonst 84 Menschen wären, die niemand gefragt hat

#### Scenario: Falsche Antwort
- **WHEN** die Spieler:in „Planino“ wählt
- **THEN** verweist Pixel auf die Nummer vor „Ort“, und die anderen Antworten bleiben wählbar

### Requirement: Profil aus Belegen bauen
Die Spieler:in SHALL nach den veröffentlichten Regeln der Werbefirma drei Vermutungen über Toni (Wohnort, Hobby, Schlaf) mit je zwei Zeilen belegen. Zu jeder Regel MUST es genau ein gültiges Zeilenpaar geben. Der Mitschnitt MUST Orte enthalten, die mehrfach vorkommen und trotzdem keine Regel erfüllen. Höchstens zwölf Zeilen MUST sammelbar sein. Im Stil user MUST je Vermutung ein Beleg schon vorliegen.

#### Scenario: Gültige Belege
- **WHEN** die Spieler:in für den Wohnort die Zeilen „Mo 21:30 Ort: Lindenweg“ und „Mi 22:05 Ort: Lindenweg“ wählt, in beliebiger Reihenfolge
- **THEN** gilt die Vermutung „wohnt am Lindenweg“ als belegt

#### Scenario: Ablenker
- **WHEN** die Spieler:in als Hobby zweimal „Eisdiele“ belegt
- **THEN** sagt das Spiel, dass nur eine der beiden Zeilen im Zeitfenster der Regel liegt, ohne die Lösung zu nennen

### Requirement: Profile können irren
Mindestens eine nach den Regeln belegte Vermutung SHALL falsch sein, und die Spieler:in MUST das mit einer Zeile des Mitschnitts beweisen.

#### Scenario: Schlaf widerlegt
- **WHEN** die Spieler:in die Vermutung „schläft schlecht“ und die Mitteilung von Planino um 03:12 oder um 02:58 wählt
- **THEN** erklärt Nyx, dass Planino das Handy selbst geweckt hat und man solche Fehler fast nie sieht

### Requirement: Daten nach Herkunft unterscheiden
Direkt nach dem Irrtum SHALL die Spieler:in genau vier Angaben danach ordnen, ob sie eingetippt wurden, nebenbei entstanden sind oder vermutet werden. Jede der drei Gruppen MUST vorkommen.

#### Scenario: Messung und Schluss
- **WHEN** die Spieler:in „Ort: Sporthalle, 16:10“ als nebenbei entstanden und „Macht gern Sport“ als vermutet einordnet
- **THEN** gelten beide Zuordnungen als richtig

### Requirement: Geldweg nachvollziehen
Die Spieler:in SHALL aus Rechnung, Preisliste und Antwort zusammensetzen, wer wen wofür bezahlt. Im Stil user MUST alle Beträge fertig dastehen; in admin und root ordnet die Spieler:in auch die Beträge zu, die aus den Unterlagen eindeutig berechenbar sein MUST. Die Ansicht MUST „Erfundenes Beispiel“ zeigen und MUST NOT einen Geldwert je Kind nennen.

#### Scenario: Kette im Stil admin
- **WHEN** die Spieler:in 50 Euro von Kringel, 15 Euro für Glanzwerbung, 35 Euro für Planino und 14 Euro ohne Gruppe einsetzt und die Leistungen richtig zuordnet
- **THEN** ordnet Nyx ein, dass das Profil den Werbeplatz teurer macht

#### Scenario: Kette im Stil user
- **WHEN** die Spieler:in im Stil user die drei Leistungen richtig zuordnet
- **THEN** ist der Geldweg gelöst, ohne dass sie einen Betrag einsetzen musste

#### Scenario: Liste mit Namen
- **WHEN** die Spieler:in „Eine Liste mit Namen“ als Leistung an Kringel einsetzt und prüft
- **THEN** verweist das Spiel auf den Satz der Preisliste, dass keine Namen herausgegeben werden

### Requirement: Strengere Regeln für Kinder benennen
Im Pflichtweg direkt nach dem Geldweg SHALL Herr Nowak in allen Stilen sagen, dass für Daten von Kindern strengere Regeln gelten, dass meist Eltern oder Sorgeberechtigte zustimmen müssen, dass Planino nicht danach gefragt hat, dass das nicht in Ordnung ist und dass er der Firma schreibt. Der Pflichttext MUST NOT eine Altersgrenze oder ein bestimmtes Gesetz nennen.

#### Scenario: Nach dem Geldweg
- **WHEN** der Geldweg gelöst ist
- **THEN** erscheint Herrn Nowaks Satz im Chat, bevor die Schalter an der Reihe sind

#### Scenario: Kürzungen
- **WHEN** das Lesebudget überschritten wird
- **THEN** wird anderer Text gekürzt und dieser nicht

### Requirement: Genaue Sprache über Daten und Geld
Die Texte SHALL sagen, dass meist Werbeplätze verkauft werden. Sie MUST NOT pauschal behaupten, Firmen verkauften „deine Daten“, und MUST NOT behaupten, Bezahlen schütze immer. Kritik MUST Entscheidungen und Geschäftsmodelle treffen, nie Menschen, die solche Apps nutzen, und MUST NOT das Vorgehen der App entschuldigen.

#### Scenario: Raptor nutzt Planino
- **WHEN** Raptor schreibt, Planino gern zu nutzen und nichts zu verbergen zu haben
- **THEN** antwortet Nyx ohne Vorwurf, dass das in Ordnung ist und NEON nachsieht, wer bezahlt

### Requirement: Abfluss kappen
Die Spieler:in SHALL die Schalter für Planino so stellen, dass sechs Ziele erfüllt sind: Der Plan lädt. Erinnerungen kommen. Nachts ist Ruhe. Nichts geht an Glanzwerbung. Kontakte bleiben hier. Was niemand braucht, ist aus. Zum letzten Ziel MUST „Nutzung für Werbung teilen“ und „Mikrofon“ gehören. Genau eine Einstellung MUST alle Ziele erfüllen. Alles auszuschalten MUST NOT genügen.

#### Scenario: Gelöst
- **WHEN** die Spieler:in Mitteilungen auf „tagsüber“, Hintergrund auf „an“ und alles andere auf „aus“ stellt und den Probelauf startet
- **THEN** erscheint der abschaltbare Effekt „ABFLUSS GESTOPPT“

#### Scenario: Nutzung wird noch geteilt
- **WHEN** nur „Nutzung für Werbung teilen“ noch an ist
- **THEN** zeigt der Probelauf drei Zeilen „Bildschirm an“ um 18 Uhr, jeweils zu einer Erinnerung, und keine in der Nacht

#### Scenario: Standort beim Benutzen
- **WHEN** der Standort auf „beim Benutzen“ steht
- **THEN** zeigt der Probelauf, dass morgens weiter „Ort: Haltestelle“ an Glanzwerbung geht

### Requirement: Ehrlich über die Grenzen
Nach dem Hack-Moment SHALL Nyx sagen, dass die Schalter weder schon Gesendetes zurückholen noch zeigen oder stoppen, was Planino selbst weitergibt. Der Text MUST mit dem Recht enden, nachzufragen und Löschung zu verlangen, und MUST NOT versprechen, dass alles gelöscht wird.

#### Scenario: Nach dem Probelauf
- **WHEN** alle Ziele erfüllt sind
- **THEN** nennt Nyx die Wirkung, die Grenze und das Recht, Löschung zu verlangen, in höchstens drei Sätzen

### Requirement: Prüfbogen statt Bericht
Die Mission SHALL ohne Formular zum Ankreuzen enden. Der Prüfbogen MUST vier Fragen zeigen: Womit verdient die App Geld? Was will sie wissen, und braucht sie das? Was macht das Aufhören schwer? Kann ich melden, blockieren, löschen? Die ersten zwei Antworten MUST aus den gelösten Rätseln schon dastehen, die anderen zwei belegt die Spieler:in. Zwei Karten MUST keine Frage beantworten.

#### Scenario: Sterne als Beleg
- **WHEN** die Spieler:in „4,6 Sterne“ als Antwort auf eine offene Frage einsetzt und prüft
- **THEN** sagt das Spiel, dass Sterne zeigen, ob eine App gefällt, die Frage aber nicht beantworten

### Requirement: Empfehlung mit sichtbarer Folge
Die Spieler:in SHALL zwischen drei gleich gestalteten Empfehlungen wählen: Planino mit Schalter-Anleitung, Stundenfix gegen Geld ohne Werbung, Offenplan durch Spenden bezahlt. Jede MUST ihren Haken nennen, bei Planino, dass ohne Umstellen weiter Ort und Kontakte abfließen. Die Texte MUST NOT alle Wege als „gut“ bezeichnen. Keine Wahl darf als Fehlversuch zählen oder Punkte kosten. Die Wahl MUST den Aushang und Frau Demirs Antwort ändern. Herrn Nowaks Brief MUST bei jeder Wahl abgeschickt sein.

#### Scenario: Planino empfohlen
- **WHEN** die Spieler:in „Planino mit Schalter-Anleitung“ wählt
- **THEN** schreibt Frau Demir, dass Ort und Kontakte bei neuen Konten nach Herrn Nowaks Brief von Anfang an aus sind

#### Scenario: Offenplan empfohlen
- **WHEN** die Spieler:in „Offenplan“ wählt
- **THEN** erklärt der Aushang, wer die App bezahlt, und Frau Demir schreibt, dass die Hausaufgabe wieder an der Tafel steht

#### Scenario: Aushang wiederfinden
- **WHEN** die Spieler:in nach dem Abschluss die Auftragsmappe öffnet
- **THEN** liegt dort der Aushang mit ihrer Empfehlung und den vier beantworteten Fragen

### Requirement: Faire Gratis-Angebote benennen
Die Mission SHALL zeigen, dass kostenlose Angebote auch durch Spenden, öffentliche Mittel oder Freiwillige bezahlt werden können.

#### Scenario: Steckbrief lesen
- **WHEN** die Spieler:in den Steckbrief von Offenplan öffnet
- **THEN** steht dort, dass Spenden die App bezahlen und Freiwillige sie bauen

### Requirement: Freiwillige Aufgabe Ohne Namen
Nach dem Hack-Moment SHALL eine freiwillige Aufgabe zeigen, dass eine Umfrage ohne Namen nicht anonym sein muss. Sie MUST in allen Stilen erreichbar sein und MUST NOT für den Abschluss nötig sein.

#### Scenario: Zwei Angaben zusammen
- **WHEN** die Spieler:in Wohngegend und Sporttage aus dem Profil kombiniert und Zeile 3 wählt
- **THEN** erklärt Pixel, dass „ohne Namen“ noch nicht „anonym“ heißt

### Requirement: Umfang und Lesemenge
Die Mission SHALL aus neun Story-Schritten bestehen und im Stil admin höchstens 900 Wörter Pflichttext haben. Schutzaussagen und Lösungen MUST in allen Stilen gleich sein; user darf Teile vorgelegt bekommen.

#### Scenario: Lesebudget
- **WHEN** der Inhaltstest die Pflichttexte mit der gemeinsamen Zählregel zählt
- **THEN** sind es bei jeder der drei Empfehlungen höchstens 900 Wörter

### Requirement: Eigenständig spielbar
Die Mission SHALL ohne Wissen aus anderen Missionen verständlich sein. Ihr erster Schritt MUST alle benötigten Apps, Befehle und die Teamseite selbst freischalten.

#### Scenario: Direktstart in Mission 5, dann Mission 6
- **WHEN** die Spieler:in in Mission 5 direkt einsteigt und danach mit Mission 6 weiterspielt
- **THEN** sind Dateien, Pinnwand, Chat, Terminal und `grep` verfügbar

### Requirement: Freiwilliger Blick aufs eigene Handy
Der Abschluss SHALL einen zugeklappten, freiwilligen Schritt mit vier Fragen an eine eigene App anbieten: Standort, Kontakte, Nachrichten der App, melden und löschen. Er MUST NOT eine Eingabe oder Antwort verlangen, und das Spiel MUST NOT speichern, ob er geöffnet wurde. Er MUST sagen, dass die Spieler:in nichts falsch gemacht hat.

#### Scenario: Aufklappen
- **WHEN** die Spieler:in „Für dein eigenes Handy (freiwillig)“ aufklappt
- **THEN** stehen dort die vier Fragen ohne Eingabefeld, und der Spielstand bleibt unverändert

### Requirement: Abschluss
Nach Wahl, Abmelden und dem Lesen von Frau Demirs Antwort SHALL die Mission mit dem Missionsende ohne Rangaufstieg enden, und der Zugang MUST erloschen sein. Der letzte Story-Schritt MUST auf das Schließen dieses Overlays warten.

#### Scenario: Mission beenden
- **WHEN** die Spieler:in nach der Wahl Frau Demirs Antwort gelesen und `trennen` eingegeben hat
- **THEN** erscheint das Abschluss-Overlay von Mission 6, und der Zugang zum test-handy ist nicht mehr aktiv

#### Scenario: Schon abgemeldet
- **WHEN** die Spieler:in sich vor der Wahl abgemeldet hat
- **THEN** fehlt nach der Wahl nur noch Frau Demirs Antwort, und nach „Gelesen“ folgt der Abschluss ohne erneutes Anmelden

#### Scenario: Letzte Mission im Spiel
- **WHEN** nach Mission 6 keine weitere Mission enthalten ist und die Spieler:in nach dem Schließen neu lädt
- **THEN** bleibt der Stand am Ende, und das Overlay erscheint nicht noch einmal

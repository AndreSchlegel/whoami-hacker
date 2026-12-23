# network-map Specification

## Purpose

Die Netzwerkkarte ist eine App des Fake-Desktops. Sie zeigt das Netz des verbundenen Rechners als bedienbares Diagramm (Kernmechanik K6): welche Geräte es gibt, wie sie verbunden sind und welche Türen offen sind. Jede Aktion entspricht einem Terminal-Befehl. Die Karte ist mit Maus, Tastatur und Screenreader gleichwertig bedienbar.

## Requirements

### Requirement: Netz des verbundenen Rechners zeigen
Die Netzwerkkarte SHALL das Netz des Rechners zeigen, mit dem das Terminal verbunden ist: eigenes Gerät, Router, weitere Geräte und den Weg ins Internet. Ohne Verbindung zu einem Rechner mit Netz MUST sie einen kurzen Hinweis zeigen, dass gerade kein Netz verbunden ist.

#### Scenario: Ohne Verbindung
- **WHEN** die Spieler:in die Netzwerkkarte öffnet, solange kein Rechner mit Netz verbunden ist
- **THEN** zeigt die App den Hinweis, dass kein Netz verbunden ist, und keine Geräte

### Requirement: Geräte werden entdeckt
Ein Gerät SHALL erst in der Karte erscheinen, wenn es entdeckt ist: das eigene Gerät sofort, der Router nach `ipconfig`, die übrigen Geräte nach der Geräteliste des Routers, ein nicht antwortender DNS-Server nach der ersten Zeitüberschreitung, Stationen im Internet nach einer Abfrage, die über sie läuft. Entdeckte Geräte MUST nach dem Neuladen erhalten bleiben.

#### Scenario: Karte füllt sich
- **WHEN** die Spieler:in nacheinander `ipconfig` und `router geraete` eingibt
- **THEN** zeigt die Karte zuerst kiste-pc und Router und danach alle Geräte, die im aktuellen Stil sichtbar sind

### Requirement: Aktionen entsprechen Befehlen
Ein Gerät in der Karte SHALL ein Detailfeld mit Name, Adresse, Art, Status und bekannten offenen Ports öffnen. Die Aktionen „Anpingen“, „Scannen“ und am Router „Einstellungen“ und „DNS ändern“ MUST denselben Terminal-Befehl ausführen, den die Spieler:in tippen könnte, und diesen Befehl sichtbar anzeigen. Die Antwort auf eine Aktion SHALL im Detailfeld bei den Knöpfen stehen, ohne Scrollen sichtbar sein und beim Wechsel zu einem anderen Gerät verschwinden. Terminal und Karte MUST dieselben Ergebnisse und Ereignisse liefern.

#### Scenario: Scannen per Karte
- **WHEN** die Spieler:in in der Karte bei cam-werkstatt „Scannen“ wählt
- **THEN** zeigt das Detailfeld die offenen Ports, darunter steht „Gleicher Befehl im Terminal: `scan 10.0.0.66`“, und im Terminal steht derselbe Befehl mit derselben Ausgabe

### Requirement: Als auffällig markieren
Gescannte Geräte SHALL sich in der Karte als auffällig markieren lassen. Das Markieren ist eine Notiz, kein Befehl, und MUST für nicht gescannte Geräte nicht angeboten werden. Markierte Geräte MUST den Status „auffällig“ als Text tragen.

#### Scenario: Ohne Scan
- **WHEN** die Spieler:in das Detailfeld eines noch nicht gescannten Geräts öffnet
- **THEN** gibt es dort keinen Knopf „Als auffällig markieren“

### Requirement: Grenzen sichtbar statt versteckt
Geräte außerhalb des Auftrags (z. B. Gäste) SHALL in der Karte sichtbar und als solche gekennzeichnet sein, mit Schloss-Symbol und Text. Wählt die Spieler:in dort eine Aktion, MUST dieselbe Scope-Erklärung wie im Terminal erscheinen, und es wird nichts ausgeführt.

#### Scenario: Gast anpingen per Karte
- **WHEN** die Spieler:in bei „Konsole-Ben“ „Anpingen“ wählt
- **THEN** erklärt die Karte, dass Gäste-Geräte nicht im Auftrag stehen, und es wird kein Ping ausgeführt

### Requirement: Status nicht nur über Farbe
Jeder Status eines Geräts oder einer Verbindung („antwortet“, „keine Antwort“, „Gast“, „auffällig“, „verbunden“) SHALL als Text erscheinen, zusätzlich zu Farbe oder Linienart. Texte und Linien MUST WCAG-AA-Kontrast einhalten.

#### Scenario: Toter DNS-Server
- **WHEN** der alte DNS-Server entdeckt ist
- **THEN** steht an ihm „keine Antwort“ als Text, und die Linie zu ihm ist zusätzlich gestrichelt und führt nicht durch das eigene Gerät

### Requirement: Weg eines Namens
Ab dem Schritt, in dem die Namensübersetzung repariert wird, SHALL über der Karte ein Streifen „Weg eines Namens“ mit vier Stationen stehen: Name, Telefonbuch (DNS), Hausnummer (IP) und Webseite, dazu ein immer heiler Weg direkt mit der Hausnummer. Vorher MUST er fehlen, damit er die Ursache nicht verrät. Er SHALL drei Zustände kennen: noch nicht geprüft, keine Antwort und übersetzt. Zu jedem Zustand MUST ein Satz sichtbar sein, derselbe auch im Reiter „Liste“. Die eingetragene Server-Adresse MUST erst erscheinen, wenn der Server geprüft ist; die Adresse eines funktionierenden Servers und die Hausnummer der Webseite MUST NOT vor der Reparatur im Streifen stehen. Leitungen ins Internet MUST in der Karte immer heil gezeichnet sein, denn unterbrochen ist nur das Nachschlagen.

#### Scenario: Server antwortet nicht
- **WHEN** die Abfrage beim eingetragenen DNS-Server eine Zeitüberschreitung ergeben hat
- **THEN** reißt die Kette am Telefonbuch ab, mit Kreuz und den Worten „keine Antwort“, die Hausnummer ist „?“, und der Satz sagt, dass die Leitung heil ist

#### Scenario: Ohne Diagnose repariert
- **WHEN** die Spieler:in gleich einen funktionierenden DNS-Server einträgt
- **THEN** zeigt der Streifen alle vier Stationen verbunden, mit eingetragener Adresse und Hausnummer der Webseite

### Requirement: Gerätebilder
Jedes Gerät SHALL in Karte und Liste ein kleines Linienbild seiner Art tragen (z. B. Router, Drucker, Kamera). Alle Bilder MUST gleich stark und in der Textfarbe gezeichnet und für Hilfstechnik verborgen sein; das gesuchte Gerät MUST NOT hervorstechen.

#### Scenario: Kamera unter anderen Geräten
- **WHEN** die Geräteliste in der Karte erscheint
- **THEN** trägt die Kamera ein Bild in derselben Strichstärke und Farbe wie Drucker und Musikbox

### Requirement: Bedienung nur mit Tastatur
Die Karte SHALL vollständig per Tastatur bedienbar sein: Ein Tab-Stopp führt in die Geräte, Pfeiltasten wechseln zwischen verbundenen Geräten, Pos1 springt zum eigenen Gerät, Enter öffnet das Detailfeld, und Escape schließt es und gibt den Fokus an das Gerät zurück. Alle Aktionen MUST mit Tab und Enter erreichbar sein.

#### Scenario: Kamera per Tastatur markieren
- **WHEN** die Spieler:in nur mit der Tastatur zur Kamera wechselt, das Detailfeld öffnet, „Scannen“ und danach „Als auffällig markieren“ auslöst
- **THEN** ist die Kamera markiert wie per Maus

### Requirement: Gleichwertige Listenansicht für Screenreader
Die Netzwerkkarte SHALL neben der grafischen Ansicht eine Listenansicht anbieten, die alle entdeckten Geräte mit Name, Adresse, Art und Status als Text in derselben Gliederung zeigt (Internet, Router, Geräte) und dieselben Aktionen bietet. Die Grafik MUST für Screenreader ausgeblendet sein, wenn die Liste ihren Inhalt vollständig wiedergibt. Ergebnisse von Aktionen MUST zusätzlich in einem höflichen Live-Bereich angesagt werden.

#### Scenario: Screenreader
- **WHEN** eine Spieler:in mit Screenreader die Netzwerkkarte öffnet
- **THEN** erreicht sie die Listenansicht mit allen entdeckten Geräten und hört nach „Anpingen“ das Ergebnis, etwa „kiste-router antwortet: 3 von 3“

### Requirement: Ruhige Darstellung
Nach der Reparatur SHALL einmal ein ruhiger Lichtpunkt durch den Streifen „Weg eines Namens“ laufen, nicht über die Leitungen der Karte. Effekte der Karte SHALL mit dem Effekte-Schalter und bei „Bewegung reduzieren“ abschaltbar sein. Sie MUST NOT blinken (höchstens drei Pulse, jeweils mindestens eine Sekunde lang).

#### Scenario: Effekte aus
- **WHEN** Effekte abgeschaltet sind und die Namensübersetzung repariert wird
- **THEN** zeigt der Streifen gleich den Endzustand mit allen vier Stationen verbunden, ohne Animation

### Requirement: Platz bei kleinen Bildschirmen
Bei 1024 × 768 CSS-Pixeln und Schriftgröße „Sehr groß“ SHALL die Listenansicht ohne waagerechtes Scrollen lesbar sein, und die grafische Ansicht MUST sich an die Fenstergröße anpassen.

#### Scenario: Große Schrift
- **WHEN** die Netzwerkkarte bei 1024 × 768 mit „Sehr groß“ geöffnet ist
- **THEN** sind in der Liste alle Gerätenamen, Adressen und Status ohne waagerechtes Scrollen lesbar

### Requirement: Aktion im Lexikon nachschlagen
Die Aktionen „Anpingen“, „Scannen“, „Einstellungen“ und „DNS ändern“ im Detailfeld der Netzwerkkarte SHALL je einen Knopf haben, der das Lexikon beim passenden Begriff öffnet („Ping“, „Portscan“, „Router-Verwaltung“). Der Knopf MUST ohne sichtbaren Text auskommen, den zugänglichen Namen „{Aktion} im Lexikon nachschlagen“ tragen und per Tastatur bedienbar sein. Er MUST fehlen, solange der Begriff nicht freigeschaltet ist, und MUST in der Listenansicht gleichwertig vorhanden sein.

#### Scenario: Scannen nachschlagen
- **WHEN** die Spieler:in im Detailfeld eines Geräts „Scannen im Lexikon nachschlagen“ wählt
- **THEN** zeigt das Lexikon-Fenster den Begriff „Portscan“ mit dem Rechtshinweis
